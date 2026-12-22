import { NextRequest, NextResponse } from "next/server";
import { logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const body = await request.json();
  const requiredPerm = ["cancelled", "returned"].includes(body.status) ? "orders.cancel" : "orders.update";
  const auth = await requireApiPermission(requiredPerm);
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  const admin = createAdminSupabase();

  if (body.internal_notes !== undefined) {
    await admin.from("orders").update({ internal_notes: String(body.internal_notes) }).eq("id", id);
  }

  if (body.status) {
    const { data, error } = await admin.rpc("update_order_status_atomic", {
      p_order_id: id,
      p_new_status: body.status,
      p_notes: body.notes || "",
      p_actor_id: auth.user.id,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    // Notify customer if linked to a profile
    const { data: orderRow } = await admin.from("orders").select("order_number, profile_id").eq("id", id).single();
    if (orderRow?.profile_id) {
      await admin.from("notifications").insert({
        recipient_profile_id: orderRow.profile_id,
        audience: "customer",
        type: "order_status",
        title: `Encomenda ${orderRow.order_number} actualizada`,
        message: `O estado da sua encomenda passou para: ${body.status}.`,
        link: `/acompanhar?numero=${orderRow.order_number}`,
      });
    }

    await logAudit({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "ORDER_STATUS_UPDATED",
      entityType: "order",
      entityId: id,
      details: data,
    });

    return NextResponse.json({ ok: true, result: data });
  }

  return NextResponse.json({ ok: true });
}
