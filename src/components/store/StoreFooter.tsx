import React from "react";
import Link from "next/link";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import type { StoreSettings } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/format";

export function StoreFooter({ settings }: { settings: StoreSettings }) {
  const { store_identity: identity, store_contacts: contacts } = settings;
  const waHref = buildWhatsAppUrl(
    contacts.whatsapp_primary,
    "Olá HF ELETRÓNICO! Gostaria de apoio comercial."
  );

  return (
    <footer className="bg-[#070B12] text-slate-300 no-print">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Col 1: Brand + Tagline + Socials */}
          <div className="lg:col-span-3 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-12 items-center justify-center overflow-hidden rounded-lg border border-white/15 bg-black p-1">
                <img
                  src="/images/hf-logo.png"
                  alt={identity.brand_display_name || "HF ELETRÓNICO"}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <span className="block text-base font-extrabold tracking-tight text-white">
                  HF ELETRÓNICO
                </span>
                <span className="block text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Tecnologia & Informática
                </span>
              </div>
            </Link>

            <p className="text-xs leading-relaxed text-slate-400">
              Equipamentos informáticos originais, servidores, impressoras e periféricos com garantia oficial, entrega apenas em Cabinda e pagamento à entrega.
            </p>

            <div className="space-y-1.5 text-xs text-slate-400">
              <p className="flex items-center gap-2 text-slate-300">
                <Phone className="h-3.5 w-3.5 text-[#3B82F6]" />
                {contacts.phone_primary} | {contacts.phone_secondary}
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#3B82F6]" />
                {contacts.location}
              </p>
            </div>
          </div>

          {/* Col 2: Loja */}
          <div className="lg:col-span-2">
            <h4 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-white">
              Loja
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link href="/loja?categoria=portateis" className="hover:text-white transition">Portáteis</Link></li>
              <li><Link href="/loja?categoria=desktops" className="hover:text-white transition">Desktops & Towers</Link></li>
              <li><Link href="/loja?categoria=impressoras" className="hover:text-white transition">Impressoras</Link></li>
              <li><Link href="/loja?categoria=monitores-perifericos" className="hover:text-white transition">Monitores & Periféricos</Link></li>
              <li><Link href="/loja?categoria=tablets" className="hover:text-white transition">Tablets & 2-em-1</Link></li>
              <li><Link href="/loja?promo=true" className="text-blue-400 hover:text-blue-300 transition">Promoções Activas</Link></li>
            </ul>
          </div>

          {/* Col 3: Empresa */}
          <div className="lg:col-span-2">
            <h4 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-white">
              Empresa
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link href="/sobre" className="hover:text-white transition">Sobre Nós</Link></li>
              <li><Link href="/blog" className="hover:text-white transition">Blog & Guias</Link></li>
              <li><Link href="/comparar" className="hover:text-white transition">Comparar Equipamentos</Link></li>
              <li><Link href="/favoritos" className="hover:text-white transition">Meus Favoritos</Link></li>
              <li><Link href="/contactos" className="hover:text-white transition">Contactos</Link></li>
            </ul>
          </div>

          {/* Col 4: Suporte */}
          <div className="lg:col-span-2">
            <h4 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-white">
              Suporte
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link href="/acompanhar" className="hover:text-white transition">Acompanhar Encomenda</Link></li>
              <li><Link href="/faq" className="hover:text-white transition">Perguntas Frequentes</Link></li>
              <li><Link href="/devolucoes" className="hover:text-white transition">Garantia & Devoluções</Link></li>
              <li><Link href="/privacidade" className="hover:text-white transition">Privacidade</Link></li>
              <li><Link href="/conta" className="hover:text-white transition">Minha Conta</Link></li>
            </ul>
          </div>

          {/* Col 5: Direct Channels (matching App Badges column on right of screenshot) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Atendimento Directo
            </h4>
            <p className="text-xs leading-relaxed text-slate-400">
              Solicite orçamentos corporativos, disponibilidade imediata ou apoio técnico directo.
            </p>
            <div className="flex flex-col gap-2.5 pt-1">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-slate-700/80 bg-[#0F172A] px-4 py-2.5 transition hover:border-[#0066FF] hover:bg-[#131F38]"
              >
                <MessageCircle className="h-5 w-5 text-emerald-400 shrink-0" />
                <div className="leading-tight">
                  <span className="block text-[10px] text-slate-400">Falar Agora via</span>
                  <span className="block text-xs font-bold text-white">WhatsApp Comercial</span>
                </div>
              </a>

              <Link
                href="/contactos"
                className="flex items-center gap-3 rounded-xl border border-slate-700/80 bg-[#0F172A] px-4 py-2.5 transition hover:border-[#0066FF] hover:bg-[#131F38]"
              >
                <MapPin className="h-5 w-5 text-[#3B82F6] shrink-0" />
                <div className="leading-tight">
                  <span className="block text-[10px] text-slate-400">Visite a Loja em Cabinda</span>
                  <span className="block text-xs font-bold text-white">Bairro 1.º de Maio</span>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="mt-10 flex flex-col gap-3 border-t border-slate-800/80 pt-6 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} HF ELETRÓNICO. Todos os direitos reservados.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacidade" className="hover:text-slate-300 transition">Política de Privacidade</Link>
            <span className="text-slate-700">|</span>
            <Link href="/termos" className="hover:text-slate-300 transition">Termos e Condições</Link>
            <span className="text-slate-700">|</span>
            <Link href="/sitemap.xml" className="hover:text-slate-300 transition">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
