import { NextRequest, NextResponse } from "next/server";
import { logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  const auth = await requireApiPermission("products.update");
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  const { product_ids, action, value } = body as {
    product_ids: string[];
    action: "percent_price" | "set_status" | "add_stock";
    value: number | string;
  };

  if (!Array.isArray(product_ids) || product_ids.length === 0) {
    return NextResponse.json({ error: "Seleccione pelo menos um produto." }, { status: 400 });
  }

  const admin = createAdminSupabase();

  if (action === "set_status" && typeof value === "string" && ["draft", "published", "archived"].includes(value)) {
    await admin.from("products").update({ status: value }).in("id", product_ids);
  } else if (action === "percent_price") {
    const pct = Number(value);
    if (Number.isNaN(pct) || pct <= -95 || pct > 500) {
      return NextResponse.json({ error: "Percentagem inválida." }, { status: 400 });
    }
    const { data: prods } = await admin.from("products").select("id, sale_price").in("id", product_ids);
    for (const p of prods || []) {
      const nextPrice = Math.max(0, Math.round(Number(p.sale_price) * (1 + pct / 100)));
      await admin.from("products").update({ sale_price: nextPrice }).eq("id", p.id);
    }
  } else if (action === "add_stock") {
    const qty = Number(value);
    if (!Number.isInteger(qty) || qty === 0) {
      return NextResponse.json({ error: "Quantidade inválida." }, { status: 400 });
    }
    for (const pid of product_ids) {
      await admin.rpc("record_stock_movement_atomic", {
        p_product_id: pid,
        p_movement_type: qty > 0 ? "entry" : "exit",
        p_quantity: Math.abs(qty),
        p_notes: "Actualização em massa",
        p_actor_id: auth.user.id,
      });
    }
  }

  await logAudit({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "PRODUCTS_BULK_UPDATE",
    entityType: "product",
    details: { action, value, count: product_ids.length },
  });

  return NextResponse.json({ ok: true });
}
