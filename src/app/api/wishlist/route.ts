import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ items: [] });

  const admin = createAdminSupabase();
  const { data } = await admin
    .from("wishlists")
    .select("product_id, products(id, name, slug, sku, sale_price, promo_price, stock_quantity, availability_status, allow_backorder, product_images(url, is_primary))")
    .eq("profile_id", user.id);

  return NextResponse.json({ items: data || [] });
}

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Autenticação necessária." }, { status: 401 });
  }

  const body = await request.json();
  if (!body.product_id) {
    return NextResponse.json({ error: "product_id obrigatório." }, { status: 400 });
  }

  const admin = createAdminSupabase();
  await admin
    .from("wishlists")
    .upsert({ profile_id: user.id, product_id: body.product_id }, { onConflict: "profile_id,product_id" });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Autenticação necessária." }, { status: 401 });
  }

  const productId = request.nextUrl.searchParams.get("product_id");
  if (!productId) return NextResponse.json({ error: "product_id obrigatório." }, { status: 400 });

  const admin = createAdminSupabase();
  await admin
    .from("wishlists")
    .delete()
    .eq("profile_id", user.id)
    .eq("product_id", productId);

  return NextResponse.json({ ok: true });
}
