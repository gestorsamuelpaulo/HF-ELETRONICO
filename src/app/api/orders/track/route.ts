import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  try {
    const numero = request.nextUrl.searchParams.get("numero")?.trim();
    const contacto = request.nextUrl.searchParams.get("contacto")?.trim();

    if (!numero) {
      return NextResponse.json({ error: "Indique o número da encomenda." }, { status: 400 });
    }

    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const admin = createAdminSupabase();
    const { data: order } = await admin
      .from("orders")
      .select(
        "id, order_number, profile_id, status, payment_status, payment_method, delivery_method, shipping_address, subtotal, discount_amount, shipping_cost, total, coupon_code, customer_notes, created_at, updated_at, customers(full_name, email, phone, whatsapp)"
      )
      .ilike("order_number", numero)
      .maybeSingle();

    if (!order) {
      return NextResponse.json({ error: "Encomenda não encontrada." }, { status: 404 });
    }

    const customer = Array.isArray(order.customers) ? order.customers[0] : order.customers;
    const isOwner = Boolean(user && order.profile_id === user.id);

    if (!isOwner) {
      if (!contacto) {
        return NextResponse.json(
          { error: "Informe o telefone ou e-mail usado na compra para validar a consulta." },
          { status: 401 }
        );
      }
      const cleanContact = contacto.trim().toLowerCase();
      const normalizePhone = (value: string) => value.replace(/[^0-9]/g, "");
      const enteredPhone = normalizePhone(cleanContact);
      const storedPhone = normalizePhone(customer?.phone || "");
      const phoneMatch = enteredPhone.length >= 7 && enteredPhone === storedPhone;
      const emailMatch = cleanContact.includes("@") && (customer?.email || "").trim().toLowerCase() === cleanContact;
      if (!phoneMatch && !emailMatch) {
        return NextResponse.json(
          { error: "Os dados de validação não correspondem a esta encomenda." },
          { status: 403 }
        );
      }
    }

    const [{ data: items }, { data: history }, { data: payments }] = await Promise.all([
      admin
        .from("order_items")
        .select("id, product_name, product_sku, product_image_url, unit_price, quantity, line_total")
        .eq("order_id", order.id),
      admin
        .from("order_status_history")
        .select("id, previous_status, new_status, notes, created_at")
        .eq("order_id", order.id)
        .order("created_at", { ascending: true }),
      admin
        .from("payments")
        .select("id, amount, method, status, reference_number, created_at")
        .eq("order_id", order.id)
        .order("created_at", { ascending: false }),
    ]);

    return NextResponse.json({
      order: {
        ...order,
        customer,
        items: items || [],
        history: history || [],
        payments: payments || [],
      },
    });
  } catch (err) {
    console.error("GET /api/orders/track error:", err);
    return NextResponse.json({ error: "Erro ao consultar encomenda." }, { status: 500 });
  }
}
