"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import type { Brand, Category, Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function CatalogClient({
  initialProducts,
  categories,
  brands,
  whatsappNumber,
}: {
  initialProducts: Product[];
  categories: Category[];
  brands: Brand[];
  whatsappNumber: string;
}) {
  const sp = useSearchParams();
  const router = useRouter();

  const [q, setQ] = useState(sp.get("q") || "");
  const [catSlug, setCatSlug] = useState(sp.get("categoria") || "");
  const [brandSlug, setBrandSlug] = useState(sp.get("marca") || "");
  const [availability, setAvailability] = useState(sp.get("disponibilidade") || "");
  const [promoOnly, setPromoOnly] = useState(sp.get("promo") === "true");
  const [newOnly, setNewOnly] = useState(sp.get("novidades") === "true");
  const [minPrice, setMinPrice] = useState(sp.get("min") || "");
  const [maxPrice, setMaxPrice] = useState(sp.get("max") || "");
  const [sort, setSort] = useState(sp.get("ordenar") || "recent");
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Keep filters in sync when navigation changes only the query string
  // (for example Loja → Promoções or a new search from the header).
  const searchKey = sp.toString();
  useEffect(() => {
    function applySearch(value: string) {
    const params = new URLSearchParams(value);
    setQ(params.get("q") || "");
    setCatSlug(params.get("categoria") || "");
    setBrandSlug(params.get("marca") || "");
    setAvailability(params.get("disponibilidade") || "");
    setPromoOnly(params.get("promo") === "true");
    setNewOnly(params.get("novidades") === "true");
    setMinPrice(params.get("min") || "");
    setMaxPrice(params.get("max") || "");
    setSort(params.get("ordenar") || "recent");
    setPage(1);
    setMobileFilterOpen(false);
    }
    applySearch(searchKey);
    const onCatalogNavigation = (event: Event) => applySearch((event as CustomEvent<string>).detail || "");
    window.addEventListener("hf:catalog-navigation", onCatalogNavigation);
    return () => window.removeEventListener("hf:catalog-navigation", onCatalogNavigation);
  }, [searchKey]);

  const pageSize = 12;

  const filtered = useMemo(() => {
    const queryLower = q.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;

    const list = initialProducts.filter((p) => {
      if (queryLower) {
        const hay = `${p.name} ${p.sku} ${p.short_description} ${p.brand?.name || ""} ${p.category?.name || ""} ${JSON.stringify(p.specs || {})}`.toLowerCase();
        if (!hay.includes(queryLower)) return false;
      }
      if (catSlug && p.category?.slug !== catSlug) return false;
      if (brandSlug && p.brand?.slug !== brandSlug) return false;
      if (availability && p.availability_status !== availability) return false;
      if (promoOnly && !p.is_promo && !(p.promo_price != null && p.promo_price < p.sale_price)) return false;
      if (newOnly && !p.is_new) return false;
      const effective = p.promo_price ?? p.sale_price;
      if (min != null && effective < min) return false;
      if (max != null && effective > max) return false;
      return true;
    });

    list.sort((a, b) => {
      const pA = a.promo_price ?? a.sale_price;
      const pB = b.promo_price ?? b.sale_price;
      switch (sort) {
        case "price_asc":
          return pA - pB;
        case "price_desc":
          return pB - pA;
        case "bestsellers":
          return b.sales_count - a.sales_count;
        case "popular":
          return b.views_count - a.views_count;
        case "discount": {
          const dA = a.promo_price ? (a.sale_price - a.promo_price) / a.sale_price : 0;
          const dB = b.promo_price ? (b.sale_price - b.promo_price) / b.sale_price : 0;
          return dB - dA;
        }
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return list;
  }, [initialProducts, q, catSlug, brandSlug, availability, promoOnly, newOnly, minPrice, maxPrice, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const resetFilters = () => {
    setQ("");
    setCatSlug("");
    setBrandSlug("");
    setAvailability("");
    setPromoOnly(false);
    setNewOnly(false);
    setMinPrice("");
    setMaxPrice("");
    setSort("recent");
    setPage(1);
    router.replace("/loja");
  };

  const filterSidebar = (
    <div className="space-y-5">
      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
          Pesquisa rápida
        </label>
        <div className="relative">
          <input
            type="search"
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Modelo, CPU, RAM, SKU..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-3.5 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0066FF] focus:bg-white focus:outline-none"
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
          Categoria
        </label>
        <select
          value={catSlug}
          onChange={(e) => { setCatSlug(e.target.value); setPage(1); }}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none"
        >
          <option value="">Todas as categorias</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
          Marca
        </label>
        <select
          value={brandSlug}
          onChange={(e) => { setBrandSlug(e.target.value); setPage(1); }}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none"
        >
          <option value="">Todas as marcas</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>{b.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
          Disponibilidade
        </label>
        <select
          value={availability}
          onChange={(e) => { setAvailability(e.target.value); setPage(1); }}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none"
        >
          <option value="">Qualquer estado</option>
          <option value="in_stock">Disponível em Stock</option>
          <option value="on_order">Sob Consulta / Pré-encomenda</option>
          <option value="out_of_stock">Esgotado</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
          Faixa de Preço (Kz)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
            placeholder="Mínimo"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900"
          />
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
            placeholder="Máximo"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900"
          />
        </div>
      </div>

      <div className="space-y-2.5 pt-1">
        <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={promoOnly}
            onChange={(e) => { setPromoOnly(e.target.checked); setPage(1); }}
            className="accent-[#0066FF]"
          />
          <span>Apenas em promoção</span>
        </label>
        <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={newOnly}
            onChange={(e) => { setNewOnly(e.target.checked); setPage(1); }}
            className="accent-[#0066FF]"
          />
          <span>Apenas novidades</span>
        </label>
      </div>

      <button
        onClick={resetFilters}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
      >
        Limpar Filtros
      </button>
    </div>
  );

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 py-10">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#0066FF]">
              Catálogo Oficial Angola
            </span>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              {promoOnly ? "Promoções" : "Loja de Equipamentos"}
            </h1>
            <p className="mt-1 text-sm text-slate-500" role="status">
              {filtered.length} produto(s) encontrado(s) • Preços em Kwanzas (Kz / AOA)
            </p>
            {promoOnly && filtered.some((p) => p.is_demo) && <p className="mt-2 text-xs font-medium text-amber-800">Os produtos assinalados como demonstração têm preços ilustrativos e não estão disponíveis para compra.</p>}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-sm lg:hidden"
            >
              <Filter className="h-4 w-4 text-[#0066FF]" /> Filtros
            </button>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-slate-400 hidden sm:block" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Ordenar produtos"
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-sm focus:border-[#0066FF] focus:outline-none"
              >
                <option value="recent">Mais recentes</option>
                <option value="bestsellers">Mais vendidos</option>
                <option value="price_asc">Menor preço</option>
                <option value="price_desc">Maior preço</option>
                <option value="popular">Popularidade</option>
                <option value="discount">Maior desconto</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              {filterSidebar}
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {paginated.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center px-6 shadow-sm">
                <p className="text-xl font-bold text-slate-900">
                  {promoOnly ? "Não há promoções para mostrar" : "Nenhum produto encontrado"}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  {promoOnly ? "Pode consultar o catálogo completo enquanto não houver promoções disponíveis." : "Tente ajustar os filtros ou pesquisar por outro modelo ou marca."}
                </p>
                <button
                  onClick={resetFilters}
                  className="mt-5 rounded-full bg-[#0066FF] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC]"
                >
                  Repor Catálogo
                </button>
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {paginated.map((p) => (
                    <ProductCard key={p.id} product={p} whatsappNumber={whatsappNumber} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n}
                        onClick={() => setPage(n)}
                        className={`h-9 w-9 rounded-lg border text-xs font-bold transition ${
                          n === safePage
                            ? "border-[#0066FF] bg-[#0066FF] text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Mobile Filters Modal */}
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-[70] flex bg-slate-950/60 backdrop-blur-sm lg:hidden">
            <div className="h-full w-80 max-w-full overflow-y-auto border-r border-slate-200 bg-white p-5">
              <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-lg font-bold text-slate-900">Filtros</span>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Fechar filtros"
                  className="rounded p-1 text-slate-500 hover:text-slate-900"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {filterSidebar}
              <button type="button" onClick={() => setMobileFilterOpen(false)} className="mt-5 w-full rounded-xl bg-[#0066FF] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0052CC]">Ver resultados</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
