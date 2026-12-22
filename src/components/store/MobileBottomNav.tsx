"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Grid2X2, Home, Store, Tags, UserRound } from "lucide-react";

type MenuItem = "inicio" | "categorias" | "loja" | "promocoes" | "conta";

export function MobileBottomNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const [hash, setHash] = useState("");
  const [pending, setPending] = useState<MenuItem | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const accountHref = "/conta";

  useEffect(() => {
    function syncHash() { setHash(window.location.hash); }
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);
  useEffect(() => {
    setPending(null);
    if (timer.current) clearTimeout(timer.current);
  }, [pathname, search, hash]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const current: MenuItem | null = pathname === "/" ? (hash === "#categorias" ? "categorias" : "inicio")
    : pathname === "/loja" ? (searchParams.get("promo") === "true" ? "promocoes" : "loja")
    : pathname.startsWith("/produto/") ? "loja"
    : ["/conta", "/entrar", "/registar"].includes(pathname) ? "conta" : null;

  function onNavigate(item: MenuItem, href: string) {
    // Reapply a destination even when the current URL is already identical.
    if (pathname === "/loja" && (item === "loja" || item === "promocoes")) {
      window.dispatchEvent(new CustomEvent("hf:catalog-navigation", { detail: item === "promocoes" ? "promo=true" : "" }));
    }
    const target = new URL(href, window.location.origin);
    const sameDestination = target.pathname === pathname && target.search.slice(1) === search && (target.hash || "") === hash;
    if (sameDestination) {
      setPending(null);
      if (target.hash) document.getElementById(target.hash.slice(1))?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      return;
    }
    if (target.pathname === pathname && target.hash) {
      setHash(target.hash);
      setPending(null);
      return;
    }
    setPending(item);
    if (timer.current) clearTimeout(timer.current);
    // Do not leave the interface indefinitely claiming a navigation is loading.
    timer.current = setTimeout(() => setPending(null), 15000);
  }

  const items = [
    { id: "inicio" as const, label: "Início", href: "/", Icon: Home },
    { id: "categorias" as const, label: "Categorias", href: "/#categorias", Icon: Grid2X2 },
    { id: "loja" as const, label: "Loja", href: "/loja", Icon: Store },
    { id: "promocoes" as const, label: "Promoções", href: "/loja?promo=true", Icon: Tags },
    { id: "conta" as const, label: "Conta", href: accountHref, Icon: UserRound },
  ];

  return <nav aria-label="Navegação móvel" className="fixed inset-x-0 bottom-0 z-[55] border-t border-slate-200 bg-white shadow-[0_-3px_16px_rgba(15,23,42,0.06)] lg:hidden no-print" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
    <div className="mx-auto flex max-w-xl items-stretch">
      {items.map(({ id, label, href, Icon }) => {
        const active = (pending || current) === id;
        return <Link key={id} href={href} prefetch aria-current={!pending && current === id ? "page" : undefined} onNavigate={() => onNavigate(id, href)} className={`relative flex min-h-[58px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-700 active:scale-95 motion-reduce:transition-none ${active ? "text-blue-700" : "text-slate-500 hover:text-blue-700"}`}>
          {active && <span aria-hidden="true" className="absolute top-0 h-0.5 w-7 rounded-full bg-blue-700" />}
          <Icon aria-hidden="true" className="h-5 w-5" />
          <span>{label}</span>
          {pending === id && <span aria-hidden="true" className="absolute right-[20%] top-1.5 h-2 w-2 rounded-full bg-blue-600 motion-safe:animate-pulse" />}
        </Link>;
      })}
    </div>
    <span role="status" aria-live="polite" className="sr-only">{pending ? `A abrir ${items.find((item) => item.id === pending)?.label || "página"}` : ""}</span>
  </nav>;
}
