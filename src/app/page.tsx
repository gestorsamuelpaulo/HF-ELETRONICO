import React from "react";
import Link from "next/link";
import { ArrowRight, BadgePercent, Headphones, ShieldCheck, Sparkles } from "lucide-react";
import { StoreLayout } from "@/components/store/StoreLayout";
import { HeroShowcase } from "@/components/store/HeroShowcase";
import { ProductCard } from "@/components/store/ProductCard";
import { NewsletterBanner } from "@/components/store/NewsletterBanner";
import { getPublicBanners, getPublicBrands, getPublicCategories, getPublicSettings, getPublishedBlogPosts, getPublishedProducts } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, banners, categories, brands, recent, featured, promos, blog] = await Promise.all([
    getPublicSettings(), getPublicBanners(), getPublicCategories(), getPublicBrands(),
    getPublishedProducts({ limit: 8 }), getPublishedProducts({ featuredOnly: true, limit: 8 }),
    getPublishedProducts({ promoOnly: true, limit: 5 }), getPublishedBlogPosts({ limit: 3 }),
  ]);
  const perks = [
    { icon: BadgePercent, title: "Oportunidades de desconto", description: "Descubra os produtos em promoção." },
    { icon: Sparkles, title: "Novidades em tecnologia", description: "Encontre equipamentos para cada necessidade." },
    { icon: Headphones, title: "Atendimento próximo", description: "Conte com apoio para escolher o produto certo." },
    { icon: ShieldCheck, title: "Compre com confiança", description: "Consulte as condições e a garantia dos produtos." },
  ];
  const wa = settings.store_contacts.whatsapp_primary;
  return (
    <StoreLayout>
      {/* Hero full-bleed: ocupa toda a largura do ecrã no desktop, sem ser
          espremido por um container estreito nem por uma sidebar ao lado. */}
      <HeroShowcase banners={banners} />
      <div className="mx-auto grid max-w-[1600px] gap-5 px-4 pt-6 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:px-8">
        <aside aria-label="Categorias de produtos" className="hidden overflow-hidden rounded-md border border-slate-200 bg-white lg:block">
          <h2 className="border-b border-slate-100 px-5 py-4 text-sm font-bold text-slate-900">Categorias</h2>
          <div className="py-1">{categories.slice(0, 8).map(cat => <Link key={cat.id} href={`/loja?categoria=${cat.slug}`} className="flex items-center justify-between border-b border-slate-50 px-5 py-3 text-[13px] text-slate-600 hover:bg-blue-50 hover:text-blue-700"><span>{cat.name}</span><span aria-hidden="true">›</span></Link>)}<Link href="/loja" className="block px-5 py-3 text-xs font-semibold text-blue-700 hover:underline">Ver todas as categorias →</Link></div>
        </aside>
        <section aria-label="Vantagens da loja" className="grid grid-cols-2 items-start gap-x-5 gap-y-6 py-2 lg:grid-cols-4">
          {perks.map(({icon: Icon, title, description}) => <div key={title} className="flex items-start gap-3"><Icon className="h-7 w-7 shrink-0 text-blue-700" strokeWidth={1.5} /><div><h2 className="text-xs font-bold text-slate-900 sm:text-sm">{title}</h2><p className="mt-1 text-xs leading-relaxed text-slate-500">{description}</p></div></div>)}
        </section>
      </div>
      <section className="bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between gap-3 border-b border-slate-200 pb-4"><div><p className="mb-1 text-[11px] font-bold uppercase tracking-[.16em] text-blue-700">Explore a loja</p><h2 className="text-2xl font-bold tracking-tight text-slate-900">Novos produtos</h2></div><Link href="/loja" className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-700 hover:underline sm:text-sm">Ver todos <ArrowRight className="h-4 w-4" /></Link></div>
          {recent.products.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">{recent.products.map(p => <ProductCard key={p.id} product={p} whatsappNumber={wa} />)}</div> : <p className="py-6 text-sm text-slate-500">O catálogo está a ser actualizado. Volte em breve.</p>}
        </div>
      </section>
      <section id="categorias" className="bg-[#f5f7fa] py-10 sm:py-14">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8"><div className="mb-6 flex items-end justify-between gap-3"><div><p className="mb-1 text-[11px] font-bold uppercase tracking-[.16em] text-blue-700">Encontre o que precisa</p><h2 className="text-2xl font-bold tracking-tight text-slate-900">Comprar por categoria</h2></div><Link href="/loja" className="text-xs font-semibold text-blue-700 hover:underline sm:text-sm">Ver catálogo <span aria-hidden="true">→</span></Link></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{categories.slice(0, 6).map(cat => <Link key={cat.id} href={`/loja?categoria=${cat.slug}`} className="group flex min-h-40 flex-col items-center justify-center rounded-md border border-slate-200 bg-white p-4 text-center transition hover:border-blue-300 hover:shadow-md"><img src={cat.image_url || "/images/products/laptop-asus-vivobook.png"} alt="" className="h-24 w-full object-contain transition group-hover:scale-105" /><span className="mt-3 text-sm font-semibold text-slate-800 group-hover:text-blue-700">{cat.name}</span></Link>)}</div>
        </div>
      </section>
      {featured.products.length > 0 && <section className="bg-white py-10 sm:py-14"><div className="mx-auto grid max-w-[1600px] gap-6 px-4 sm:px-6 lg:px-8 lg:grid-cols-12"><div className="flex flex-col justify-center rounded-md bg-[#102443] px-7 py-10 text-white lg:col-span-4"><p className="text-xs font-bold uppercase tracking-[.18em] text-blue-300">Tecnologia para si</p><h2 className="mt-3 text-3xl font-bold leading-tight">Escolhas certas para o seu dia a dia.</h2><p className="mt-3 text-sm leading-relaxed text-slate-300">Explore equipamentos para trabalhar, estudar e manter tudo ligado.</p><Link href="/loja" className="mt-6 inline-flex w-fit items-center gap-2 rounded-md bg-white px-5 py-3 text-xs font-bold text-slate-900 hover:bg-blue-50">Ver produtos <ArrowRight className="h-4 w-4" /></Link></div><div className="lg:col-span-8"><div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-4"><h2 className="text-xl font-bold text-slate-900">Produtos em destaque</h2><Link href="/loja" className="text-xs font-semibold text-blue-700 hover:underline">Ver todos →</Link></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3">{featured.products.slice(0, 3).map(p => <ProductCard key={p.id} product={p} whatsappNumber={wa} compact />)}</div></div></div></section>}
      {promos.products.length > 0 && <section className="bg-[#f5f7fa] py-10 sm:py-14"><div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8"><div className="mb-6 flex items-end justify-between border-b border-slate-200 pb-4"><div><p className="mb-1 text-[11px] font-bold uppercase tracking-[.16em] text-blue-700">Aproveite</p><h2 className="text-2xl font-bold text-slate-900">Oportunidades e promoções</h2></div><Link href="/loja?promo=true" className="text-xs font-semibold text-blue-700 hover:underline">Ver promoções →</Link></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{promos.products.map(p => <ProductCard key={p.id} product={p} whatsappNumber={wa} compact />)}</div></div></section>}
      {brands.length > 0 && <section className="border-b border-slate-200 bg-white py-9"><div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-center gap-x-10 gap-y-5 px-4">{brands.map(b => <Link key={b.id} href={`/loja?marca=${b.slug}`} className="text-sm font-extrabold uppercase tracking-widest text-slate-400 hover:text-blue-700">{b.name}</Link>)}</div></section>}
      {blog.posts.length > 0 && <section className="bg-white pt-12"><div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8"><div className="mb-6 flex justify-between"><h2 className="text-2xl font-bold text-slate-900">Dicas e novidades</h2><Link href="/blog" className="text-sm font-semibold text-blue-700 hover:underline">Ver blog →</Link></div><div className="grid gap-4 md:grid-cols-3">{blog.posts.map(post => <Link key={post.id} href={`/blog/${post.slug}`} className="group overflow-hidden rounded-md border border-slate-200"><img src={post.cover_image_url || "/images/banners/hero-tech-angola.png"} alt="" className="aspect-video w-full object-cover"/><div className="p-5"><h3 className="font-bold text-slate-900 group-hover:text-blue-700">{post.title}</h3><p className="mt-2 line-clamp-2 text-sm text-slate-500">{post.excerpt}</p></div></Link>)}</div></div></section>}
      <NewsletterBanner />
    </StoreLayout>
  );
}
