"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  Menu,
  X,
  GitCompare,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { Product, StoreSettings, UserContext } from "@/lib/types";
import { formatKz } from "@/lib/format";
import { isStaffRole } from "@/lib/auth/session-client";

export function StoreHeader({
  settings,
  user,
}: {
  settings: StoreSettings;
  user: UserContext | null;
}) {
  const router = useRouter();
  const { cartCount, setIsCartOpen, wishlistIds, compareProducts } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const identity = settings.store_identity;
  const staff = user && isStaffRole(user.role_slug);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(trimmed)}&limit=5`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.products || []);
          setShowDropdown(true);
        }
      } catch {
        // ignore
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDropdown(false);
    setMobileOpen(false);
    router.push(query.trim() ? `/loja?q=${encodeURIComponent(query.trim())}` : "/loja");
  };

  const navLinks = [
    { href: "/", label: "Início" },
    { href: "/loja", label: "Loja" },
    { href: "/#categorias", label: "Categorias" },
    { href: "/loja?promo=true", label: "Promoções" },
    { href: "/sobre", label: "Sobre Nós" },
    { href: "/blog", label: "Blog" },
    { href: "/contactos", label: "Suporte" },
  ];

  return (
    <header className="relative z-50 bg-white border-b border-slate-200/90 shadow-[0_1px_12px_rgba(15,23,42,0.05)] no-print">
      <div className="hidden bg-[#101d33] text-slate-200 sm:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-[11px]">
          <span>Tecnologia para o seu dia a dia</span>
          <div className="flex items-center gap-5"><Link href="/acompanhar" className="hover:text-white">Acompanhar encomenda</Link><Link href="/contactos" className="hover:text-white">Contactos</Link></div>
        </div>
      </div>
      {/* Main White Header Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-4 py-2.5 sm:py-3">
        {/* Left: Mobile Trigger + Brand */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={mobileOpen}
            className="rounded-lg border border-slate-200 p-1.5 sm:p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group min-w-0">
            <div className="flex h-9 w-11 sm:h-10 sm:w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#0B0F19] p-1 shadow-sm transition group-hover:ring-2 group-hover:ring-[#0066FF]/40">
              <img
                src="/images/hf-logo.png"
                alt={identity.brand_display_name || "HF ELETRÓNICO"}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="leading-none min-w-0">
              <span className="block truncate text-[13.5px] sm:text-[17px] font-extrabold tracking-tight text-slate-900">
                HF ELETRÓNICO
              </span>
              <span className="block truncate text-[7.5px] sm:text-[9px] font-semibold uppercase tracking-[0.09em] sm:tracking-[0.18em] text-slate-400">
                Tecnologia & Informática
              </span>
            </div>
          </Link>
        </div>

        {/* Center-Right Pill Live Search */}
        <div ref={searchRef} className="relative hidden md:block flex-1 max-w-2xl mx-6">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
              placeholder="Procurar produtos, marcas e categorias..."
              aria-label="Pesquisar produtos"
              className="w-full rounded-full border border-blue-600 bg-white py-3 pl-10 pr-28 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#0066FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066FF]/15"
            />
            <button type="submit" className="absolute right-1 top-1 bottom-1 rounded-full bg-blue-700 px-5 text-xs font-bold text-white hover:bg-blue-800">Pesquisar</button>
          </form>

          {showDropdown && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl z-50">
              {suggestions.map((item) => (
                <Link
                  key={item.id}
                  href={`/produto/${item.slug}`}
                  onClick={() => setShowDropdown(false)}
                  className="flex items-center gap-3 border-b border-slate-100 px-3.5 py-2.5 transition hover:bg-slate-50"
                >
                  <img
                    src={item.images?.[0]?.url || "/images/products/laptop-asus-vivobook.png"}
                    alt={item.name}
                    className="h-10 w-10 rounded-lg bg-[#F6F7F9] object-contain p-1"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900">{item.name}</p>
                    <p className="text-[11px] text-slate-500">{item.brand?.name || item.sku}</p>
                  </div>
                  <span className="text-xs font-bold text-[#0066FF] whitespace-nowrap">
                    {formatKz(item.promo_price ?? item.sale_price)}
                  </span>
                </Link>
              ))}
              <Link
                href={`/loja?q=${encodeURIComponent(query)}`}
                onClick={() => setShowDropdown(false)}
                className="block bg-slate-50 px-4 py-2.5 text-center text-xs font-semibold text-[#0066FF] hover:underline"
              >
                Ver todos os resultados →
              </Link>
            </div>
          )}
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0 pr-0.5 sm:pr-0">
          {staff && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#0066FF]/10 px-3 py-1.5 text-xs font-semibold text-[#0066FF] transition hover:bg-[#0066FF] hover:text-white"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin</span>
            </Link>
          )}

          <Link
            href="/comparar"
            aria-label="Comparador de produtos"
            title="Comparar"
            className="hidden sm:inline-flex relative rounded-full p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <GitCompare className="h-[18px] w-[18px]" />
            {compareProducts.length > 0 && (
              <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                {compareProducts.length}
              </span>
            )}
          </Link>

          <Link
            href="/favoritos"
            aria-label="Favoritos"
            title="Favoritos"
            className="relative rounded-full p-1.5 sm:p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <Heart className="h-[18px] w-[18px]" />
            {wishlistIds.length > 0 && (
              <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            href={user ? "/conta" : "/entrar"}
            aria-label={user ? "Minha conta" : "Entrar"}
            title={user ? "Minha Conta" : "Entrar"}
            className="rounded-full p-1.5 sm:p-2 text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <User className="h-[19px] w-[19px]" />
          </Link>

          <button
            onClick={() => setIsCartOpen(true)}
            aria-label="Abrir carrinho"
            title="Carrinho"
            className="relative rounded-full p-1.5 sm:p-2 text-slate-800 transition hover:bg-slate-100 hover:text-[#0066FF]"
          >
            <ShoppingCart className="h-[20px] w-[20px]" />
            <span className="absolute right-0 top-0 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#0066FF] px-1 text-[10px] font-bold text-white shadow-sm">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      <div className="px-4 pb-3 md:hidden">
        <form onSubmit={handleSearchSubmit} className="relative">
          <label htmlFor="mobile-search" className="sr-only">Pesquisar produtos</label>
          <input id="mobile-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="O que procura?" className="w-full rounded-md border border-slate-200 bg-slate-50 py-2.5 pl-3 pr-12 text-sm outline-none focus:border-blue-600" />
          <button aria-label="Pesquisar" className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md bg-blue-700 text-white"><Search className="h-4 w-4" /></button>
        </form>
      </div>
      <nav aria-label="Navegação principal" className="hidden bg-[#0874d1] lg:block">
        <div className="mx-auto flex max-w-7xl items-center gap-8 px-4">
          <Link href="/loja" className="flex items-center gap-2 bg-white/15 px-5 py-3.5 text-xs font-bold text-white hover:bg-white/25"><Menu className="h-4 w-4" /> Todas as categorias</Link>
          {navLinks.map((lnk) => <Link key={lnk.href} href={lnk.href} className="text-[13px] font-semibold text-white transition hover:text-blue-100">{lnk.label}</Link>)}
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden space-y-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Pesquisar produtos..."
              className="w-full rounded-full border border-slate-200 bg-[#F3F4F6] py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none"
            />
          </form>

          <div className="grid grid-cols-2 gap-2">
            {[
              ...navLinks,
              { href: "/acompanhar", label: "Acompanhar" },
              { href: "/comparar", label: "Comparar" },
            ].map((lnk) => (
              <Link
                key={lnk.href}
                href={lnk.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 hover:border-[#0066FF] hover:text-[#0066FF]"
              >
                {lnk.label}
              </Link>
            ))}
            {staff && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-[#0066FF] px-3 py-2.5 text-xs font-bold text-white"
              >
                <ShieldCheck className="h-4 w-4" /> Aceder ao Painel Admin
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
