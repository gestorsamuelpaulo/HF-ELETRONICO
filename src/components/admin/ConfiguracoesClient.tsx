"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Save, Trash2 } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export function ConfiguracoesClient() {
  const { notify } = useStore();
  const [identity, setIdentity] = useState<Record<string, string>>({});
  const [checkout, setCheckout] = useState<Record<string, unknown>>({});
  const [homepage, setHomepage] = useState<Record<string, string>>({});

  const loadSettings = useCallback(async () => {
    const res = await fetch("/api/admin/settings");
    if (res.ok) {
      const d = await res.json();
      for (const s of d.settings || []) {
        if (s.key === "store_identity") setIdentity(s.value || {});
        if (s.key === "checkout_config") setCheckout(s.value || {});
        if (s.key === "homepage_config") setHomepage(s.value || {});
      }
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  async function saveKey(key: string, value: unknown) {
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    if (res.ok) notify("Configurações guardadas com sucesso!");
    else notify("Erro ao guardar configurações.", "error");
  }

  async function purgeDemo() {
    if (!confirm("Remover encomendas e clientes marcados como demonstração?")) return;
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "purge_demo_orders" }),
    });
    if (res.ok) notify("Registos de demonstração eliminados!");
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-zinc-800 pb-5">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-electric">Administração da Loja</span>
        <h1 className="font-display text-3xl font-bold uppercase text-white">Configurações Gerais</h1>
      </div>

      {/* Store Identity */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveKey("store_identity", identity);
        }}
        className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 text-xs"
      >
        <h2 className="font-display text-xl uppercase text-white">Identidade & Contactos</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-zinc-400">Nome Oficial</label>
            <input value={identity.store_name || ""} onChange={(e) => setIdentity({ ...identity, store_name: e.target.value })} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
          </div>
          <div>
            <label className="mb-1 block text-zinc-400">Nome de Exibição (Logo)</label>
            <input value={identity.display_name || ""} onChange={(e) => setIdentity({ ...identity, display_name: e.target.value })} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
          </div>
          <div>
            <label className="mb-1 block text-zinc-400">Telefone Principal</label>
            <input value={identity.phone_primary || ""} onChange={(e) => setIdentity({ ...identity, phone_primary: e.target.value })} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
          </div>
          <div>
            <label className="mb-1 block text-zinc-400">Telefone Secundário</label>
            <input value={identity.phone_secondary || ""} onChange={(e) => setIdentity({ ...identity, phone_secondary: e.target.value })} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
          </div>
          <div>
            <label className="mb-1 block text-zinc-400">E-mail de Contacto</label>
            <input value={identity.email || ""} onChange={(e) => setIdentity({ ...identity, email: e.target.value })} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
          </div>
          <div>
            <label className="mb-1 block text-zinc-400">Endereço / Localização</label>
            <input value={identity.address || ""} onChange={(e) => setIdentity({ ...identity, address: e.target.value })} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
          </div>
          <div>
            <label className="mb-1 block text-zinc-400">Número WhatsApp (sem +)</label>
            <input value={identity.whatsapp_number || ""} onChange={(e) => setIdentity({ ...identity, whatsapp_number: e.target.value })} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
          </div>
          <div>
            <label className="mb-1 block text-zinc-400">Horário de Atendimento</label>
            <input value={identity.business_hours || ""} onChange={(e) => setIdentity({ ...identity, business_hours: e.target.value })} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
          </div>
        </div>
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-electric px-5 py-2.5 font-bold uppercase text-white">
          <Save className="h-4 w-4" /> Guardar Identidade
        </button>
      </form>

      {/* Checkout & Shipping */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveKey("checkout_config", checkout);
        }}
        className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 text-xs"
      >
        <h2 className="font-display text-xl uppercase text-white">Entregas, Taxas & Pagamento</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-zinc-400">Taxa Base de Entrega Cabinda (Kz)</label>
            <input
              type="number"
              value={Number(checkout.default_shipping_cabinda ?? checkout.default_shipping_luanda ?? 0)}
              onChange={(e) =>
                setCheckout({
                  ...checkout,
                  default_shipping_cabinda: Number(e.target.value),
                  default_shipping_luanda: Number(e.target.value),
                })
              }
              className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-zinc-400">Entrega Grátis a partir de (Kz)</label>
            <input
              type="number"
              value={Number(checkout.free_shipping_threshold || 0)}
              onChange={(e) => setCheckout({ ...checkout, free_shipping_threshold: Number(e.target.value) })}
              className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-zinc-400">Telefone Multicaixa Express</label>
            <input
              value={String(checkout.multicaixa_express_phone || "")}
              onChange={(e) => setCheckout({ ...checkout, multicaixa_express_phone: e.target.value })}
              className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-zinc-400">IBAN / Instruções Bancárias</label>
            <input
              value={String(checkout.bank_transfer_instructions || "")}
              onChange={(e) => setCheckout({ ...checkout, bank_transfer_instructions: e.target.value })}
              className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white"
            />
          </div>
        </div>
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-electric px-5 py-2.5 font-bold uppercase text-white">
          <Save className="h-4 w-4" /> Guardar Checkout
        </button>
      </form>

      {/* Homepage & Demo Maintenance */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveKey("homepage_config", homepage);
        }}
        className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 text-xs"
      >
        <h2 className="font-display text-xl uppercase text-white">Página Inicial (Textos Configuráveis)</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-zinc-400">Badge Superior</label>
            <input value={homepage.hero_badge || ""} onChange={(e) => setHomepage({ ...homepage, hero_badge: e.target.value })} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
          </div>
          <div>
            <label className="mb-1 block text-zinc-400">Faixa Promocional Topo</label>
            <input value={homepage.promo_strip || ""} onChange={(e) => setHomepage({ ...homepage, promo_strip: e.target.value })} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
          </div>
        </div>
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-electric px-5 py-2.5 font-bold uppercase text-white">
          <Save className="h-4 w-4" /> Guardar Textos
        </button>
      </form>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 text-xs">
        <h2 className="font-display text-lg uppercase text-white">Dados de Demonstração</h2>
        <p className="mt-1 text-zinc-400">
          Pode remover encomendas e clientes fictícios marcados com a etiqueta DEMO quando estiver pronto para iniciar vendas reais.
        </p>
        <button onClick={purgeDemo} className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-red-800 px-4 py-2 font-bold uppercase text-red-300 hover:bg-red-950/40">
          <Trash2 className="h-3.5 w-3.5" /> Limpar Encomendas/Clientes Demo
        </button>
      </div>
    </div>
  );
}
