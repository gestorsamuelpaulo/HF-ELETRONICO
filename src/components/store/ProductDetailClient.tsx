"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  GitCompare,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import type { Product } from "@/lib/types";
import { buildWhatsAppUrl, formatDatePT, formatKz } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductCard } from "./ProductCard";

interface ReviewItem {
  id: string;
  customer_name: string;
  rating: number;
  title: string;
  comment: string;
  is_verified_purchase: boolean;
  created_at: string;
}

export function ProductDetailClient({
  product,
  related,
  reviews,
  whatsappNumber,
}: {
  product: Product;
  related: Product[];
  reviews: ReviewItem[];
  whatsappNumber: string;
}) {
  const router = useRouter();
  const { addToCart, wishlistIds, toggleWishlist, compareProducts, toggleCompare, notify } = useStore();
  const images =
    product.images && product.images.length > 0
      ? product.images
      : [{ id: "fallback", product_id: product.id, url: "/images/products/laptop-asus-vivobook.png", alt_text: product.name, sort_order: 0, is_primary: true }];

  const [activeImg, setActiveImg] = useState(images[0].url);
  const [qty, setQty] = useState(1);

  const [revName, setRevName] = useState("");
  const [revEmail, setRevEmail] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [revSubmitting, setRevSubmitting] = useState(false);

  const effectivePrice = product.promo_price ?? product.sale_price;
  const hasDiscount = product.promo_price != null && product.promo_price < product.sale_price;
  const discountPct = hasDiscount
    ? Math.round(((product.sale_price - product.promo_price!) / product.sale_price) * 100)
    : 0;

  const isOutOfStock = product.stock_quantity <= 0 && !product.allow_backorder;
  const isOnOrder = product.stock_quantity <= 0 && product.allow_backorder;
  const inWishlist = wishlistIds.includes(product.id);
  const inCompare = compareProducts.some((p) => p.id === product.id);

  const productLink =
    typeof window !== "undefined"
      ? window.location.href
      : `${process.env.NEXT_PUBLIC_SITE_URL || ""}/produto/${product.slug}`;

  const waUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Olá HF ELETRÓNICO! Gostaria de solicitar informações sobre o produto:\n• ${product.name}\n• Preço: ${formatKz(effectivePrice)}\n• SKU: ${product.sku}\n• Link: ${productLink}`
  );

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRevSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id,
          customer_name: revName,
          customer_email: revEmail,
          rating: revRating,
          title: revTitle,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Erro ao enviar avaliação.", "error");
      } else {
        notify(data.message || "Avaliação enviada para aprovação!");
        setRevName("");
        setRevEmail("");
        setRevTitle("");
        setRevComment("");
      }
    } catch {
      notify("Erro de ligação.", "error");
    } finally {
      setRevSubmitting(false);
    }
  }

  return (
    <div className="bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 py-10 space-y-12">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-[#0066FF]">Início</Link>
          <span>/</span>
          <Link href="/loja" className="hover:text-[#0066FF]">Loja</Link>
          {product.category && (
            <>
              <span>/</span>
              <Link href={`/loja?categoria=${product.category.slug}`} className="hover:text-[#0066FF]">
                {product.category.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="font-semibold text-slate-900">{product.name}</span>
        </nav>

        {product.is_demo && <div role="note" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-medium text-amber-900">Produto de demonstração. As informações e o preço são ilustrativos; não está disponível para compra.</div>}
        {/* Main Grid */}
        <div className="grid gap-10 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm lg:grid-cols-12">
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-square overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F6F7F9] p-8">
              <img
                src={activeImg}
                alt={product.name}
                className="h-full w-full object-contain"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto">
                {images.map((img) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveImg(img.url)}
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-[#F6F7F9] p-2 ${
                      activeImg === img.url ? "border-[#0066FF] ring-2 ring-[#0066FF]/30" : "border-slate-200"
                    }`}
                  >
                    <img src={img.url} alt={img.alt_text} className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & CTA */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                {product.brand && (
                  <Link
                    href={`/loja?marca=${product.brand.slug}`}
                    className="rounded-md bg-slate-900 px-2.5 py-1 font-bold uppercase text-white hover:bg-[#0066FF]"
                  >
                    {product.brand.name}
                  </Link>
                )}
                <span className="text-slate-500">SKU: {product.sku}</span>
                {avgRating && (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
                    <Star className="h-3.5 w-3.5 fill-amber-400" /> {avgRating} ({reviews.length})
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                {product.name}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {product.short_description}
              </p>
            </div>

            {/* Pricing */}
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
              {product.is_demo && <p className="mb-2 text-xs font-bold text-amber-800">Preço ilustrativo</p>}
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                  {formatKz(effectivePrice)}
                </span>
                {!product.is_demo && hasDiscount && (
                  <>
                    <span className="text-lg text-slate-400 line-through">
                      {formatKz(product.sale_price)}
                    </span>
                    <span className="rounded-md bg-[#0066FF] px-2.5 py-0.5 text-xs font-bold text-white">
                      Poupe {discountPct}%
                    </span>
                  </>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                {product.is_demo ? <span className="font-semibold text-amber-800">Exemplo ilustrativo, não disponível para compra</span> : isOutOfStock ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-red-600">
                    ● Produto actualmente esgotado
                  </span>
                ) : isOnOrder ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-amber-600">
                    ● Sob consulta / Pré-encomenda disponível
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Em stock imediato ({product.stock_quantity} unidade{product.stock_quantity > 1 ? "s" : ""})
                  </span>
                )}
                {!product.is_demo && product.warranty_text && (
                  <span className="inline-flex items-center gap-1 text-slate-600">
                    <ShieldCheck className="h-4 w-4 text-[#0066FF]" />
                    {product.warranty_text}
                  </span>
                )}
              </div>
            </div>

            {/* Quantity & Actions */}
            <div className="space-y-3">
              {!product.is_demo && !isOutOfStock && (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                    <button
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="p-3 text-slate-600 hover:text-slate-900"
                      aria-label="Diminuir"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-12 text-center text-base font-bold text-slate-900">{qty}</span>
                    <button
                      onClick={() =>
                        setQty((q) =>
                          !product.allow_backorder && product.stock_quantity > 0
                            ? Math.min(product.stock_quantity, q + 1)
                            : q + 1
                        )
                      }
                      className="p-3 text-slate-600 hover:text-slate-900"
                      aria-label="Aumentar"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => addToCart(product, qty)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-slate-800"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {isOnOrder ? "Pré-encomendar" : "Adicionar ao Carrinho"}
                  </button>

                  <button
                    onClick={() => {
                      addToCart(product, qty);
                      router.push("/checkout");
                    }}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#0066FF] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#0052CC]"
                  >
                    <Zap className="h-4 w-4" /> Comprar Agora
                  </button>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                {!product.is_demo && <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-600/40 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" /> Solicitar Informações via WhatsApp
                </a>}

                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-3 text-xs font-semibold transition ${
                    inWishlist
                      ? "border-[#0066FF] bg-[#0066FF]/10 text-[#0066FF]"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                  }`}
                >
                  <Heart className="h-4 w-4" /> {inWishlist ? "Nos Favoritos" : "Favorito"}
                </button>

                <button
                  onClick={() => toggleCompare(product)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-3 text-xs font-semibold transition ${
                    inCompare
                      ? "border-[#0066FF] bg-[#0066FF]/10 text-[#0066FF]"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                  }`}
                >
                  <GitCompare className="h-4 w-4" /> {inCompare ? "A Comparar" : "Comparar"}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-xs text-slate-600 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <Truck className="h-4 w-4 text-[#0066FF]" />
                <span>Levantamento gratuito no Bairro 1.º de Maio ou entrega em Cabinda e províncias.</span>
              </div>
              <p>
                Pagamentos aceites: Transferência Bancária, Multicaixa Express (sob validação), Pagamento na Entrega ou em Loja.
              </p>
            </div>
          </div>
        </div>

        {/* Description & Technical Specs */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold tracking-tight text-slate-950">
              Descrição Detalhada
            </h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {product.description || product.short_description}
            </p>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold tracking-tight text-slate-950">
              Especificações Técnicas
            </h2>
            <dl className="mt-4 divide-y divide-slate-100 text-sm">
              {Object.entries(product.specs || {}).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-500">{k.replace(/_/g, " ")}</dt>
                  <dd className="text-right font-semibold text-slate-900">{String(v)}</dd>
                </div>
              ))}
              {product.weight_kg && (
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-500">Peso aproximado</dt>
                  <dd className="text-right font-semibold text-slate-900">{product.weight_kg} kg</dd>
                </div>
              )}
              {product.dimensions && (
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-500">Dimensões</dt>
                  <dd className="text-right font-semibold text-slate-900">{product.dimensions}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Reviews */}
        {!product.is_demo && <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-bold tracking-tight text-slate-950">
            Avaliações de Clientes ({reviews.length})
          </h2>

          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Ainda não existem avaliações publicadas para este produto. Seja o primeiro a opinar!
                </p>
              ) : (
                reviews.map((r) => (
                  <div key={r.id} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{r.customer_name}</p>
                        <p className="text-[11px] text-slate-500">
                          {formatDatePT(r.created_at)}
                          {r.is_verified_purchase && " • Compra Verificada"}
                        </p>
                      </div>
                      <div className="flex gap-0.5 text-amber-400">
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                        ))}
                      </div>
                    </div>
                    {r.title && <p className="mt-2 text-sm font-semibold text-slate-800">{r.title}</p>}
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{r.comment}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleReviewSubmit} className="lg:col-span-5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-3">
              <h3 className="text-base font-bold text-slate-900">Escrever Avaliação</h3>
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="O seu nome *"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900"
              />
              <input
                type="email"
                value={revEmail}
                onChange={(e) => setRevEmail(e.target.value)}
                placeholder="O seu e-mail (opcional)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900"
              />
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Classificação:</span>
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900"
                >
                  <option value={5}>5 estrelas — Excelente</option>
                  <option value={4}>4 estrelas — Muito bom</option>
                  <option value={3}>3 estrelas — Razoável</option>
                  <option value={2}>2 estrelas — Abaixo do esperado</option>
                  <option value={1}>1 estrela — Fraco</option>
                </select>
              </div>
              <input
                type="text"
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Título resumo"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900"
              />
              <textarea
                required
                rows={3}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Partilhe a sua experiência com o equipamento *"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900"
              />
              <button
                type="submit"
                disabled={revSubmitting}
                className="w-full rounded-xl bg-[#0066FF] py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0052CC] disabled:opacity-50"
              >
                {revSubmitting ? "A enviar..." : "Submeter Avaliação"}
              </button>
            </form>
          </div>
        </section>}

        {/* Related Products */}
        {related.length > 0 && (
          <section>
            <h2 className="mb-6 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
              Produtos Relacionados
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} whatsappNumber={whatsappNumber} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
