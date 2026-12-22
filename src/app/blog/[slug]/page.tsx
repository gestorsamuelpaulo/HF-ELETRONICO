import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Share2, Clock, User } from "lucide-react";
import { StoreLayout } from "@/components/store/StoreLayout";
import { BlogCommentsClient } from "@/components/store/BlogCommentsClient";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { buildWhatsAppUrl, formatDatePT, markdownToSafeHtml } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const admin = createAdminSupabase();
  const { data: post } = await admin
    .from("blog_posts")
    .select("title, excerpt, meta_title, meta_description, cover_image_url")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (!post) return { title: "Artigo não encontrado" };
  return {
    title: post.meta_title || post.title,
    description: post.meta_description || post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.cover_image_url ? [post.cover_image_url] : undefined,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const admin = createAdminSupabase();
  const { data: post } = await admin
    .from("blog_posts")
    .select("*, blog_categories(*), blog_authors(*)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!post) notFound();

  admin
    .from("blog_posts")
    .update({ views_count: (post.views_count || 0) + 1 })
    .eq("id", post.id)
    .then(() => {});

  const category = Array.isArray(post.blog_categories) ? post.blog_categories[0] : post.blog_categories;
  const author = Array.isArray(post.blog_authors) ? post.blog_authors[0] : post.blog_authors;

  const [{ data: related }, { data: comments }] = await Promise.all([
    admin
      .from("blog_posts")
      .select("id, title, slug, excerpt, cover_image_url, published_at, reading_time_minutes")
      .eq("status", "published")
      .neq("id", post.id)
      .limit(3),
    admin
      .from("blog_comments")
      .select("id, author_name, content, created_at")
      .eq("post_id", post.id)
      .eq("status", "approved")
      .order("created_at", { ascending: false }),
  ]);

  const safeHtml = markdownToSafeHtml(post.content);
  const shareUrl = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/blog/${post.slug}`;
  const waShare = buildWhatsAppUrl("244940085829", `Leia este artigo da HF ELETRÓNICO: "${post.title}" — ${shareUrl}`);

  return (
    <StoreLayout>
      <div className="bg-[#F8FAFC] py-12">
        <article className="mx-auto max-w-4xl px-4">
          <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <Link href="/" className="hover:text-[#0066FF]">Início</Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-[#0066FF]">Blog</Link>
            {category && (
              <>
                <span>/</span>
                <Link href={`/blog?categoria=${category.slug}`} className="font-semibold text-[#0066FF]">
                  {category.name}
                </Link>
              </>
            )}
          </div>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-4xl">
            {post.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-3 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                <User className="h-3.5 w-3.5 text-[#0066FF]" />
                {author?.name || "Equipa HF ELETRÓNICO"}
              </span>
              <span>{formatDatePT(post.published_at)}</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#0066FF]" />
                {post.reading_time_minutes} min de leitura
              </span>
            </div>

            <a
              href={waShare}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0066FF] hover:text-[#0066FF]"
            >
              <Share2 className="h-3.5 w-3.5 text-[#0066FF]" /> Partilhar no WhatsApp
            </a>
          </div>

          {post.cover_image_url && (
            <div className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <img
                src={post.cover_image_url}
                alt={post.title}
                className="max-h-[440px] w-full object-cover"
              />
            </div>
          )}

          <div
            className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm text-base leading-relaxed"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />

          <BlogCommentsClient postId={post.id} comments={comments || []} />

          {related && related.length > 0 && (
            <div className="mt-14 border-t border-slate-200 pt-10">
              <h3 className="mb-6 text-xl font-bold text-slate-950">Artigos Relacionados</h3>
              <div className="grid gap-5 sm:grid-cols-3">
                {related.map((r) => (
                  <Link
                    key={r.id}
                    href={`/blog/${r.slug}`}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-[#0066FF]"
                  >
                    <p className="text-[11px] text-slate-400">{formatDatePT(r.published_at)}</p>
                    <h4 className="mt-1 text-sm font-bold text-slate-900">{r.title}</h4>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </article>
      </div>
    </StoreLayout>
  );
}
