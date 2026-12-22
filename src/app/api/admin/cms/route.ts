import { NextRequest, NextResponse } from "next/server";
import { hasUserPermission, logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await requireApiPermission(["cms.manage", "banners.manage", "reviews.manage", "newsletter.manage", "messages.manage"]);
  if (auth.errorResponse) return auth.errorResponse;

  const admin = createAdminSupabase();
  const [
    { data: banners },
    { data: pages },
    { data: reviews },
    { data: subscribers },
    { data: messages },
  ] = await Promise.all([
    admin.from("banners").select("*").order("sort_order"),
    admin.from("cms_pages").select("*").order("slug"),
    admin.from("reviews").select("*, products(name, slug)").order("created_at", { ascending: false }),
    admin.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }),
    admin.from("contact_messages").select("*").order("created_at", { ascending: false }),
  ]);

  return NextResponse.json({
    banners: hasUserPermission(auth.user, "banners.manage") ? banners || [] : [],
    pages: hasUserPermission(auth.user, "cms.manage") ? pages || [] : [],
    reviews: hasUserPermission(auth.user, "reviews.manage") ? reviews || [] : [],
    subscribers: hasUserPermission(auth.user, "newsletter.manage") ? subscribers || [] : [],
    messages: hasUserPermission(auth.user, "messages.manage") ? messages || [] : [],
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiPermission(["banners.manage", "cms.manage", "newsletter.manage"]);
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  const admin = createAdminSupabase();

  if (body.kind === "banner") {
    if (!hasUserPermission(auth.user, "banners.manage")) {
      return NextResponse.json({ error: "Sem permissão para gerir banners." }, { status: 403 });
    }
    const { data, error } = await admin
      .from("banners")
      .insert({
        title: body.title,
        subtitle: body.subtitle || "",
        badge_text: body.badge_text || "",
        cta_label: body.cta_label || "Explorar produtos",
        cta_url: body.cta_url || "/loja",
        secondary_cta_label: body.secondary_cta_label || "Falar connosco",
        secondary_cta_url: body.secondary_cta_url || "/contactos",
        image_url: body.image_url,
        position: body.position || "hero",
        sort_order: Number(body.sort_order || 0),
        is_active: body.is_active !== false,
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "BANNER_CREATED", entityType: "banner", entityId: data.id });
    return NextResponse.json({ banner: data }, { status: 201 });
  }

  return NextResponse.json({ error: "Tipo de recurso inválido." }, { status: 400 });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiPermission(["banners.manage", "cms.manage", "reviews.manage", "messages.manage", "newsletter.manage"]);
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  const permissionByKind: Record<string, string> = { banner: "banners.manage", page: "cms.manage", review: "reviews.manage", message: "messages.manage", subscriber: "newsletter.manage" };
  if (!permissionByKind[body.kind]) return NextResponse.json({ error: "Tipo inválido." }, { status: 400 });
  if (!hasUserPermission(auth.user, permissionByKind[body.kind])) return NextResponse.json({ error: "Permissão insuficiente." }, { status: 403 });
  const admin = createAdminSupabase();

  if (body.kind === "banner") {
    const fields = { ...body };
    delete fields.id;
    delete fields.kind;
    const { error } = await admin.from("banners").update(fields).eq("id", body.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.kind === "page") {
    const { error } = await admin
      .from("cms_pages")
      .update({
        title: body.title,
        subtitle: body.subtitle,
        content: body.content,
        structured_data: body.structured_data,
        meta_title: body.meta_title,
        meta_description: body.meta_description,
        is_published: body.is_published,
        updated_by: auth.user.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", body.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "CMS_PAGE_UPDATED", entityType: "cms_page", entityId: body.id });
    return NextResponse.json({ ok: true });
  }

  if (body.kind === "review") {
    const { error } = await admin.from("reviews").update({ status: body.status }).eq("id", body.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.kind === "message") {
    const { error } = await admin
      .from("contact_messages")
      .update({ status: body.status, admin_notes: body.admin_notes, responded_by: auth.user.id })
      .eq("id", body.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.kind === "subscriber") {
    const { error } = await admin
      .from("newsletter_subscribers")
      .update({ status: body.status })
      .eq("id", body.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Operação inválida." }, { status: 400 });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiPermission(["banners.manage", "reviews.manage", "messages.manage", "newsletter.manage"]);
  if (auth.errorResponse) return auth.errorResponse;
  const id = request.nextUrl.searchParams.get("id");
  const kind = request.nextUrl.searchParams.get("kind");
  if (!id || !kind) return NextResponse.json({ error: "Parâmetros em falta." }, { status: 400 });

  const tableMap: Record<string, string> = {
    banner: "banners",
    review: "reviews",
    message: "contact_messages",
    subscriber: "newsletter_subscribers",
  };
  const table = tableMap[kind];
  if (!table) return NextResponse.json({ error: "Tipo inválido." }, { status: 400 });
  const permissions: Record<string, string> = { banner: "banners.manage", review: "reviews.manage", message: "messages.manage", subscriber: "newsletter.manage" };
  if (!hasUserPermission(auth.user, permissions[kind])) return NextResponse.json({ error: "Permissão insuficiente." }, { status: 403 });

  const admin = createAdminSupabase();
  const { error } = await admin.from(table).delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
