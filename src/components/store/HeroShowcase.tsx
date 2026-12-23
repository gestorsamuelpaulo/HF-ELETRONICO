"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Banknote, Cpu, ShieldCheck, Truck } from "lucide-react";
import type { Banner } from "@/lib/types";

const DEFAULT_SLIDES: Banner[] = [
  {
    id: "default-slide-1",
    title: "Portáteis e Monitores de Alto Desempenho",
    subtitle:
      "Computadores portáteis, ecrãs 27\" QHD e acessórios profissionais com stock real, garantia oficial e entrega rápida em Cabinda.",
    badge_text: "PORTÁTEIS & MONITORES • CABINDA",
    cta_label: "Explorar Portáteis",
    cta_url: "/loja?categoria=portateis",
    secondary_cta_label: "Ver Catálogo",
    secondary_cta_url: "/loja",
    image_url: "/images/banners/hero-slide-1.png",
    mobile_image_url: null,
    position: "hero",
    sort_order: 1,
    is_active: true,
  },
  {
    id: "default-slide-2",
    title: "Workstations e Impressão Corporativa",
    subtitle:
      "Desktops empresariais, impressoras multifunções e tablets 2-em-1 com levantamento imediato no Bairro 1.º de Maio, Cabinda.",
    badge_text: "EMPRESAS & ESCRITÓRIOS • CABINDA",
    cta_label: "Ver Promoções",
    cta_url: "/loja?promo=true",
    secondary_cta_label: "Pedir Orçamento",
    secondary_cta_url: "/contactos",
    image_url: "/images/banners/hero-slide-2.png",
    mobile_image_url: null,
    position: "hero",
    sort_order: 2,
    is_active: true,
  },
];

export function HeroShowcase({
  banners,
}: {
  banners: Banner[];
}) {
  const slides = banners.length > 0 ? banners : DEFAULT_SLIDES;
  const [idx, setIdx] = useState(0);
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const activeIdx = idx % slides.length;
  const activeBanner = slides[activeIdx] || DEFAULT_SLIDES[0];

  // Se a URL pública do Supabase falhar, recai para a cópia local em
  // public/images/banners/ (servida pelo próprio Next.js).
  const localFallback = (url: string) => {
    const file = url.split("/").pop() || "";
    return /\/banners\//.test(url) && file ? `/images/banners/${file}` : url;
  };

  useEffect(() => {
    if (slides.length <= 1) return;
    const t = setInterval(() => {
      setIdx((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(t);
  }, [slides.length]);

  return (
    <section className="relative flex min-h-[420px] flex-col justify-between overflow-hidden bg-[#050C1B] text-white sm:min-h-[520px] lg:min-h-[600px]">
      {/* Full-Bleed Background Image across ALL viewports so text always sits over the image */}
      <div className="pointer-events-none absolute inset-0">
        {slides.map((slide, i) => (
          <img
            key={slide.id}
            src={failed[slide.id] ? localFallback(slide.image_url) : slide.image_url}
            alt={slide.title}
            loading={i === 0 ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={i === 0 ? "high" : "auto"}
            onError={() => {
              if (!failed[slide.id]) setFailed((prev) => ({ ...prev, [slide.id]: true }));
            }}
            className={`absolute inset-0 h-full w-full object-cover object-[78%_50%] transition-opacity duration-500 sm:object-[72%_50%] lg:object-[66%_50%] ${
              i === activeIdx ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}

        {/* Translucent gradient overlay: preserves the glowing hardware behind text while ensuring sharp readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#050C1B]/80 via-[#050C1B]/45 to-[#050C1B]/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050C1B]/70 via-transparent to-[#050C1B]/30" />
      </div>

      {/* Right-top tagline */}
      <span className="pointer-events-none absolute right-8 top-6 z-20 hidden select-none text-xs font-medium italic tracking-wide text-blue-100/85 drop-shadow lg:block">
        Tecnologia Sem Limites
      </span>

      {/* Hero Foreground Content Over Image */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 items-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-[560px] py-10 sm:py-12 lg:py-14">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-blue-300 drop-shadow-sm">
            {activeBanner.badge_text || "PORTÁTEIS & MONITORES • CABINDA"}
          </p>

          <h1 className="mt-3 text-3xl font-extrabold leading-[1.08] tracking-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)] sm:text-5xl lg:text-[48px]">
            {activeBanner.title}
          </h1>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-200 drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)] sm:text-[15px]">
            {activeBanner.subtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href={activeBanner.cta_url || "/loja"}
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg transition hover:bg-blue-50"
            >
              <span>{activeBanner.cta_label || "Explorar Produtos"}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={activeBanner.secondary_cta_url || "/contactos"}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#050C1B]/45 px-5 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/15"
            >
              <span>{activeBanner.secondary_cta_label || "Falar Connosco"}</span>
            </Link>
          </div>

          {/* Inline Trust Indicators */}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#050C1B]/50 text-slate-100 backdrop-blur-sm">
                <Cpu className="h-4 w-4" />
              </div>
              <div className="text-[11px] leading-tight drop-shadow-sm">
                <span className="block font-semibold text-white">Tecnologia</span>
                <span className="text-slate-300">Certificada</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#050C1B]/50 text-slate-100 backdrop-blur-sm">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div className="text-[11px] leading-tight drop-shadow-sm">
                <span className="block font-semibold text-white">Qualidade</span>
                <span className="text-slate-300">Garantida</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#050C1B]/50 text-slate-100 backdrop-blur-sm">
                <Truck className="h-4 w-4" />
              </div>
              <div className="text-[11px] leading-tight drop-shadow-sm">
                <span className="block font-semibold text-white">Entrega</span>
                <span className="text-slate-300">Rápida em Cabinda</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#050C1B]/50 text-slate-100 backdrop-blur-sm">
                <Banknote className="h-4 w-4" />
              </div>
              <div className="text-[11px] leading-tight drop-shadow-sm">
                <span className="block font-semibold text-white">Pagamento</span>
                <span className="text-slate-300">À entrega</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Centered Carousel Dots */}
      {slides.length > 1 && (
        <div className="relative z-20 flex items-center justify-center gap-2 pb-5">
          {slides.map((b, i) => (
            <button
              key={b.id}
              onClick={() => setIdx(i)}
              aria-label={`Banner ${i + 1}: ${b.title}`}
              className={`h-2 rounded-full transition-all ${
                i === activeIdx ? "w-6 bg-white" : "w-2 bg-white/40 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
