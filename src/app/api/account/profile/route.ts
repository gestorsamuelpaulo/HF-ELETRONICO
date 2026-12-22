import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserContext } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET() {
  const user = await getCurrentUserContext();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const admin = createAdminSupabase();
  const [{ data: orders }, { data: customer }] = await Promise.all([
    admin
      .from("orders")
      .select("id, order_number, status, payment_status, payment_method, delivery_method, total, subtotal, discount_amount, shipping_cost, created_at, order_items(id, product_name, product_sku, quantity, unit_price, line_total, product_image_url)")
      .eq("profile_id", user.id)
      .order("created_at", { ascending: false }),
    admin.from("customers").select("*, addresses(*)").eq("profile_id", user.id).maybeSingle(),
  ]);

  return NextResponse.json({ user, orders: orders || [], customer });
}

export async function PUT(request: NextRequest) {
  const user = await getCurrentUserContext();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json();
  const admin = createAdminSupabase();
  const { error } = await admin
    .from("profiles")
    .update({
      full_name: String(body.full_name || user.full_name).trim(),
      phone: String(body.phone || "").trim(),
      whatsapp: String(body.whatsapp || body.phone || "").trim(),
    })
    .eq("id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await admin
    .from("customers")
    .update({
      full_name: String(body.full_name || user.full_name).trim(),
      phone: String(body.phone || "").trim(),
      whatsapp: String(body.whatsapp || body.phone || "").trim(),
    })
    .eq("profile_id", user.id);

  return NextResponse.json({ ok: true });
}
