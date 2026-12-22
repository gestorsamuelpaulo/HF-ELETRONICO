"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, PackageSearch, Printer } from "lucide-react";
import { formatDatePT, formatKz, ORDER_STATUS_META } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

interface TrackedOrder {
  id: string;
  order_number: string;
  status: OrderStatus;
  payment_status: string;
  payment_method: string;
  delivery_method: string;
  subtotal: number;
  discount_amount: number;
  shipping_cost: number;
  total: number;
  created_at: string;
  customer?: { full_name: string; phone: string; email: string };
  items: Array<{
    id: string;
    product_name: string;
    product_sku: string;
    product_image_url: string | null;
    unit_price: number;
    quantity: number;
    line_total: number;
  }>;
  history: Array<{
    id: string;
    new_status: OrderStatus;
    notes: string;
    created_at: string;
  }>;
}

function TrackContent() {
  const sp = useSearchParams();
  const [numero, setNumero] = useState(sp.get("numero") || "");
  const [contacto, setContacto] = useState(sp.get("contacto") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function searchOrder(numVal: string, contactVal: string) {
    if (!numVal.trim()) return;
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams({ numero: numVal.trim() });
      if (contactVal.trim()) qs.set("contacto", contactVal.trim());
      const res = await fetch(`/api/orders/track?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Não foi possível localizar a encomenda.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Erro de comunicação.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const n = sp.get("numero");
    const c = sp.get("contacto") || "";
    if (n) {
      searchOrder(n, c);
    }
  }, [sp]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-8">
      <div className="no-print">
        <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#0066FF]">
          Portal do Cliente
        </span>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          Acompanhar Encomenda
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Consulte o estado em tempo real da sua compra utilizando o número da encomenda e o telefone ou e-mail utilizado.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            searchOrder(numero, contacto);
          }}
          className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-12"
        >
          <input
            required
            value={numero}
            onChange={(e) => setNumero(e.target.value)}
            placeholder="N.º da Encomenda (ex: HF-2026-01009)"
            className="sm:col-span-5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm uppercase text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none"
          />
          <input
            value={contacto}
            onChange={(e) => setContacto(e.target.value)}
            placeholder="Telefone ou e-mail (para validação)"
            className="sm:col-span-4 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-3 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0066FF] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0052CC] disabled:opacity-50"
          >
            <PackageSearch className="h-4 w-4" />
            {loading ? "A consultar..." : "Consultar"}
          </button>
        </form>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
      </div>

      {order && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">Encomenda</p>
              <h2 className="text-2xl font-extrabold text-slate-950">{order.order_number}</h2>
              <p className="text-xs text-slate-500">Registada em {formatDatePT(order.created_at, true)}</p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`rounded-full border px-3.5 py-1 text-xs font-bold uppercase ${
                  ORDER_STATUS_META[order.status]?.colorClass || "border-slate-300 bg-slate-700 text-white"
                }`}
              >
                {ORDER_STATUS_META[order.status]?.label || order.status}
              </span>
              <button
                onClick={() => window.print()}
                className="no-print inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-400"
              >
                <Printer className="h-3.5 w-3.5" /> Imprimir
              </button>
            </div>
          </div>

          {/* Timeline */}
          <div>
            <h3 className="mb-3 text-base font-bold text-slate-900">Histórico de Estados</h3>
            <div className="space-y-3">
              {order.history.map((h) => (
                <div key={h.id} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3">
                  {h.new_status === "completed" || h.new_status === "paid" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                  ) : (
                    <Clock className="h-4 w-4 text-[#0066FF] mt-0.5 shrink-0" />
                  )}
                  <div className="flex-1 text-xs">
                    <div className="flex flex-wrap justify-between gap-2">
                      <strong className="text-slate-900 uppercase">
                        {ORDER_STATUS_META[h.new_status]?.label || h.new_status}
                      </strong>
                      <span className="text-slate-400">{formatDatePT(h.created_at, true)}</span>
                    </div>
                    {h.notes && <p className="mt-1 text-slate-600">{h.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Items Snapshot */}
          <div>
            <h3 className="mb-3 text-base font-bold text-slate-900">Artigos</h3>
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-[#F8FAFC]">
              {order.items.map((it) => (
                <div key={it.id} className="flex items-center justify-between gap-4 p-3.5 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{it.product_name}</p>
                    <p className="text-xs text-slate-500">
                      SKU: {it.product_sku} • {it.quantity}x {formatKz(it.unit_price)}
                    </p>
                  </div>
                  <span className="font-bold text-slate-900">{formatKz(it.line_total)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-end gap-1 border-t border-slate-200 pt-4 text-sm">
            <p className="text-slate-500">Subtotal: <span className="font-semibold text-slate-900">{formatKz(order.subtotal)}</span></p>
            {order.discount_amount > 0 && (
              <p className="text-emerald-700">Desconto: -{formatKz(order.discount_amount)}</p>
            )}
            <p className="text-slate-500">Entrega: <span className="font-semibold text-slate-900">{formatKz(order.shipping_cost)}</span></p>
            <p className="text-2xl font-extrabold text-slate-950 mt-1">Total: {formatKz(order.total)}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AcompanharPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <div className="border-b border-slate-200 bg-white px-4 py-4 no-print">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="text-lg font-extrabold tracking-tight text-slate-950">
            ← HF ELETRÓNICO
          </Link>
          <Link href="/loja" className="text-xs font-semibold text-[#0066FF] hover:underline">
            Ir para a Loja
          </Link>
        </div>
      </div>
      <Suspense fallback={<div className="p-12 text-center text-slate-500">A carregar...</div>}>
        <TrackContent />
      </Suspense>
    </div>
  );
}
