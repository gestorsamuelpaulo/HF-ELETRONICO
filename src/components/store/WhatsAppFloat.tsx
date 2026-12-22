"use client";

import React, { useState } from "react";
import { MessageCircle, X, Phone } from "lucide-react";
import type { StoreSettings } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/format";

export function WhatsAppFloat({ settings }: { settings: StoreSettings }) {
  const [open, setOpen] = useState(false);
  const c = settings.store_contacts;
  const defaultMsg = `Olá ${settings.store_identity.store_name}! Gostaria de solicitar informações sobre equipamentos disponíveis na loja.`;

  return (
    <div className="fixed bottom-[calc(74px+env(safe-area-inset-bottom))] right-5 z-[60] no-print lg:bottom-5">
      {open && (
        <div className="mb-3 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-100 bg-[#0B0F19] px-4 py-3 text-white">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider">
                Atendimento WhatsApp
              </p>
              <p className="text-[11px] text-slate-400">Escolha uma linha directa</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Fechar WhatsApp"
              className="rounded p-1 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="p-3 space-y-2">
            <a
              href={buildWhatsAppUrl(c.whatsapp_primary, defaultMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs transition hover:border-emerald-500 hover:bg-emerald-50"
            >
              <div>
                <p className="font-semibold text-slate-900">Linha Principal</p>
                <p className="text-slate-500">{c.phone_primary}</p>
              </div>
              <Phone className="h-4 w-4 text-emerald-600" />
            </a>
            <a
              href={buildWhatsAppUrl(c.whatsapp_secondary, defaultMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs transition hover:border-emerald-500 hover:bg-emerald-50"
            >
              <div>
                <p className="font-semibold text-slate-900">Linha Alternativa</p>
                <p className="text-slate-500">{c.phone_secondary}</p>
              </div>
              <Phone className="h-4 w-4 text-emerald-600" />
            </a>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen(!open)}
        aria-label="Contactar via WhatsApp"
        className="flex h-13 w-13 items-center justify-center rounded-full bg-emerald-600 p-3.5 text-white shadow-xl transition hover:scale-105 hover:bg-emerald-500"
      >
        <MessageCircle className="h-6 w-6" />
      </button>
    </div>
  );
}
