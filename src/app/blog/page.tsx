import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { StoreLayout } from "@/components/store/StoreLayout";
import { getPublishedBlogPosts } from "@/lib/store-data";
import { formatDatePT } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog & Guias Tecnológicos",
  description:
    "Artigos práticos sobre escolha de computadores portáteis, impressoras, manutenção preventiva e tecnologia em Angola.",
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const { posts, categories } = await getPublishedBlogPosts({
    categorySlug: sp.categoria,
    q: sp.q,
  });

  return (
    <StoreLayout>
      <div className="bg-[#F8FAFC] py-12 min-h-[70vh]">
        <div className="mx-auto max-w-7xl px-4 space-y-10">
          <div className="border-b border-slate-200 pb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#0066FF]">
                HF Digital Media
              </span>
              <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Blog & Guias de Tecnologia
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Recomendações técnicas, comparativos de hardware e boas práticas para empresas e utilizadores em Angola.
              </p>
            </div>

            <form action="/blog" method="get" className="flex gap-2">
              <input
                type="search"
                name="q"
                defaultValue={sp.q || ""}
                placeholder="Pesquisar artigos..."
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0066FF] focus:outline-none"
              />
              <button className="rounded-xl bg-[#0066FF] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#0052CC]">
                Buscar
              </button>
            </form>
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap gap-2">
            <Link
              href="/blog"
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                !sp.categoria
                  ? "border-[#0066FF] bg-[#0066FF] text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
              }`}
            >
              Todos
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/blog?categoria=${cat.slug}`}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  sp.categoria === cat.slug
                    ? "border-[#0066FF] bg-[#0066FF] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          {/* Posts Grid */}
          {posts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
              Nenhum artigo encontrado para os critérios seleccionados.
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                >
                  <div className="aspect-[16/9] overflow-hidden bg-slate-100">
                    <img
                      src={post.cover_image_url || "/images/banners/hero-tech-angola.png"}
                      alt={post.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-slate-500">
                      <span className="font-bold text-[#0066FF]">
                        {post.category?.name || "Artigo"}
                      </span>
                      <span>{formatDatePT(post.published_at)} • {post.reading_time_minutes} min</span>
                    </div>
                    <h2 className="text-lg font-bold leading-snug text-slate-900 group-hover:text-[#0066FF]">
                      {post.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600 flex-1">
                      {post.excerpt}
                    </p>
                    <span className="mt-4 text-xs font-bold text-[#0066FF] group-hover:underline">
                      Ler artigo completo →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </StoreLayout>
  );
}
