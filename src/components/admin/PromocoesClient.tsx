"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { formatKz } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

interface CouponRow {
  id: string;
  code: string;
  name: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_amount: number;
  usage_limit: number | null;
  usage_count: number;
  is_active: boolean;
}

interface PromoRow {
  id: string;
  name: string;
  description: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  is_active: boolean;
  banner_text: string;
}

export function PromocoesClient() {
  const { notify } = useStore();
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [promotions, setPromotions] = useState<PromoRow[]>([]);

  const [code, setCode] = useState("");
  const [cName, setCName] = useState("");
  const [cType, setCType] = useState<"percentage" | "fixed">("percentage");
  const [cVal, setCVal] = useState("10");
  const [cMin, setCMin] = useState("50000");
  const [cLimit, setCLimit] = useState("100");

  const [pName, setPName] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pVal, setPVal] = useState("10");

  const loadAll = useCallback(async () => {
    const res = await fetch("/api/admin/promotions");
    if (res.ok) {
      const d = await res.json();
      setCoupons(d.coupons || []);
      setPromotions(d.promotions || []);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function createCoupon(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "coupon",
        code,
        name: cName,
        discount_type: cType,
        discount_value: Number(cVal),
        min_order_amount: Number(cMin),
        usage_limit: cLimit ? Number(cLimit) : null,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      notify(`Cupão ${d.item.code} criado!`);
      setCode("");
      setCName("");
      loadAll();
    } else notify(d.error || "Erro ao criar cupão.", "error");
  }

  async function createPromo(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "promotion",
        name: pName,
        description: pDesc,
        discount_type: "percentage",
        discount_value: Number(pVal),
      }),
    });
    if (res.ok) {
      notify("Campanha criada!");
      setPName("");
      setPDesc("");
      loadAll();
    } else notify("Erro ao criar campanha.", "error");
  }

  async function toggleActive(kind: "coupon" | "promotion", id: string, current: boolean) {
    await fetch("/api/admin/promotions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, is_active: !current }),
    });
    loadAll();
  }

  async function removeItem(kind: "coupon" | "promotion", id: string) {
    if (!confirm("Confirma eliminar este registo?")) return;
    await fetch(`/api/admin/promotions?kind=${kind}&id=${id}`, { method: "DELETE" });
    loadAll();
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-zinc-800 pb-5">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-electric">Marketing & Conversão</span>
        <h1 className="font-display text-3xl font-bold uppercase text-white">Promoções & Cupões</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Coupons */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-5">
          <h2 className="font-display text-xl uppercase text-white">Cupões de Desconto</h2>
          <form onSubmit={createCoupon} className="grid gap-3 sm:grid-cols-2 border-b border-zinc-800 pb-5 text-xs">
            <input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="Código (ex: CABINDA15)" className="rounded-lg border border-zinc-800 bg-black px-3 py-2 uppercase text-white" />
            <input required value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Nome da oferta" className="rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <select value={cType} onChange={(e) => setCType(e.target.value as typeof cType)} className="rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white">
              <option value="percentage">Percentagem (%)</option>
              <option value="fixed">Valor Fixo (Kz)</option>
            </select>
            <input type="number" required min="1" value={cVal} onChange={(e) => setCVal(e.target.value)} placeholder="Valor" className="rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <input type="number" min="0" value={cMin} onChange={(e) => setCMin(e.target.value)} placeholder="Compra mínima (Kz)" className="rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <input type="number" min="1" value={cLimit} onChange={(e) => setCLimit(e.target.value)} placeholder="Limite de usos" className="rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <button type="submit" className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-electric py-2.5 font-bold uppercase text-white">
              <Plus className="h-4 w-4" /> Criar Cupão
            </button>
          </form>

          <div className="space-y-2.5 text-xs">
            {coupons.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-xl border border-zinc-800 bg-black p-3.5">
                <div>
                  <p className="font-display text-base font-bold text-white">{c.code} <span className="font-sans text-xs font-normal text-zinc-400">— {c.name}</span></p>
                  <p className="text-zinc-400">
                    {c.discount_type === "percentage" ? `${c.discount_value}%` : formatKz(c.discount_value)} • Mín: {formatKz(c.min_order_amount)} • Usos: {c.usage_count}/{c.usage_limit ?? "∞"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleActive("coupon", c.id, c.is_active)}
                    className={`rounded px-2.5 py-1 font-bold uppercase ${c.is_active ? "bg-emerald-950 text-emerald-300" : "bg-zinc-800 text-zinc-400"}`}
                  >
                    {c.is_active ? "Activo" : "Inactivo"}
                  </button>
                  <button onClick={() => removeItem("coupon", c.id)} className="text-zinc-500 hover:text-red-400">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Campaigns */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-5">
          <h2 className="font-display text-xl uppercase text-white">Campanhas Promocionais</h2>
          <form onSubmit={createPromo} className="space-y-3 border-b border-zinc-800 pb-5 text-xs">
            <input required value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Nome da campanha *" className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <input value={pDesc} onChange={(e) => setPDesc(e.target.value)} placeholder="Descrição" className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <input type="number" required min="1" max="90" value={pVal} onChange={(e) => setPVal(e.target.value)} placeholder="Desconto (%)" className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <button type="submit" className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-electric py-2.5 font-bold uppercase text-white">
              <Plus className="h-4 w-4" /> Criar Campanha
            </button>
          </form>

          <div className="space-y-2.5 text-xs">
            {promotions.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl border border-zinc-800 bg-black p-3.5">
                <div>
                  <p className="font-semibold text-white">{p.name} ({p.discount_value}%)</p>
                  <p className="text-zinc-500">{p.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleActive("promotion", p.id, p.is_active)}
                    className={`rounded px-2.5 py-1 font-bold uppercase ${p.is_active ? "bg-emerald-950 text-emerald-300" : "bg-zinc-800 text-zinc-400"}`}
                  >
                    {p.is_active ? "Activa" : "Inactiva"}
                  </button>
                  <button onClick={() => removeItem("promotion", p.id)} className="text-zinc-500 hover:text-red-400">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
