import { NextRequest, NextResponse } from "next/server";
import { logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const auth = await requireApiPermission("customers.view");
  if (auth.errorResponse) return auth.errorResponse;

  const q = request.nextUrl.searchParams.get("q")?.trim();
  const admin = createAdminSupabase();
  let query = admin
    .from("customers")
    .select("*, addresses(*), orders(id, order_number, status, total, created_at)")
    .order("created_at", { ascending: false });

  if (q) {
    const clean = q.replace(/[%_]/g, "");
    query = query.or(`full_name.ilike.%${clean}%,email.ilike.%${clean}%,phone.ilike.%${clean}%`);
  }

  const { data } = await query;
  return NextResponse.json({ customers: data || [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiPermission("customers.manage");
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  if (!body.full_name || !body.phone) {
    return NextResponse.json({ error: "Nome completo e telefone são obrigatórios." }, { status: 400 });
  }

  const admin = createAdminSupabase();
  const { data, error } = await admin
    .from("customers")
    .insert({
      full_name: body.full_name,
      email: body.email || "",
      phone: body.phone,
      whatsapp: body.whatsapp || body.phone,
      nif: body.nif || "",
      status: body.status || "active",
      notes: body.notes || "",
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "CUSTOMER_CREATED", entityType: "customer", entityId: data.id, details: { full_name: data.full_name } });
  return NextResponse.json({ customer: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiPermission("customers.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });

  const admin = createAdminSupabase();
  const { error } = await admin
    .from("customers")
    .update({
      full_name: body.full_name,
      email: body.email,
      phone: body.phone,
      whatsapp: body.whatsapp,
      nif: body.nif,
      status: body.status,
      notes: body.notes,
    })
    .eq("id", body.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "CUSTOMER_UPDATED", entityType: "customer", entityId: body.id });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiPermission("customers.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });

  const admin = createAdminSupabase();
  const { count } = await admin.from("orders").select("id", { count: "exact", head: true }).eq("customer_id", id);
  if ((count ?? 0) > 0) {
    await admin.from("customers").update({ status: "inactive" }).eq("id", id);
    return NextResponse.json({ ok: true, mode: "deactivated", message: "Cliente desactivado para preservar histórico de encomendas." });
  }
  const { error } = await admin.from("customers").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, mode: "deleted" });
}
