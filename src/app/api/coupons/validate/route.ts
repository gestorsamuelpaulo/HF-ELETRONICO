import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { z } from "zod";

const schema = z.object({
  code: z.string().min(1),
  items: z.array(
    z.object({
      product_id: z.string().uuid(),
      quantity: z.number().int().min(1),
    })
  ),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ valid: false, error: "Dados inválidos para validar cupão." }, { status: 400 });
    }

    const admin = createAdminSupabase();
    const ids = parsed.data.items.map((i) => i.product_id);
    const { data: prods } = await admin
      .from("products")
      .select("id, sale_price, promo_price")
      .in("id", ids)
      .eq("status", "published")
      .is("deleted_at", null);

    let subtotal = 0;
    const priceMap = new Map(
      (prods || []).map((p) => [p.id, Number(p.promo_price ?? p.sale_price)])
    );
    for (const item of parsed.data.items) {
      const unit = priceMap.get(item.product_id) ?? 0;
      subtotal += unit * item.quantity;
    }

    const { data, error } = await admin.rpc("validate_coupon_server", {
      p_code: parsed.data.code,
      p_subtotal: subtotal,
      p_items: parsed.data.items,
    });

    if (error) {
      return NextResponse.json({ valid: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error("POST /api/coupons/validate error:", err);
    return NextResponse.json({ valid: false, error: "Erro ao validar cupão." }, { status: 500 });
  }
}
