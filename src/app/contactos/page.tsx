import React from "react";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { StoreLayout } from "@/components/store/StoreLayout";
import { ContactFormClient } from "@/components/store/ContactFormClient";
import { getPublicSettings } from "@/lib/store-data";
import { buildWhatsAppUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contactos e Localização",
  description:
    "Fale com a HF ELETRÓNICO: +244 940 085 829, +244 941 936 586, hf.eletronico7@gmail.com, Bairro 1.º de Maio, Cabinda, Angola.",
};

export default async function ContactosPage() {
  const settings = await getPublicSettings();
  const c = settings.store_contacts;

  return (
    <StoreLayout>
      <div className="bg-[#F8FAFC] py-12">
        <div className="mx-auto max-w-7xl px-4 space-y-10">
          <div className="border-b border-slate-200 pb-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#0066FF]">
              Atendimento Directo
            </span>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Contactos & Localização
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Atendimento presencial, telefónico, e-mail e WhatsApp para encomendas particulares e empresariais.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-[#0066FF] mt-0.5" />
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Telefones</h3>
                    <p className="text-sm text-slate-700 mt-1">{c.phone_primary}</p>
                    <p className="text-sm text-slate-700">{c.phone_secondary}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-[#0066FF] mt-0.5" />
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">E-mail</h3>
                    <a href={`mailto:${c.email}`} className="text-sm text-slate-700 hover:text-[#0066FF]">
                      {c.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#0066FF] mt-0.5" />
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Localização</h3>
                    <p className="text-sm text-slate-700 mt-1">{c.location}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-[#0066FF] mt-0.5" />
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Horário</h3>
                    <p className="text-sm text-slate-700 mt-1">{c.business_hours}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 space-y-3">
                <h3 className="text-base font-bold text-emerald-950">
                  Atendimento Rápido via WhatsApp
                </h3>
                <p className="text-xs text-emerald-800">
                  Seleccione uma das linhas oficiais para falar directamente com um consultor:
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <a
                    href={buildWhatsAppUrl(c.whatsapp_primary, "Olá HF ELETRÓNICO! Gostaria de apoio comercial.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-emerald-500"
                  >
                    <MessageCircle className="h-4 w-4" /> Linha 1
                  </a>
                  <a
                    href={buildWhatsAppUrl(c.whatsapp_secondary, "Olá HF ELETRÓNICO! Gostaria de apoio comercial.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-600/40 bg-white px-4 py-2.5 text-xs font-bold uppercase text-emerald-700 hover:bg-emerald-600 hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4" /> Linha 2
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ContactFormClient />
            </div>
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
