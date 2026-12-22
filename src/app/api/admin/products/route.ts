import { NextRequest, NextResponse } from "next/server";
import { hasUserPermission, logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { productSchema } from "@/lib/validators";
import { slugify } from "@/lib/format";

export async function GET(request: NextRequest) {
  const auth = await requireApiPermission("products.view");
  if (auth.errorResponse) return auth.errorResponse;

  const sp = request.nextUrl.searchParams;
  const q = sp.get("q")?.trim();
  const status = sp.get("status");
  const categoryId = sp.get("category_id");
  const brandId = sp.get("brand_id");

  const admin = createAdminSupabase();
  let query = admin
    .from("products")
    .select("*, categories(id, name, slug), brands(id, name, slug), product_images(*), product_costs(cost_price)")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (q) {
    const clean = q.replace(/[%_]/g, "");
    query = query.or(`name.ilike.%${clean}%,sku.ilike.%${clean}%`);
  }
  if (status && status !== "all") query = query.eq("status", status);
  if (categoryId && categoryId !== "all") query = query.eq("category_id", categoryId);
  if (brandId && brandId !== "all") query = query.eq("brand_id", brandId);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const canSeeCosts = hasUserPermission(auth.user, "products.costs");
  const mapped = (data || []).map((p) => {
    const costObj = Array.isArray(p.product_costs) ? p.product_costs[0] : p.product_costs;
    const rest = { ...p } as Record<string, unknown>;
    delete rest.product_costs;
    return {
      ...rest,
      category: Array.isArray(p.categories) ? p.categories[0] : p.categories,
      brand: Array.isArray(p.brands) ? p.brands[0] : p.brands,
      images: p.product_images || [],
      cost_price: canSeeCosts ? Number(costObj?.cost_price ?? 0) : null,
    };
  });

  return NextResponse.json({ products: mapped, can_see_costs: canSeeCosts });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiPermission("products.create");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Dados inválidos." }, { status: 400 });
    }
    const d = parsed.data;
    const slug = d.slug ? slugify(d.slug) : `${slugify(d.name)}-${Date.now().toString(36).slice(-4)}`;
    const avail = d.availability_status || (d.stock_quantity > 0 ? "in_stock" : d.allow_backorder ? "on_order" : "out_of_stock");

    const admin = createAdminSupabase();
    const { data: created, error } = await admin
      .from("products")
      .insert({
        name: d.name,
        slug,
        sku: d.sku,
        short_description: d.short_description,
        description: d.description,
        category_id: d.category_id || null,
        brand_id: d.brand_id || null,
        sale_price: d.sale_price,
        promo_price: d.promo_price ?? null,
        stock_quantity: d.stock_quantity,
        min_stock: d.min_stock,
        allow_backorder: d.allow_backorder,
        status: d.status,
        availability_status: avail,
        is_featured: d.is_featured,
        is_bestseller: d.is_bestseller,
        is_new: d.is_new,
        is_promo: d.is_promo || Boolean(d.promo_price && d.promo_price < d.sale_price),
        is_demo: false,
        warranty_months: d.warranty_months ?? 12,
        warranty_text: d.warranty_text || "12 meses de garantia limitada",
        weight_kg: d.weight_kg ?? null,
        dimensions: d.dimensions || "",
        specs: d.specs || {},
        meta_title: d.meta_title || d.name,
        meta_description: d.meta_description || d.short_description,
        created_by: auth.user.id,
      })
      .select("id, slug, name")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await admin.from("product_costs").upsert({
      product_id: created.id,
      cost_price: Number(d.cost_price ?? 0),
      updated_by: auth.user.id,
    });

    if (d.images && d.images.length > 0) {
      await admin.from("product_images").insert(
        d.images.map((img, idx) => ({
          product_id: created.id,
          url: img.url,
          alt_text: img.alt_text || d.name,
          sort_order: idx,
          is_primary: idx === 0 ? true : Boolean(img.is_primary),
        }))
      );
    }

    if (d.stock_quantity > 0) {
      await admin.from("stock_movements").insert({
        product_id: created.id,
        movement_type: "initial",
        quantity: d.stock_quantity,
        previous_stock: 0,
        new_stock: d.stock_quantity,
        unit_cost: Number(d.cost_price ?? 0),
        reference_type: "manual",
        notes: "Stock inicial ao criar produto",
        created_by: auth.user.id,
      });
    }

    await logAudit({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "PRODUCT_CREATED",
      entityType: "product",
      entityId: created.id,
      details: { name: d.name, sku: d.sku, sale_price: d.sale_price },
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/products error:", err);
    return NextResponse.json({ error: "Erro ao criar produto." }, { status: 500 });
  }
}
