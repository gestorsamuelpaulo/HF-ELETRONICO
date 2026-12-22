import { NextRequest, NextResponse } from "next/server";
import { logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await requireApiPermission("inventory.view");
  if (auth.errorResponse) return auth.errorResponse;

  const admin = createAdminSupabase();
  const [{ data: products }, { data: movements }] = await Promise.all([
    admin
      .from("products")
      .select("id, name, sku, stock_quantity, min_stock, allow_backorder, availability_status, status, categories(name), brands(name), product_costs(cost_price)")
      .is("deleted_at", null)
      .order("stock_quantity", { ascending: true }),
    admin
      .from("stock_movements")
      .select("*, products(name, sku), profiles(full_name, email)")
      .order("created_at", { ascending: false })
      .limit(120),
  ]);

  return NextResponse.json({
    products: (products || []).map((p) => {
      const cat = Array.isArray(p.categories) ? p.categories[0] : p.categories;
      const br = Array.isArray(p.brands) ? p.brands[0] : p.brands;
      const costObj = Array.isArray(p.product_costs) ? p.product_costs[0] : p.product_costs;
      return {
        ...p,
        category_name: cat?.name || "—",
        brand_name: br?.name || "—",
        cost_price: Number(costObj?.cost_price ?? 0),
      };
    }),
    movements: (movements || []).map((m) => ({
      ...m,
      product: Array.isArray(m.products) ? m.products[0] : m.products,
      actor: Array.isArray(m.profiles) ? m.profiles[0] : m.profiles,
    })),
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiPermission("inventory.manage");
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  const { product_id, movement_type, quantity, notes, unit_cost, min_stock } = body;

  const admin = createAdminSupabase();

  if (min_stock !== undefined && product_id) {
    await admin.from("products").update({ min_stock: Math.max(0, Number(min_stock)) }).eq("id", product_id);
  }

  if (movement_type && product_id && quantity !== undefined) {
    const { data, error } = await admin.rpc("record_stock_movement_atomic", {
      p_product_id: product_id,
      p_movement_type: movement_type,
      p_quantity: Number(quantity),
      p_notes: notes || "",
      p_actor_id: auth.user.id,
      p_unit_cost: unit_cost ? Number(unit_cost) : null,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await logAudit({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "STOCK_MOVEMENT",
      entityType: "inventory",
      entityId: product_id,
      details: { movement_type, quantity, notes, result: data },
    });

    return NextResponse.json({ ok: true, result: data });
  }

  return NextResponse.json({ ok: true });
}
