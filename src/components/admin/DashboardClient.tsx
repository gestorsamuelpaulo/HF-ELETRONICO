"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bell,
  Boxes,
  Check,
  CreditCard,
  MessageSquare,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import { formatDatePT, formatKz, ORDER_STATUS_META } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

interface DashboardData {
  kpis: {
    total_sales: number;
    orders_count: number;
    valid_orders_count: number;
    active_products: number;
    customers_count: number;
    has_demo_data: boolean;
  };
  alerts: {
    low_stock: Array<{ id: string; name: string; sku: string; stock_quantity: number; min_stock: number }>;
    out_of_stock: Array<{ id: string; name: string; sku: string }>;
    pending_orders: number;
    pending_payments: number;
    pending_reviews: number;
    new_messages: number;
  };
  charts: {
    daily_sales: Array<{ date: string; total: number }>;
    orders_by_status: Array<{ status: OrderStatus; count: number }>;
    revenue_by_category: Array<{ category: string; revenue: number }>;
    top_products: Array<{ name: string; qty: number; revenue: number }>;
    coupons: Array<{ code: string; name: string; usage_count: number; is_active: boolean }>;
  };
  notifications: Array<{
    id: string;
    type: string;
    title: string;
    message: string;
    link: string;
    is_read: boolean;
    created_at: string;
  }>;
}

