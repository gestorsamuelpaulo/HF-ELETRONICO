import { NextRequest, NextResponse } from "next/server";
import { logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiPermission("products.create");
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  const admin = createAdminSupabase();
  const { data: orig } = await admin
    .from("products")
    .select("*, product_images(*), product_costs(cost_price)")
    .eq("id", id)
    .maybeSingle();

  if (!orig) return NextResponse.json({ error: "Produto original não encontrado." }, { status: 404 });

  const suffix = Date.now().toString(36).slice(-4).toUpperCase();
  const { data: copy, error } = await admin
    .from("products")
    .insert({
      name: `${orig.name} (Cópia)`,
      slug: `${orig.slug}-copia-${suffix.toLowerCase()}`,
      sku: `${orig.sku}-${suffix}`,
      short_description: orig.short_description,
      description: orig.description,
      category_id: orig.category_id,
      brand_id: orig.brand_id,
      sale_price: orig.sale_price,
      promo_price: orig.promo_price,
      stock_quantity: 0,
      min_stock: orig.min_stock,
      allow_backorder: orig.allow_backorder,
      status: "draft",
      availability_status: "out_of_stock",
      is_featured: false,
      is_bestseller: false,
      is_new: false,
      is_promo: orig.is_promo,
      is_demo: false,
      warranty_months: orig.warranty_months,
      warranty_text: orig.warranty_text,
      weight_kg: orig.weight_kg,
      dimensions: orig.dimensions,
      specs: orig.specs,
      meta_title: orig.meta_title,
      meta_description: orig.meta_description,
      created_by: auth.user.id,
    })
    .select("id, name, sku")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const costObj = Array.isArray(orig.product_costs) ? orig.product_costs[0] : orig.product_costs;
  if (costObj) {
    await admin.from("product_costs").upsert({
      product_id: copy.id,
      cost_price: costObj.cost_price,
      updated_by: auth.user.id,
    });
  }

  const imgs = Array.isArray(orig.product_images) ? orig.product_images : [];
  if (imgs.length > 0) {
    await admin.from("product_images").insert(
      imgs.map((img: { url: string; alt_text: string; sort_order: number; is_primary: boolean }) => ({
        product_id: copy.id,
        url: img.url,
        alt_text: img.alt_text,
        sort_order: img.sort_order,
        is_primary: img.is_primary,
      }))
    );
  }

  await logAudit({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "PRODUCT_DUPLICATED",
    entityType: "product",
    entityId: copy.id,
    details: { source_id: id },
  });

  return NextResponse.json({ product: copy }, { status: 201 });
}
