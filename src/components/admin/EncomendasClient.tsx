"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Eye, Printer, Search, X } from "lucide-react";
import { formatDatePT, formatKz, ORDER_STATUS_META } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";
import { useStore } from "@/components/providers/StoreProvider";

interface AdminOrder {
  id: string;
  order_number: string;
  status: OrderStatus;
  payment_status: string;
  payment_method: string;
  delivery_method: string;
  shipping_address: Record<string, string>;
  subtotal: number;
  discount_amount: number;
  shipping_cost: number;
  total: number;
  coupon_code: string | null;
  customer_notes: string;
  internal_notes: string;
  stock_restored: boolean;
  is_demo: boolean;
  created_at: string;
  customer?: { full_name: string; email: string; phone: string; whatsapp: string };
  items: Array<{
    id: string;
    product_name: string;
    product_sku: string;
    unit_price: number;
    quantity: number;
    line_total: number;
  }>;
  history: Array<{
    id: string;
    previous_status: string | null;
    new_status: OrderStatus;
    notes: string;
    created_at: string;
  }>;
}

export function EncomendasClient() {
  const { notify } = useStore();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<AdminOrder | null>(null);
  const [nextStatus, setNextStatus] = useState<OrderStatus>("confirmed");
  const [statusNote, setStatusNote] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const loadOrders = useCallback(async () => {
    const res = await fetch(`/api/admin/orders?status=${statusFilter}&q=${encodeURIComponent(q)}`);
    if (res.ok) {
      const d = await res.json();
      setOrders(d.orders || []);
      setSelected((prev) => {
        if (!prev) return null;
        return (d.orders || []).find((o: AdminOrder) => o.id === prev.id) || prev;
      });
    }
  }, [statusFilter, q]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  function openOrder(o: AdminOrder) {
    setSelected(o);
    setNextStatus(o.status);
    setStatusNote("");
    setInternalNotes(o.internal_notes || "");
  }

  async function handleUpdateOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/orders/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          notes: statusNote,
          internal_notes: internalNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) notify(data.error || "Erro ao actualizar encomenda.", "error");
      else {
        notify(
          data.result?.stock_restored
            ? "Encomenda actualizada e stock reposto automaticamente!"
            : "Encomenda actualizada com sucesso!"
        );
        setStatusNote("");
        await loadOrders();
      }
    } finally {
      setSaving(false);
    }
  }

  function exportOrdersCsv() {
    const header = ["Numero", "Data", "Cliente", "Telefone", "Estado", "Pagamento", "Total_Kz", "Demo"];
    const rows = orders.map((o) => [
      o.order_number,
      o.created_at,
      `"${(o.customer?.full_name || "").replace(/"/g, '""')}"`,
      o.customer?.phone || "",
      o.status,
      o.payment_method,
      o.total,
      o.is_demo ? "Sim" : "Não",
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "encomendas-hf-eletrico.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5 no-print">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-electric">Processamento de Vendas</span>
          <h1 className="font-display text-3xl font-bold uppercase text-white">Encomendas ({orders.length})</h1>
        </div>
        <button onClick={exportOrdersCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-4 py-2 text-xs font-semibold uppercase text-white hover:border-electric">
          <Download className="h-4 w-4" /> Exportar CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-3 no-print">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Número HF-2026-..." className="rounded-lg border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-xs text-white" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white">
          <option value="all">Todos os estados</option>
          {Object.entries(ORDER_STATUS_META).map(([k, m]) => (
            <option key={k} value={k}>{m.label}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 no-print">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-800 bg-black uppercase tracking-wider text-zinc-400">
              <th className="p-3">Número</th>
              <th className="p-3">Cliente</th>
              <th className="p-3">Entrega / Pagamento</th>
              <th className="p-3">Total</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Data</th>
              <th className="p-3 text-right">Detalhes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-zinc-900/40">
                <td className="p-3 font-display text-sm font-bold text-white">
                  {o.order_number}
                  {o.is_demo && <span className="ml-1.5 rounded bg-amber-900/50 px-1.5 py-0.5 text-[9px] text-amber-300">DEMO</span>}
                </td>
                <td className="p-3">
                  <p className="font-semibold text-white">{o.customer?.full_name}</p>
                  <p className="text-[11px] text-zinc-500">{o.customer?.phone}</p>
                </td>
                <td className="p-3 text-zinc-400">
                  <p>{o.delivery_method === "store_pickup" ? "Levantamento na Loja" : "Domicílio"}</p>
                  <p className="text-[11px]">{o.payment_method}</p>
                </td>
                <td className="p-3 font-bold text-white">{formatKz(o.total)}</td>
                <td className="p-3">
                  <span className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${ORDER_STATUS_META[o.status]?.colorClass || ""}`}>
                    {ORDER_STATUS_META[o.status]?.label || o.status}
                  </span>
                </td>
                <td className="p-3 text-zinc-400">{formatDatePT(o.created_at, true)}</td>
                <td className="p-3 text-right">
                  <button onClick={() => openOrder(o)} className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-3 py-1.5 font-semibold text-white hover:border-electric">
                    <Eye className="h-3.5 w-3.5" /> Gerir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Detail Modal / Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/80">
          <div className="h-full w-full max-w-2xl overflow-y-auto border-l border-zinc-800 bg-obsidian p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">{selected.order_number}</h2>
                <p className="text-xs text-zinc-400">{formatDatePT(selected.created_at, true)}</p>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button onClick={() => window.print()} className="inline-flex items-center gap-1 rounded border border-zinc-700 px-3 py-1.5 text-xs">
                  <Printer className="h-3.5 w-3.5" /> Comprovativo
                </button>
                <button onClick={() => setSelected(null)} className="text-zinc-400 hover:text-white"><X className="h-5 w-5" /></button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 text-xs">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-1">
                <p className="font-bold uppercase text-zinc-400">Cliente</p>
                <p className="text-sm font-semibold text-white">{selected.customer?.full_name}</p>
                <p>Tel: {selected.customer?.phone}</p>
                <p>WhatsApp: {selected.customer?.whatsapp}</p>
                <p>E-mail: {selected.customer?.email || "—"}</p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-1">
                <p className="font-bold uppercase text-zinc-400">Entrega & Pagamento</p>
                <p className="text-white">{selected.delivery_method === "store_pickup" ? "Levantamento em Loja" : "Entrega ao Domicílio"}</p>
                {selected.delivery_method === "home_delivery" && (
                  <p className="text-zinc-400">
                    {selected.shipping_address?.province}, {selected.shipping_address?.municipality}, {selected.shipping_address?.neighborhood} — {selected.shipping_address?.street_address}
                  </p>
                )}
                <p>Método: <strong className="text-white">{selected.payment_method}</strong></p>
                {selected.customer_notes && <p className="text-amber-300">Obs. cliente: {selected.customer_notes}</p>}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <p className="mb-3 text-xs font-bold uppercase text-zinc-400">Artigos (Snapshot no acto da compra)</p>
              <div className="divide-y divide-zinc-900 text-xs">
                {selected.items.map((it) => (
                  <div key={it.id} className="flex justify-between py-2">
                    <div>
                      <p className="font-semibold text-white">{it.product_name}</p>
                      <p className="text-zinc-500">{it.product_sku} • {it.quantity}x {formatKz(it.unit_price)}</p>
                    </div>
                    <span className="font-bold text-white">{formatKz(it.line_total)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 border-t border-zinc-800 pt-3 text-right text-sm space-y-1">
                <p className="text-zinc-400">Subtotal: {formatKz(selected.subtotal)}</p>
                {selected.discount_amount > 0 && <p className="text-emerald-400">Desconto: -{formatKz(selected.discount_amount)}</p>}
                <p className="text-zinc-400">Entrega: {formatKz(selected.shipping_cost)}</p>
                <p className="font-display text-xl font-bold text-white">Total: {formatKz(selected.total)}</p>
              </div>
            </div>

            <form onSubmit={handleUpdateOrder} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-3 text-xs no-print">
              <p className="font-bold uppercase text-white">Actualizar Estado & Notas</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-zinc-400">Estado da Encomenda</label>
                  <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value as OrderStatus)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white">
                    {Object.entries(ORDER_STATUS_META).map(([k, m]) => (
                      <option key={k} value={k}>{m.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-zinc-400">Nota da alteração (histórico)</label>
                  <input value={statusNote} onChange={(e) => setStatusNote(e.target.value)} placeholder="Ex: Confirmado com cliente..." className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
                </div>
              </div>
              {(nextStatus === "cancelled" || nextStatus === "returned") && !selected.stock_restored && (
                <p className="rounded border border-amber-700 bg-amber-950/50 p-2 text-amber-200">
                  Ao confirmar este estado, as quantidades reservadas serão automaticamente repostas no stock sem duplicação.
                </p>
              )}
              <div>
                <label className="mb-1 block text-zinc-400">Observações Internas (Privadas)</label>
                <textarea rows={2} value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
              </div>
              <button type="submit" disabled={saving} className="rounded-lg bg-electric px-5 py-2.5 font-bold uppercase text-white hover:bg-electric-bright">
                {saving ? "A guardar..." : "Guardar Alteração"}
              </button>
            </form>

            <div className="rounded-xl border border-zinc-800 bg-black p-4 text-xs">
              <p className="mb-2 font-bold uppercase text-zinc-400">Histórico de Alterações</p>
              <div className="space-y-2">
                {selected.history.map((h) => (
                  <div key={h.id} className="flex justify-between text-zinc-300 border-b border-zinc-900 pb-1.5">
                    <span>
                      <strong>{ORDER_STATUS_META[h.new_status]?.label || h.new_status}</strong> — {h.notes}
                    </span>
                    <span className="text-zinc-500">{formatDatePT(h.created_at, true)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
