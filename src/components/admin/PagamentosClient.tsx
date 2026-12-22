"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { formatDatePT, formatKz } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

interface PaymentRow {
  id: string;
  order_id: string;
  amount: number;
  method: string;
  status: string;
  reference_number: string;
  notes: string;
  created_at: string;
  order?: {
    order_number: string;
    status: string;
    customer?: { full_name: string; phone: string };
  };
}

export function PagamentosClient() {
  const { notify } = useStore();
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [refs, setRefs] = useState<Record<string, string>>({});

  const loadData = useCallback(async () => {
    const res = await fetch("/api/admin/payments");
    if (res.ok) {
      const d = await res.json();
      setPayments(d.payments || []);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function updatePayment(p: PaymentRow, status: "confirmed" | "rejected") {
    const res = await fetch("/api/admin/payments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: p.id,
        status,
        reference_number: refs[p.id] ?? p.reference_number,
      }),
    });
    if (res.ok) {
      notify(
        status === "confirmed"
          ? "Pagamento validado! A encomenda foi marcada como Paga."
          : "Pagamento rejeitado."
      );
      loadData();
    } else {
      notify("Erro ao actualizar pagamento.", "error");
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-zinc-800 pb-5">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-electric">Tesouraria</span>
        <h1 className="font-display text-3xl font-bold uppercase text-white">Pagamentos & Comprovativos</h1>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-800 bg-black uppercase tracking-wider text-zinc-400">
              <th className="p-3">Encomenda</th>
              <th className="p-3">Cliente</th>
              <th className="p-3">Método</th>
              <th className="p-3">Valor</th>
              <th className="p-3">Referência Bancária / MCX</th>
              <th className="p-3">Estado</th>
              <th className="p-3 text-right">Validação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="p-3 font-display text-sm font-bold text-white">
                  {p.order?.order_number || "—"}
                  <p className="font-sans text-[10px] font-normal text-zinc-500">{formatDatePT(p.created_at, true)}</p>
                </td>
                <td className="p-3">
                  <p className="font-semibold text-white">{p.order?.customer?.full_name || "—"}</p>
                  <p className="text-[11px] text-zinc-500">{p.order?.customer?.phone}</p>
                </td>
                <td className="p-3 uppercase text-zinc-300">{p.method}</td>
                <td className="p-3 font-bold text-white">{formatKz(p.amount)}</td>
                <td className="p-3">
                  <input
                    value={refs[p.id] ?? p.reference_number ?? ""}
                    onChange={(e) => setRefs({ ...refs, [p.id]: e.target.value })}
                    placeholder="N.º Ref / Comprovativo"
                    className="w-40 rounded border border-zinc-800 bg-black px-2 py-1 text-white"
                  />
                </td>
                <td className="p-3">
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                      p.status === "confirmed"
                        ? "bg-emerald-950 text-emerald-300"
                        : p.status === "rejected"
                          ? "bg-red-950 text-red-300"
                          : "bg-amber-950 text-amber-300"
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                <td className="p-3 text-right">
                  {p.status !== "confirmed" && (
                    <div className="inline-flex gap-1.5">
                      <button
                        onClick={() => updatePayment(p, "confirmed")}
                        className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2.5 py-1 font-bold text-white hover:bg-emerald-600"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Confirmar
                      </button>
                      <button
                        onClick={() => updatePayment(p, "rejected")}
                        className="inline-flex items-center gap-1 rounded border border-red-800 px-2.5 py-1 font-bold text-red-300 hover:bg-red-950"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Rejeitar
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
