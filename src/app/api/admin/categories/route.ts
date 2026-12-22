import { NextRequest, NextResponse } from "next/server";
import { logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { slugify } from "@/lib/format";

export async function GET() {
  const auth = await requireApiPermission(["categories.manage", "products.view", "inventory.view"]);
  if (auth.errorResponse) return auth.errorResponse;
  const admin = createAdminSupabase();
  const { data } = await admin.from("categories").select("*").order("sort_order");
  return NextResponse.json({ categories: data || [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiPermission("categories.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const body = await request.json();
  if (!body.name) return NextResponse.json({ error: "Nome obrigatório." }, { status: 400 });

  const admin = createAdminSupabase();
  const { data, error } = await admin
    .from("categories")
    .insert({
      name: body.name,
      slug: body.slug ? slugify(body.slug) : slugify(body.name),
      description: body.description || "",
      image_url: body.image_url || null,
      sort_order: Number(body.sort_order || 0),
      is_active: body.is_active !== false,
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "CATEGORY_CREATED", entityType: "category", entityId: data.id, details: { name: data.name } });
  return NextResponse.json({ category: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiPermission("categories.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });

  const admin = createAdminSupabase();
  const { error } = await admin
    .from("categories")
    .update({
      name: body.name,
      slug: body.slug ? slugify(body.slug) : undefined,
      description: body.description,
      image_url: body.image_url,
      sort_order: body.sort_order,
      is_active: body.is_active,
    })
    .eq("id", body.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiPermission("categories.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });

  const admin = createAdminSupabase();
  const [{ count: products, error: productError }, { count: children, error: childError }] = await Promise.all([
    admin.from("products").select("id", { count: "exact", head: true }).eq("category_id", id),
    admin.from("categories").select("id", { count: "exact", head: true }).eq("parent_id", id),
  ]);
  if (productError || childError) return NextResponse.json({ error: "Não foi possível verificar as associações da categoria." }, { status: 500 });
  if ((products || 0) > 0 || (children || 0) > 0) return NextResponse.json({ error: "Transfira os produtos e subcategorias associados antes de eliminar esta categoria." }, { status: 409 });
  const { error } = await admin.from("categories").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
