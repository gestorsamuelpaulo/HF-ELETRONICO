"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, FileSpreadsheet, FileText, Plus, Trash2 } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { formatDatePT, formatKz } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

interface ReportData {
  can_financial: boolean;
  summary: {
    orders_total: number;
    valid_orders: number;
    cancelled_orders: number;
    gross_revenue: number;
    total_discounts: number;
    cancelled_amount: number;
    operational_revenue: number;
    average_order_value: number;
    recurring_customers: number;
    total_cogs?: number;
    gross_profit?: number;
    total_expenses?: number;
    net_profit?: number;
    inventory_value_at_cost?: number;
  };
  products_ranking: Array<{ name: string; qty: number; revenue: number; cost: number }>;
  categories_breakdown: Array<{ category: string; qty: number; revenue: number }>;
  inventory_summary: { total_units: number; out_of_stock: number; low_stock: number };
  expenses: Array<{ id: string; title: string; category: string; amount: number; expense_date: string; notes: string }>;
}

export function RelatoriosClient() {
  const { notify } = useStore();
  const [data, setData] = useState<ReportData | null>(null);
  const [includeDemo, setIncludeDemo] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  // Expense form
  const [expTitle, setExpTitle] = useState("");
  const [expCategory, setExpCategory] = useState("Logística & Entregas");
  const [expAmount, setExpAmount] = useState("");
  const [expDate, setExpDate] = useState(new Date().toISOString().slice(0, 10));

  const loadReports = useCallback(async () => {
    const params = new URLSearchParams();
    params.set("include_demo", String(includeDemo));
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const res = await fetch(`/api/admin/reports?${params.toString()}`);
    if (res.ok) setData(await res.json());
  }, [includeDemo, from, to]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  async function addExpense(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: expTitle,
        category: expCategory,
        amount: Number(expAmount),
        expense_date: expDate,
      }),
    });
    if (res.ok) {
      notify("Despesa operacional registada!");
      setExpTitle("");
      setExpAmount("");
      loadReports();
    } else notify("Sem permissão ou erro ao registar despesa.", "error");
  }

  async function deleteExpense(id: string) {
    if (!confirm("Eliminar despesa?")) return;
    await fetch(`/api/admin/reports?id=${id}`, { method: "DELETE" });
    loadReports();
  }

  function exportPdf() {
    if (!data) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("HF ELETRÓNICO — Relatório Executivo de Vendas e Lucro", 14, 18);
    doc.setFontSize(10);
    doc.text(`Gerado em ${new Date().toLocaleString("pt-AO")} • Moeda: Kz (AOA)`, 14, 25);

    const kpis = [
      ["Encomendas Válidas", String(data.summary.valid_orders)],
      ["Receita Operacional", formatKz(data.summary.operational_revenue)],
      ["Ticket Médio", formatKz(data.summary.average_order_value)],
      ["Descontos Concedidos", formatKz(data.summary.total_discounts)],
      ...(data.can_financial
        ? [
            ["Custo Mercadoria (CMV)", formatKz(data.summary.total_cogs || 0)],
            ["Lucro Bruto", formatKz(data.summary.gross_profit || 0)],
            ["Despesas Operacionais", formatKz(data.summary.total_expenses || 0)],
            ["Lucro Líquido", formatKz(data.summary.net_profit || 0)],
          ]
        : []),
    ];

    autoTable(doc, {
      startY: 32,
      head: [["Indicador", "Valor"]],
      body: kpis,
    });

    const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 90;
    autoTable(doc, {
      startY: finalY + 10,
      head: [["Produto", "Qtd", "Receita"]],
      body: data.products_ranking.map((p) => [p.name, String(p.qty), formatKz(p.revenue)]),
    });

    doc.save(`relatorio-hf-eletrico-${new Date().toISOString().slice(0, 10)}.pdf`);
  }

  function exportExcel() {
    if (!data) return;
    const wb = XLSX.utils.book_new();
    const summaryRows = [
      { Indicador: "Encomendas Válidas", Valor: data.summary.valid_orders },
      { Indicador: "Receita Bruta", Valor: data.summary.gross_revenue },
      { Indicador: "Descontos", Valor: data.summary.total_discounts },
      { Indicador: "Receita Operacional", Valor: data.summary.operational_revenue },
      ...(data.can_financial
        ? [
            { Indicador: "CMV (Custo Produtos)", Valor: data.summary.total_cogs || 0 },
            { Indicador: "Lucro Bruto", Valor: data.summary.gross_profit || 0 },
            { Indicador: "Despesas Operacionais", Valor: data.summary.total_expenses || 0 },
            { Indicador: "Lucro Líquido", Valor: data.summary.net_profit || 0 },
          ]
        : []),
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), "Resumo");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data.products_ranking), "Produtos");
    if (data.can_financial) {
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data.expenses), "Despesas");
    }
    XLSX.writeFile(wb, `relatorio-hf-eletrico-${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  function exportCsv() {
    if (!data) return;
    const rows = [
      ["Produto", "Quantidade", "Receita_Kz"],
      ...data.products_ranking.map((p) => [`"${p.name.replace(/"/g, '""')}"`, String(p.qty), String(p.revenue)]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "relatorio-vendas-hf-eletrico.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!data) return <div className="py-12 text-center text-sm text-zinc-500">A calcular relatórios...</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-electric">Business Intelligence</span>
          <h1 className="font-display text-3xl font-bold uppercase text-white">Relatórios & Lucro</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportPdf} className="inline-flex items-center gap-1.5 rounded-lg bg-electric px-3.5 py-2 text-xs font-bold uppercase text-white">
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
          <button onClick={exportExcel} className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3.5 py-2 text-xs font-semibold uppercase text-white">
            <FileSpreadsheet className="h-3.5 w-3.5" /> Excel (.xlsx)
          </button>
          <button onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3.5 py-2 text-xs font-semibold uppercase text-white">
            <Download className="h-3.5 w-3.5" /> CSV
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs">
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-white" />
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-white" />
        <label className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-zinc-300">
          <input type="checkbox" checked={includeDemo} onChange={(e) => setIncludeDemo(e.target.checked)} /> Incluir registos demo
        </label>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <p className="text-[11px] uppercase text-zinc-500">Receita Operacional</p>
          <p className="mt-1 font-display text-2xl font-bold text-white">{formatKz(data.summary.operational_revenue)}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <p className="text-[11px] uppercase text-zinc-500">Encomendas Válidas / Canceladas</p>
          <p className="mt-1 font-display text-2xl font-bold text-white">{data.summary.valid_orders} / {data.summary.cancelled_orders}</p>
        </div>
        {data.can_financial && (
          <>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <p className="text-[11px] uppercase text-zinc-500">Lucro Bruto (Receita - CMV)</p>
              <p className="mt-1 font-display text-2xl font-bold text-emerald-400">{formatKz(data.summary.gross_profit || 0)}</p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <p className="text-[11px] uppercase text-zinc-500">Lucro Líquido (após Despesas)</p>
              <p className="mt-1 font-display text-2xl font-bold text-electric">{formatKz(data.summary.net_profit || 0)}</p>
            </div>
          </>
        )}
      </div>

      {/* Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
          <h2 className="mb-3 font-display text-lg uppercase text-white">Produtos Mais Vendidos</h2>
          <div className="space-y-2 text-xs">
            {data.products_ranking.map((p) => (
              <div key={p.name} className="flex items-center justify-between rounded border border-zinc-800 bg-black p-3">
                <span className="font-semibold text-white">{p.name} ({p.qty} un.)</span>
                <span className="font-bold text-electric">{formatKz(p.revenue)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
          <h2 className="mb-3 font-display text-lg uppercase text-white">Vendas por Categoria</h2>
          <div className="space-y-2 text-xs">
            {data.categories_breakdown.map((c) => (
              <div key={c.category} className="flex items-center justify-between rounded border border-zinc-800 bg-black p-3">
                <span className="font-semibold text-white">{c.category} ({c.qty} un.)</span>
                <span className="font-bold text-white">{formatKz(c.revenue)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Operational Expenses */}
      {data.can_financial && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-5">
          <h2 className="font-display text-xl uppercase text-white">Despesas Operacionais (Calculadas no Lucro Líquido)</h2>
          <form onSubmit={addExpense} className="grid gap-3 sm:grid-cols-4 text-xs">
            <input required value={expTitle} onChange={(e) => setExpTitle(e.target.value)} placeholder="Descrição da despesa *" className="rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <input value={expCategory} onChange={(e) => setExpCategory(e.target.value)} placeholder="Categoria" className="rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <input type="number" required min="1" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} placeholder="Valor (Kz) *" className="rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <div className="flex gap-2">
              <input type="date" value={expDate} onChange={(e) => setExpDate(e.target.value)} className="flex-1 rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
              <button type="submit" className="inline-flex items-center gap-1 rounded-lg bg-electric px-4 py-2 font-bold uppercase text-white">
                <Plus className="h-4 w-4" /> Registar
              </button>
            </div>
          </form>

          <div className="space-y-2 text-xs">
            {data.expenses.map((ex) => (
              <div key={ex.id} className="flex items-center justify-between rounded-xl border border-zinc-800 bg-black p-3">
                <div>
                  <p className="font-semibold text-white">{ex.title} <span className="text-zinc-500">({ex.category})</span></p>
                  <p className="text-[11px] text-zinc-500">{formatDatePT(ex.expense_date)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-red-400">-{formatKz(ex.amount)}</span>
                  <button onClick={() => deleteExpense(ex.id)} className="text-zinc-500 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