export function DashboardClient() {
  const [period, setPeriod] = useState("30d");
  const [includeDemo, setIncludeDemo] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/dashboard?period=${period}&include_demo=${includeDemo}`);
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, [period, includeDemo]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function markAllRead() {
    await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_notifications_read" }),
    });
    loadData();
  }

  const maxDaily = Math.max(1, ...(data?.charts.daily_sales.map((d) => d.total) || [1]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-electric">
            HF Business Manager
          </span>
          <h1 className="font-display text-3xl font-bold uppercase text-white">
            Dashboard Operacional
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeDemo}
              onChange={(e) => setIncludeDemo(e.target.checked)}
              className="accent-electric"
            />
            <span>Incluir registos demo</span>
          </label>

          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs font-semibold text-white"
          >
            <option value="7d">Últimos 7 dias</option>
            <option value="30d">Últimos 30 dias</option>
            <option value="90d">Últimos 90 dias</option>
            <option value="all">Todo o período</option>
          </select>
        </div>
      </div>

      {data?.kpis.has_demo_data && includeDemo && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-700/60 bg-amber-950/30 px-4 py-2.5 text-xs text-amber-200">
          <span>
            Nota de transparência: Os indicadores incluem encomendas marcadas como <strong>demonstração</strong> (is_demo). Desactive a opção acima para ver apenas vendas reais ou limpe os dados demo em Configurações.
          </span>
          <Link href="/admin/configuracoes" className="font-bold underline hover:text-white">
            Gerir dados demo
          </Link>
        </div>
      )}

      {loading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl border border-zinc-800 bg-zinc-950" />
          ))}
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
              <div className="flex items-center justify-between text-xs uppercase text-zinc-400">
                <span>Receita no Período</span>
                <TrendingUp className="h-4 w-4 text-electric" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-white">
                {formatKz(data.kpis.total_sales)}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                {data.kpis.valid_orders_count} encomenda(s) válidas
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
              <div className="flex items-center justify-between text-xs uppercase text-zinc-400">
                <span>Total Encomendas</span>
                <ShoppingCart className="h-4 w-4 text-electric" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-white">
                {data.kpis.orders_count}
              </p>
              <p className="mt-1 text-[11px] text-amber-400">
                {data.alerts.pending_orders} pendente(s) / aguardar pgto
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
              <div className="flex items-center justify-between text-xs uppercase text-zinc-400">
                <span>Produtos Activos</span>
                <Package className="h-4 w-4 text-electric" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-white">
                {data.kpis.active_products}
              </p>
              <p className="mt-1 text-[11px] text-red-400">
                {data.alerts.out_of_stock.length} esgotado(s) • {data.alerts.low_stock.length} stock baixo
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
              <div className="flex items-center justify-between text-xs uppercase text-zinc-400">
                <span>Clientes Registados</span>
                <Users className="h-4 w-4 text-electric" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-white">
                {data.kpis.customers_count}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                {data.alerts.new_messages} mensagem(ns) novas
              </p>
            </div>
          </div>

          {/* Alerts Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Link href="/admin/inventario" className="rounded-xl border border-zinc-800 bg-black p-4 hover:border-amber-500">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase">
                <AlertTriangle className="h-4 w-4" /> Stock Baixo ({data.alerts.low_stock.length})
              </div>
              <p className="mt-1 text-xs text-zinc-400 line-clamp-1">
                {data.alerts.low_stock[0]?.name || "Todos os artigos acima do mínimo"}
              </p>
            </Link>
            <Link href="/admin/inventario" className="rounded-xl border border-zinc-800 bg-black p-4 hover:border-red-500">
              <div className="flex items-center gap-2 text-red-400 text-xs font-bold uppercase">
                <Boxes className="h-4 w-4" /> Esgotados ({data.alerts.out_of_stock.length})
              </div>
              <p className="mt-1 text-xs text-zinc-400 line-clamp-1">
                {data.alerts.out_of_stock[0]?.name || "Sem produtos esgotados"}
              </p>
            </Link>
            <Link href="/admin/pagamentos" className="rounded-xl border border-zinc-800 bg-black p-4 hover:border-electric">
              <div className="flex items-center gap-2 text-electric-bright text-xs font-bold uppercase">
                <CreditCard className="h-4 w-4" /> Pagamentos Pendentes ({data.alerts.pending_payments})
              </div>
              <p className="mt-1 text-xs text-zinc-400">Validar transferências / MCX</p>
            </Link>
            <Link href="/admin/cms" className="rounded-xl border border-zinc-800 bg-black p-4 hover:border-white">
              <div className="flex items-center gap-2 text-white text-xs font-bold uppercase">
                <MessageSquare className="h-4 w-4 text-electric" /> Avaliações & Contactos ({data.alerts.pending_reviews + data.alerts.new_messages})
              </div>
              <p className="mt-1 text-xs text-zinc-400">Moderar e responder clientes</p>
            </Link>
          </div>

          {/* Charts & Breakdowns */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-xl border border-zinc-800 bg-zinc-950 p-6">
              <h2 className="font-display text-lg uppercase text-white mb-4">
                Vendas Diárias (Kz)
              </h2>
              {data.charts.daily_sales.length === 0 ? (
                <p className="text-sm text-zinc-500 py-10 text-center">Sem vendas no período seleccionado.</p>
              ) : (
                <div className="space-y-2.5">
                  {data.charts.daily_sales.map((d) => (
                    <div key={d.date} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-400">{d.date}</span>
                        <span className="font-semibold text-white">{formatKz(d.total)}</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-zinc-900 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-electric"
                          style={{ width: `${Math.max(4, Math.round((d.total / maxDaily) * 100))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded-xl border border-zinc-800 bg-zinc-950 p-6 space-y-5">
              <div>
                <h2 className="font-display text-lg uppercase text-white mb-3">
                  Encomendas por Estado
                </h2>
                <div className="flex flex-wrap gap-2">
                  {data.charts.orders_by_status.map((s) => (
                    <span
                      key={s.status}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        ORDER_STATUS_META[s.status]?.colorClass || "border-zinc-700"
                      }`}
                    >
                      {ORDER_STATUS_META[s.status]?.label || s.status}: {s.count}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-display text-base uppercase text-white mb-2">
                  Receita por Categoria
                </h3>
                <div className="space-y-2 text-xs">
                  {data.charts.revenue_by_category.map((c) => (
                    <div key={c.category} className="flex justify-between border-b border-zinc-900 pb-1.5">
                      <span className="text-zinc-300">{c.category}</span>
                      <span className="font-semibold text-white">{formatKz(c.revenue)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Top Products & Notifications */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 rounded-xl border border-zinc-800 bg-zinc-950 p-6">
              <h2 className="font-display text-lg uppercase text-white mb-4">
                Produtos Mais Vendidos no Período
              </h2>
              {data.charts.top_products.length === 0 ? (
                <p className="text-xs text-zinc-500">Sem dados de vendas.</p>
              ) : (
                <div className="divide-y divide-zinc-900 text-sm">
                  {data.charts.top_products.map((p) => (
                    <div key={p.name} className="flex items-center justify-between py-2.5">
                      <div>
                        <p className="font-medium text-white">{p.name}</p>
                        <p className="text-xs text-zinc-500">{p.qty} unidade(s)</p>
                      </div>
                      <span className="font-display font-bold text-white">{formatKz(p.revenue)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-6 rounded-xl border border-zinc-800 bg-zinc-950 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="flex items-center gap-2 font-display text-lg uppercase text-white">
                  <Bell className="h-4 w-4 text-electric" /> Notificações Internas
                </h2>
                <button
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 text-xs text-electric hover:underline"
                >
                  <Check className="h-3.5 w-3.5" /> Marcar como lidas
                </button>
              </div>
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {data.notifications.map((n) => (
                  <Link
                    key={n.id}
                    href={n.link || "/admin"}
                    className={`block rounded-lg border p-3 text-xs transition ${
                      n.is_read
                        ? "border-zinc-900 bg-black/50 text-zinc-400"
                        : "border-electric/40 bg-electric/10 text-white"
                    }`}
                  >
                    <div className="flex justify-between gap-2">
                      <strong>{n.title}</strong>
                      <span className="text-[10px] text-zinc-500">{formatDatePT(n.created_at, true)}</span>
                    </div>
                    <p className="mt-1 text-zinc-400">{n.message}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
