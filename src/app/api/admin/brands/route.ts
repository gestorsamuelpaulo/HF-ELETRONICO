import { NextRequest, NextResponse } from "next/server";
import { logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { slugify } from "@/lib/format";

export async function GET() {
  const auth = await requireApiPermission(["brands.manage", "products.view", "inventory.view"]);
  if (auth.errorResponse) return auth.errorResponse;
  const admin = createAdminSupabase();
  const { data } = await admin.from("brands").select("*").order("sort_order");
  return NextResponse.json({ brands: data || [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiPermission("brands.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const body = await request.json();
  if (!body.name) return NextResponse.json({ error: "Nome obrigatório." }, { status: 400 });

  const admin = createAdminSupabase();
  const { data, error } = await admin
    .from("brands")
    .insert({
      name: body.name,
      slug: body.slug ? slugify(body.slug) : slugify(body.name),
      logo_url: body.logo_url || null,
      description: body.description || "",
      website: body.website || "",
      sort_order: Number(body.sort_order || 0),
      is_active: body.is_active !== false,
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "BRAND_CREATED", entityType: "brand", entityId: data.id, details: { name: data.name } });
  return NextResponse.json({ brand: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiPermission("brands.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });

  const admin = createAdminSupabase();
  const { error } = await admin
    .from("brands")
    .update({
      name: body.name,
      slug: body.slug ? slugify(body.slug) : undefined,
      logo_url: body.logo_url,
      description: body.description,
      website: body.website,
      sort_order: body.sort_order,
      is_active: body.is_active,
    })
    .eq("id", body.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiPermission("brands.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });

  const admin = createAdminSupabase();
  const { error } = await admin.from("brands").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
