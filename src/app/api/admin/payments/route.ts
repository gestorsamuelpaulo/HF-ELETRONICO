import { NextRequest, NextResponse } from "next/server";
import { logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await requireApiPermission("payments.view");
  if (auth.errorResponse) return auth.errorResponse;

  const admin = createAdminSupabase();
  const { data } = await admin
    .from("payments")
    .select("*, orders(id, order_number, status, total, customers(full_name, phone, email))")
    .order("created_at", { ascending: false });

  return NextResponse.json({
    payments: (data || []).map((p) => {
      const ord = Array.isArray(p.orders) ? p.orders[0] : p.orders;
      const cust = ord ? (Array.isArray(ord.customers) ? ord.customers[0] : ord.customers) : null;
      return {
        ...p,
        order: ord ? { ...ord, customer: cust } : null,
      };
    }),
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiPermission("payments.manage");
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "ID do pagamento obrigatório." }, { status: 400 });

  const admin = createAdminSupabase();
  const { data: existing } = await admin.from("payments").select("*").eq("id", body.id).maybeSingle();
  if (!existing) return NextResponse.json({ error: "Pagamento não encontrado." }, { status: 404 });

  const nextStatus = body.status || existing.status;
  const { error } = await admin
    .from("payments")
    .update({
      status: nextStatus,
      reference_number: body.reference_number ?? existing.reference_number,
      notes: body.notes ?? existing.notes,
      verified_by: nextStatus === "confirmed" ? auth.user.id : existing.verified_by,
      verified_at: nextStatus === "confirmed" ? new Date().toISOString() : existing.verified_at,
    })
    .eq("id", body.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  if (nextStatus === "confirmed") {
    await admin.rpc("update_order_status_atomic", {
      p_order_id: existing.order_id,
      p_new_status: "paid",
      p_notes: `Pagamento validado (${body.reference_number || existing.method}).`,
      p_actor_id: auth.user.id,
    });
  } else if (nextStatus === "rejected") {
    await admin.from("orders").update({ payment_status: "failed" }).eq("id", existing.order_id);
  }

  await logAudit({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "PAYMENT_UPDATED",
    entityType: "payment",
    entityId: body.id,
    details: { status: nextStatus, reference_number: body.reference_number },
  });

  return NextResponse.json({ ok: true });
}
