import { NextRequest, NextResponse } from "next/server";
import { logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await requireApiPermission("promotions.manage");
  if (auth.errorResponse) return auth.errorResponse;

  const admin = createAdminSupabase();
  const [{ data: promotions }, { data: coupons }] = await Promise.all([
    admin.from("promotions").select("*").order("created_at", { ascending: false }),
    admin.from("coupons").select("*").order("created_at", { ascending: false }),
  ]);

  return NextResponse.json({ promotions: promotions || [], coupons: coupons || [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiPermission("promotions.manage");
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  const admin = createAdminSupabase();

  if (body.kind === "coupon") {
    const { data, error } = await admin
      .from("coupons")
      .insert({
        code: String(body.code || "").trim().toUpperCase(),
        name: body.name,
        description: body.description || "",
        discount_type: body.discount_type,
        discount_value: Number(body.discount_value),
        min_order_amount: Number(body.min_order_amount || 0),
        max_discount_amount: body.max_discount_amount ? Number(body.max_discount_amount) : null,
        usage_limit: body.usage_limit ? Number(body.usage_limit) : null,
        starts_at: body.starts_at || null,
        ends_at: body.ends_at || null,
        is_active: body.is_active !== false,
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "COUPON_CREATED", entityType: "coupon", entityId: data.id, details: { code: data.code } });
    return NextResponse.json({ item: data }, { status: 201 });
  }

  const { data, error } = await admin
    .from("promotions")
    .insert({
      name: body.name,
      description: body.description || "",
      discount_type: body.discount_type,
      discount_value: Number(body.discount_value),
      scope: body.scope || "all",
      starts_at: body.starts_at || null,
      ends_at: body.ends_at || null,
      is_active: body.is_active !== false,
      banner_text: body.banner_text || "",
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "PROMOTION_CREATED", entityType: "promotion", entityId: data.id, details: { name: data.name } });
  return NextResponse.json({ item: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiPermission("promotions.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const body = await request.json();
  const table = body.kind === "coupon" ? "coupons" : "promotions";
  const admin = createAdminSupabase();
  const fields = { ...body };
  delete fields.id;
  delete fields.kind;
  if (fields.code) fields.code = String(fields.code).trim().toUpperCase();
  const { error } = await admin.from(table).update(fields).eq("id", body.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiPermission("promotions.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const id = request.nextUrl.searchParams.get("id");
  const kind = request.nextUrl.searchParams.get("kind") || "promotion";
  if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });

  const admin = createAdminSupabase();
  const { error } = await admin.from(kind === "coupon" ? "coupons" : "promotions").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
