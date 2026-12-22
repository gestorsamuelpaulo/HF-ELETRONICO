import { NextRequest, NextResponse } from "next/server";
import { hasUserPermission, logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { productUpdateSchema } from "@/lib/validators";
import { slugify } from "@/lib/format";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiPermission("products.view");
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  const admin = createAdminSupabase();
  const { data, error } = await admin
    .from("products")
    .select("*, categories(id, name, slug), brands(id, name, slug), product_images(*), product_costs(cost_price)")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (error || !data) return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });

  const canSeeCosts = hasUserPermission(auth.user, "products.costs");
  const costObj = Array.isArray(data.product_costs) ? data.product_costs[0] : data.product_costs;
  const rest = { ...data } as Record<string, unknown>;
  delete rest.product_costs;

  return NextResponse.json({
    product: {
      ...rest,
      category: Array.isArray(data.categories) ? data.categories[0] : data.categories,
      brand: Array.isArray(data.brands) ? data.brands[0] : data.brands,
      images: data.product_images || [],
      cost_price: canSeeCosts ? Number(costObj?.cost_price ?? 0) : null,
    },
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiPermission("products.update");
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  try {
    const body = await request.json();
    const parsed = productUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Dados inválidos." }, { status: 400 });
    }
    const d = parsed.data;
    const admin = createAdminSupabase();

    const { data: existing } = await admin.from("products").select("*").eq("id", id).maybeSingle();
    if (!existing) return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });

    const updates: Record<string, unknown> = {};
    if (d.name !== undefined) updates.name = d.name;
    if (d.slug !== undefined) updates.slug = slugify(d.slug);
    if (d.sku !== undefined) updates.sku = d.sku;
    if (d.short_description !== undefined) updates.short_description = d.short_description;
    if (d.description !== undefined) updates.description = d.description;
    if (d.category_id !== undefined) updates.category_id = d.category_id;
    if (d.brand_id !== undefined) updates.brand_id = d.brand_id;
    if (d.sale_price !== undefined) updates.sale_price = d.sale_price;
    if (d.promo_price !== undefined) updates.promo_price = d.promo_price;
    if (d.min_stock !== undefined) updates.min_stock = d.min_stock;
    if (d.allow_backorder !== undefined) updates.allow_backorder = d.allow_backorder;
    if (d.status !== undefined) updates.status = d.status;
    if (d.availability_status !== undefined) updates.availability_status = d.availability_status;
    if (d.is_featured !== undefined) updates.is_featured = d.is_featured;
    if (d.is_bestseller !== undefined) updates.is_bestseller = d.is_bestseller;
    if (d.is_new !== undefined) updates.is_new = d.is_new;
    if (d.is_promo !== undefined) updates.is_promo = d.is_promo;
    if (d.warranty_months !== undefined) updates.warranty_months = d.warranty_months;
    if (d.warranty_text !== undefined) updates.warranty_text = d.warranty_text;
    if (d.weight_kg !== undefined) updates.weight_kg = d.weight_kg;
    if (d.dimensions !== undefined) updates.dimensions = d.dimensions;
    if (d.specs !== undefined) updates.specs = d.specs;
    if (d.meta_title !== undefined) updates.meta_title = d.meta_title;
    if (d.meta_description !== undefined) updates.meta_description = d.meta_description;

    if (d.stock_quantity !== undefined && d.stock_quantity !== existing.stock_quantity) {
      await admin.rpc("record_stock_movement_atomic", {
        p_product_id: id,
        p_movement_type: "adjustment",
        p_quantity: d.stock_quantity,
        p_notes: "Ajuste efectuado na ficha do produto",
        p_actor_id: auth.user.id,
      });
    }

    if (Object.keys(updates).length > 0) {
      const { error } = await admin.from("products").update(updates).eq("id", id);
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (d.cost_price !== undefined && hasUserPermission(auth.user, "products.costs")) {
      await admin.from("product_costs").upsert({
        product_id: id,
        cost_price: Number(d.cost_price),
        updated_by: auth.user.id,
      });
    }

    if (d.images) {
      await admin.from("product_images").delete().eq("product_id", id);
      if (d.images.length > 0) {
        await admin.from("product_images").insert(
          d.images.map((img, idx) => ({
            product_id: id,
            url: img.url,
            alt_text: img.alt_text || d.name || existing.name,
            sort_order: idx,
            is_primary: idx === 0 ? true : Boolean(img.is_primary),
          }))
        );
      }
    }

    await logAudit({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "PRODUCT_UPDATED",
      entityType: "product",
      entityId: id,
      details: { updates },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PATCH /api/admin/products/[id] error:", err);
    return NextResponse.json({ error: "Erro ao actualizar produto." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiPermission("products.delete");
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  const admin = createAdminSupabase();
  // Check if product has order history -> preserve order integrity via soft delete / archive!
  const { count } = await admin
    .from("order_items")
    .select("id", { count: "exact", head: true })
    .eq("product_id", id);

  if ((count ?? 0) > 0) {
    await admin
      .from("products")
      .update({ status: "archived", deleted_at: new Date().toISOString() })
      .eq("id", id);

    await logAudit({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "PRODUCT_ARCHIVED_SOFT_DELETE",
      entityType: "product",
      entityId: id,
      details: { reason: "Preservação de histórico de encomendas" },
    });

    return NextResponse.json({
      ok: true,
      mode: "archived",
      message: "Produto arquivado logicamente para preservar o histórico de encomendas.",
    });
  }

  const { error } = await admin.from("products").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAudit({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "PRODUCT_DELETED",
    entityType: "product",
    entityId: id,
  });

  return NextResponse.json({ ok: true, mode: "deleted" });
}
