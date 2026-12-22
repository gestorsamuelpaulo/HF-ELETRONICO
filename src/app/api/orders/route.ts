import { NextRequest, NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validators";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { getPublicSettings } from "@/lib/store-data";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      const firstErr = parsed.error.issues[0]?.message || "Dados do checkout inválidos.";
      return NextResponse.json({ error: firstErr }, { status: 400 });
    }

    const d = parsed.data;
    // Política comercial: entregas apenas em Cabinda e pagamento apenas à entrega.
    if (d.province !== "Cabinda") {
      return NextResponse.json({ error: "Entregas apenas em Cabinda." }, { status: 400 });
    }
    if (d.payment_method !== "cash_on_delivery") {
      return NextResponse.json({ error: "O pagamento é feito apenas à entrega." }, { status: 400 });
    }
    if (d.delivery_method === "home_delivery" && (!d.street_address || d.street_address.trim().length < 4)) {
      return NextResponse.json(
        { error: "Informe o endereço completo para entrega ao domicílio." },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const admin = createAdminSupabase();
    const settings = await getPublicSettings();
    const deliveryCfg = settings.commerce_config.delivery_methods;

    if (d.delivery_method === "home_delivery" && !deliveryCfg.home_delivery.enabled) {
      return NextResponse.json({ error: "Entrega ao domicílio temporariamente indisponível." }, { status: 400 });
    }
    if (d.delivery_method === "store_pickup" && !deliveryCfg.store_pickup.enabled) {
      return NextResponse.json({ error: "Levantamento na loja temporariamente indisponível." }, { status: 400 });
    }

    // Calculate server-side shipping fee based on live DB product prices
    const prodIds = d.items.map((i) => i.product_id);
    const { data: prods } = await admin
      .from("products")
      .select("id, sale_price, promo_price")
      .in("id", prodIds)
      .eq("status", "published")
      .eq("is_demo", false)
      .is("deleted_at", null);

    if (!prods || prods.length !== new Set(prodIds).size) return NextResponse.json({ error: "Um dos produtos já não está disponível." }, { status: 400 });
    if (new Set(prodIds).size !== prodIds.length) return NextResponse.json({ error: "O carrinho contém artigos duplicados. Actualize-o e tente novamente." }, { status: 400 });
    const priceMap = new Map((prods || []).map((p) => [p.id, Number(p.promo_price ?? p.sale_price)]));
    let estimatedSubtotal = 0;
    for (const item of d.items) {
      estimatedSubtotal += (priceMap.get(item.product_id) ?? 0) * item.quantity;
    }

    let shippingCost = 0;
    if (d.delivery_method === "home_delivery") {
      // Entregas apenas em Cabinda: custo único de Cabinda.
      shippingCost =
        estimatedSubtotal >= (deliveryCfg.home_delivery.free_over || 450000)
          ? 0
          : deliveryCfg.home_delivery.default_cost_cabinda ?? 3500;
    }

    const { data: orderRes, error: orderErr } = await admin.rpc("create_order_atomic", {
      p_profile_id: user?.id || null,
      p_customer_data: {
        full_name: d.full_name,
        email: d.email || "",
        phone: d.phone,
        whatsapp: d.whatsapp || d.phone,
        nif: d.nif || "",
      },
      p_shipping_address: {
        full_name: d.full_name,
        phone: d.phone,
        whatsapp: d.whatsapp || d.phone,
        email: d.email || "",
        province: d.province || "Cabinda",
        municipality: d.municipality || "",
        neighborhood: d.neighborhood || "",
        street_address: d.street_address || "",
        landmark: d.landmark || "",
      },
      p_delivery_method: d.delivery_method,
      p_payment_method: d.payment_method,
      p_coupon_code: d.coupon_code || null,
      p_customer_notes: d.customer_notes || "",
      p_items: d.items,
      p_shipping_cost: shippingCost,
      p_is_demo: false,
    });

    if (orderErr) {
      return NextResponse.json({ error: orderErr.message }, { status: 400 });
    }

    // Create admin notification
    await admin.from("notifications").insert({
      audience: "staff",
      type: "new_order",
      title: `Nova Encomenda ${orderRes.order_number}`,
      message: `${d.full_name} efectuou uma encomenda no valor de ${Math.round(orderRes.total).toLocaleString("pt-PT")} Kz.`,
      link: "/admin/encomendas",
      metadata: { order_id: orderRes.order_id, order_number: orderRes.order_number },
    });

    // Mark abandoned cart backup as recovered if session_key passed
    if (body.session_key && typeof body.session_key === "string") {
      await admin
        .from("cart_backups")
        .update({ recovered: true })
        .eq("session_key", body.session_key);
    }

    return NextResponse.json(orderRes, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json({ error: "Erro ao processar encomenda." }, { status: 500 });
  }
}
