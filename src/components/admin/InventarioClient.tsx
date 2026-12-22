"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle, ArrowDownUp, Download, X } from "lucide-react";
import { formatDatePT, formatKz } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

interface InvProd {
  id: string;
  name: string;
  sku: string;
  stock_quantity: number;
  min_stock: number;
  availability_status: string;
  category_name: string;
  brand_name: string;
  cost_price: number;
}

interface StockMov {
  id: string;
  movement_type: string;
  quantity: number;
  previous_stock: number;
  new_stock: number;
  notes: string;
  created_at: string;
  product?: { name: string; sku: string };
  actor?: { full_name: string; email: string };
}

export function InventarioClient() {
  const { notify } = useStore();
  const [products, setProducts] = useState<InvProd[]>([]);
  const [movements, setMovements] = useState<StockMov[]>([]);
  const [selectedProd, setSelectedProd] = useState<InvProd | null>(null);
  const [movType, setMovType] = useState<"entry" | "exit" | "adjustment">("entry");
  const [qty, setQty] = useState("1");
  const [minStock, setMinStock] = useState("5");
  const [notes, setNotes] = useState("");

  const loadData = useCallback(async () => {
    const res = await fetch("/api/admin/inventory");
    if (res.ok) {
      const d = await res.json();
      setProducts(d.products || []);
      setMovements(d.movements || []);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function openMove(p: InvProd) {
    setSelectedProd(p);
    setMovType("entry");
    setQty("5");
    setMinStock(String(p.min_stock));
    setNotes("");
  }

  async function submitMovement(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProd) return;
    const res = await fetch("/api/admin/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_id: selectedProd.id,
        movement_type: movType,
        quantity: parseInt(qty, 10),
        min_stock: parseInt(minStock, 10),
        notes,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      notify("Movimento de stock registado com sucesso!");
      setSelectedProd(null);
      loadData();
    } else {
      notify(data.error || "Erro ao actualizar inventário.", "error");
    }
  }

  function exportInventoryCsv() {
    const header = ["SKU", "Produto", "Categoria", "Marca", "Stock_Actual", "Stock_Minimo", "Estado", "Custo_Unit_Kz"];
    const rows = products.map((p) => [
      p.sku,
      `"${p.name.replace(/"/g, '""')}"`,
      p.category_name,
      p.brand_name,
      p.stock_quantity,
      p.min_stock,
      p.availability_status,
      p.cost_price,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "inventario-hf-eletrico.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const lowCount = products.filter((p) => p.stock_quantity > 0 && p.stock_quantity <= p.min_stock).length;
  const outCount = products.filter((p) => p.stock_quantity === 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-electric">
            Controlo de Armazém
          </span>
          <h1 className="font-display text-3xl font-bold uppercase text-white">
            Inventário & Movimentos
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            {outCount} esgotado(s) • {lowCount} abaixo do stock mínimo
          </p>
        </div>

        <button
          onClick={exportInventoryCsv}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-4 py-2 text-xs font-semibold uppercase text-white hover:border-electric"
        >
          <Download className="h-4 w-4" /> Exportar Inventário CSV
        </button>
      </div>

      {/* Inventory Table */}
      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-800 bg-black uppercase tracking-wider text-zinc-400">
              <th className="p-3">SKU</th>
              <th className="p-3">Produto</th>
              <th className="p-3">Stock Actual</th>
              <th className="p-3">Stock Mín.</th>
              <th className="p-3">Valor ao Custo</th>
              <th className="p-3 text-right">Movimento</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-zinc-900/40">
                <td className="p-3 font-mono text-zinc-400">{p.sku}</td>
                <td className="p-3">
                  <p className="font-semibold text-white">{p.name}</p>
                  <p className="text-[11px] text-zinc-500">{p.category_name} • {p.brand_name}</p>
                </td>
                <td className="p-3">
                  <span
                    className={`inline-flex items-center gap-1 font-bold ${
                      p.stock_quantity === 0
                        ? "text-red-400"
                        : p.stock_quantity <= p.min_stock
                          ? "text-amber-400"
                          : "text-emerald-400"
                    }`}
                  >
                    {p.stock_quantity <= p.min_stock && <AlertTriangle className="h-3.5 w-3.5" />}
                    {p.stock_quantity} un.
                  </span>
                </td>
                <td className="p-3 text-zinc-400">{p.min_stock} un.</td>
                <td className="p-3 text-zinc-200">{formatKz(p.stock_quantity * p.cost_price)}</td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => openMove(p)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-3 py-1.5 font-semibold text-white hover:border-electric hover:text-electric"
                  >
                    <ArrowDownUp className="h-3.5 w-3.5" /> Entrada / Ajuste
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Movement History */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
        <h2 className="font-display text-xl uppercase text-white mb-4">
          Histórico de Movimentos ({movements.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 uppercase">
                <th className="py-2">Data</th>
                <th className="py-2">Produto</th>
                <th className="py-2">Tipo</th>
                <th className="py-2">Variação</th>
                <th className="py-2">Saldo</th>
                <th className="py-2">Notas / Responsável</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {movements.map((m) => (
                <tr key={m.id}>
                  <td className="py-2.5 text-zinc-400">{formatDatePT(m.created_at, true)}</td>
                  <td className="py-2.5 font-medium text-white">{m.product?.name || "—"}</td>
                  <td className="py-2.5 uppercase text-zinc-300">{m.movement_type}</td>
                  <td className={`py-2.5 font-bold ${m.quantity >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                  </td>
                  <td className="py-2.5 text-zinc-300">
                    {m.previous_stock} → <strong className="text-white">{m.new_stock}</strong>
                  </td>
                  <td className="py-2.5 text-zinc-400">
                    {m.notes || "—"} {m.actor?.full_name ? `(${m.actor.full_name})` : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {selectedProd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <form onSubmit={submitMovement} className="w-full max-w-md rounded-2xl border border-zinc-700 bg-obsidian p-6 space-y-4 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-lg uppercase text-white">Movimentar Stock</h3>
              <button type="button" onClick={() => setSelectedProd(null)}><X className="h-5 w-5 text-zinc-400" /></button>
            </div>
            <p className="text-zinc-300 font-semibold">{selectedProd.name} (Actual: {selectedProd.stock_quantity} un.)</p>

            <div>
              <label className="mb-1 block text-zinc-400">Tipo de Movimento</label>
              <select value={movType} onChange={(e) => setMovType(e.target.value as typeof movType)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white">
                <option value="entry">Entrada de Mercadoria (+)</option>
                <option value="exit">Saída / Quebra (-)</option>
                <option value="adjustment">Ajuste de Contagem (Valor Exacto)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-zinc-400">
                  {movType === "adjustment" ? "Novo Stock Exacto" : "Quantidade"}
                </label>
                <input type="number" min={movType === "adjustment" ? "0" : "1"} required value={qty} onChange={(e) => setQty(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
              </div>
              <div>
                <label className="mb-1 block text-zinc-400">Limite Mínimo</label>
                <input type="number" min="0" value={minStock} onChange={(e) => setMinStock(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-zinc-400">Motivo / Referência</label>
              <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex: Compra fornecedor, contagem física..." className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setSelectedProd(null)} className="rounded-lg border border-zinc-700 px-4 py-2">Cancelar</button>
              <button type="submit" className="rounded-lg bg-electric px-5 py-2 font-bold uppercase text-white">Confirmar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
