import { NextRequest, NextResponse } from "next/server";
import { logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { slugify } from "@/lib/format";

export async function GET() {
  const auth = await requireApiPermission(["blog.view", "blog.manage"]);
  if (auth.errorResponse) return auth.errorResponse;

  const admin = createAdminSupabase();
  const [{ data: posts }, { data: categories }, { data: authors }, { data: comments }] = await Promise.all([
    admin.from("blog_posts").select("*, blog_categories(id, name, slug), blog_authors(id, name)").order("created_at", { ascending: false }),
    admin.from("blog_categories").select("*").order("sort_order"),
    admin.from("blog_authors").select("*").order("name"),
    admin.from("blog_comments").select("*, blog_posts(title, slug)").order("created_at", { ascending: false }),
  ]);

  return NextResponse.json({
    posts: (posts || []).map((p) => ({
      ...p,
      category: Array.isArray(p.blog_categories) ? p.blog_categories[0] : p.blog_categories,
      author: Array.isArray(p.blog_authors) ? p.blog_authors[0] : p.blog_authors,
    })),
    categories: categories || [],
    authors: authors || [],
    comments: comments || [],
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiPermission("blog.manage");
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  const admin = createAdminSupabase();

  if (body.kind === "category") {
    const { data, error } = await admin
      .from("blog_categories")
      .insert({
        name: body.name,
        slug: body.slug ? slugify(body.slug) : slugify(body.name),
        description: body.description || "",
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ category: data }, { status: 201 });
  }

  const slug = body.slug ? slugify(body.slug) : `${slugify(body.title)}-${Date.now().toString(36).slice(-4)}`;
  const words = String(body.content || "").split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(words / 180));

  const { data, error } = await admin
    .from("blog_posts")
    .insert({
      title: body.title,
      slug,
      excerpt: body.excerpt || "",
      content: body.content || "",
      cover_image_url: body.cover_image_url || null,
      category_id: body.category_id || null,
      author_id: body.author_id || null,
      status: body.status || "draft",
      published_at:
        body.status === "published"
          ? body.published_at || new Date().toISOString()
          : body.published_at || null,
      reading_time_minutes: body.reading_time_minutes || readingMinutes,
      is_featured: Boolean(body.is_featured),
      meta_title: body.meta_title || body.title,
      meta_description: body.meta_description || body.excerpt || "",
      created_by: auth.user.id,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "BLOG_POST_CREATED", entityType: "blog_post", entityId: data.id, details: { title: data.title, status: data.status } });
  return NextResponse.json({ post: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiPermission("blog.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const body = await request.json();
  const admin = createAdminSupabase();

  if (body.kind === "comment") {
    const { error } = await admin.from("blog_comments").update({ status: body.status }).eq("id", body.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.kind === "category") {
    const { error } = await admin
      .from("blog_categories")
      .update({ name: body.name, slug: body.slug ? slugify(body.slug) : undefined, description: body.description, is_active: body.is_active })
      .eq("id", body.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  const updates: Record<string, unknown> = {
    title: body.title,
    slug: body.slug ? slugify(body.slug) : undefined,
    excerpt: body.excerpt,
    content: body.content,
    cover_image_url: body.cover_image_url,
    category_id: body.category_id || null,
    author_id: body.author_id || null,
    status: body.status,
    published_at: body.status === "published" ? body.published_at || new Date().toISOString() : body.published_at,
    is_featured: body.is_featured,
    meta_title: body.meta_title,
    meta_description: body.meta_description,
  };
  Object.keys(updates).forEach((k) => updates[k] === undefined && delete updates[k]);

  const { error } = await admin.from("blog_posts").update(updates).eq("id", body.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "BLOG_POST_UPDATED", entityType: "blog_post", entityId: body.id });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiPermission("blog.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const id = request.nextUrl.searchParams.get("id");
  const kind = request.nextUrl.searchParams.get("kind") || "post";
  if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });

  const admin = createAdminSupabase();
  const table = kind === "category" ? "blog_categories" : kind === "comment" ? "blog_comments" : "blog_posts";
  const { error } = await admin.from(table).delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
