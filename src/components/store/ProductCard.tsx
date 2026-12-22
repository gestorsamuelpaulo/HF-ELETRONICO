"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, GitCompare, MessageCircle } from "lucide-react";
import type { Product } from "@/lib/types";
import { buildWhatsAppUrl, formatKz } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

export function ProductCard({
  product,
  whatsappNumber = "244940085829",
  compact = false,
}: {
  product: Product;
  whatsappNumber?: string;
  compact?: boolean;
}) {
  const { addToCart, wishlistIds, toggleWishlist, compareProducts, toggleCompare } = useStore();
  const inWishlist = wishlistIds.includes(product.id);
  const inCompare = compareProducts.some((p) => p.id === product.id);
  const imgUrl = product.images?.[0]?.url || "/images/products/laptop-asus-vivobook.png";
  const effectivePrice = product.promo_price ?? product.sale_price;
  const hasDiscount = product.promo_price != null && product.promo_price < product.sale_price;
  const discountPct = hasDiscount
    ? Math.round(((product.sale_price - product.promo_price!) / product.sale_price) * 100)
    : 0;

  const isOutOfStock = product.stock_quantity <= 0 && !product.allow_backorder;
  const isOnOrder = product.stock_quantity <= 0 && product.allow_backorder;

  const waMessage = `Olá HF ELETRÓNICO! Tenho interesse no produto "${product.name}" (SKU: ${product.sku}) anunciado por ${formatKz(effectivePrice)}.`;

  return (
    <div className="group flex flex-col rounded-md border border-slate-200/90 bg-white p-3 transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_12px_28px_rgba(15,23,42,0.08)]">
      {/* Light Studio Image Box — Badges & Actions strictly ABOVE the product photo */}
      <div className="mb-3 flex flex-col overflow-hidden rounded-sm bg-white p-2.5">
        {/* Top Bar: Badges Left + Actions Right */}
        <div className="mb-1.5 flex min-h-[28px] items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {product.is_demo && <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">Demonstração</span>}
            {!product.is_demo && hasDiscount && (
              <span className="rounded-md bg-[#0066FF] px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                -{discountPct}%
              </span>
            )}
            {!product.is_demo && !hasDiscount && product.is_new && (
              <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                Novo
              </span>
            )}
            {!product.is_demo && isOutOfStock && (
              <span className="rounded-md bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                Esgotado
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {!compact && (
              <button
                onClick={() => toggleCompare(product)}
                aria-label="Comparar"
                className={`flex h-7 w-7 items-center justify-center rounded-full border shadow-sm transition ${
                  inCompare
                    ? "border-[#0066FF] bg-[#0066FF] text-white"
                    : "border-slate-200 bg-white text-slate-500 hover:text-slate-900"
                }`}
              >
                <GitCompare className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              onClick={() => toggleWishlist(product.id)}
              aria-label="Favorito"
              className={`flex h-7 w-7 items-center justify-center rounded-full border shadow-sm transition ${
                inWishlist
                  ? "border-[#0066FF] bg-[#0066FF] text-white"
                  : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              <Heart className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Unobstructed Product Photo */}
        <Link
          href={`/produto/${product.slug}`}
          className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-md bg-white/70 p-2"
        >
          <img
            src={imgUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
          />
        </Link>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col">
        <Link
          href={`/produto/${product.slug}`}
          className="line-clamp-2 min-h-[2.25rem] text-[13px] font-semibold leading-snug text-slate-900 transition hover:text-[#0066FF]"
        >
          {product.name}
        </Link>

        <p className="mt-2 text-[11px] text-slate-500">{product.is_demo ? "Exemplo ilustrativo · Não disponível para compra" : <>{product.brand?.name || "Tecnologia"} · <span className={isOutOfStock ? "text-red-700" : isOnOrder ? "text-amber-700" : "text-emerald-700"}>{isOutOfStock ? "Esgotado" : isOnOrder ? "Por encomenda" : "Em stock"}</span></>}</p>

        {/* Price */}
        {product.is_demo && <p className="mt-2 text-[10px] font-semibold text-amber-800">Preço ilustrativo</p>}
        <div className="mt-auto pt-2 flex min-h-[36px] flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <span className="whitespace-nowrap text-[14px] sm:text-[15px] font-extrabold tracking-tight text-slate-950">
            {formatKz(effectivePrice)}
          </span>
          {!product.is_demo && hasDiscount && (
            <span className="whitespace-nowrap text-[11px] text-slate-400 line-through">
              {formatKz(product.sale_price)}
            </span>
          )}
        </div>

        {/* Action CTA */}
        <div className="mt-2.5 flex items-center gap-1.5">
          {product.is_demo ? (
            <Link href={`/produto/${product.slug}`} className="flex flex-1 items-center justify-center rounded-md border border-slate-300 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">Ver exemplo</Link>
          ) : isOutOfStock ? (
            <a
              href={buildWhatsAppUrl(
                whatsappNumber,
                `Olá! Gostaria de saber quando o produto "${product.name}" (${product.sku}) voltará ao stock.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 py-2 text-xs font-semibold text-slate-800 transition hover:bg-emerald-600 hover:border-emerald-600 hover:text-white"
            >
              <MessageCircle className="h-3.5 w-3.5" /> Consultar
            </a>
          ) : (
            <>
              <button
                onClick={() => addToCart(product, 1)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#0066FF] py-2 text-xs font-semibold text-white transition hover:bg-[#0066FF]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{isOnOrder ? "Pré-encomendar" : "Adicionar"}</span>
              </button>
              {!compact && (
                <a
                  href={buildWhatsAppUrl(whatsappNumber, waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Perguntar no WhatsApp"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-emerald-500 hover:text-emerald-600"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                </a>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
