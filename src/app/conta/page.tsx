"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogOut, Package, Save, ShieldAlert, ShieldCheck, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatDatePT, formatKz, ORDER_STATUS_META } from "@/lib/format";
import { isStaffRole } from "@/lib/auth/session-client";
import type { OrderStatus, UserContext } from "@/lib/types";
import { useStore } from "@/components/providers/StoreProvider";

interface AccountOrder {
  id: string;
  order_number: string;
  status: OrderStatus;
  total: number;
  created_at: string;
  order_items: Array<{
    id: string;
    product_name: string;
    quantity: number;
    line_total: number;
  }>;
}

function ContaContent() {
  const router = useRouter();
  const sp = useSearchParams();
  const { notify } = useStore();
  const denied = sp.get("erro") === "acesso_negado";

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserContext | null>(null);
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/account/profile")
      .then((r) => {
        if (r.status === 401) {
          router.replace("/entrar?next=/conta");
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (!d) return;
        setUser(d.user);
        setOrders(d.orders || []);
        setFullName(d.user?.full_name || "");
        setPhone(d.user?.phone || "");
        setWhatsapp(d.user?.whatsapp || "");
      })
      .finally(() => setLoading(false));
  }, [router]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/account/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: fullName, phone, whatsapp }),
    });
    setSaving(false);
    if (res.ok) notify("Perfil actualizado com sucesso!");
    else notify("Erro ao actualizar perfil.", "error");
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  if (loading) {
    return <div className="p-12 text-center text-slate-500">A carregar dados da conta...</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
      {denied && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <span>Acesso negado: a sua conta tem perfil de Cliente e não está autorizada a aceder ao painel administrativo.</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0066FF]">
            {user?.role_name || "Cliente"}
          </span>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Olá, {user?.full_name || user?.email}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {user && isStaffRole(user.role_slug) && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0066FF] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0052CC]"
            >
              <ShieldCheck className="h-4 w-4" /> Abrir Painel Admin
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold uppercase text-slate-700 hover:border-red-300 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" /> Terminar Sessão
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 h-fit"
        >
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-[#0066FF]" />
            <h2 className="text-lg font-bold text-slate-950">Dados Pessoais</h2>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">E-mail</label>
            <input
              disabled
              value={user?.email || ""}
              className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Nome completo</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Telefone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">WhatsApp</label>
            <input
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#0066FF]"
          >
            <Save className="h-4 w-4" /> {saving ? "A guardar..." : "Guardar Alterações"}
          </button>
        </form>

        {/* Order History */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-[#0066FF]" />
            <h2 className="text-lg font-bold text-slate-950">
              Histórico de Encomendas ({orders.length})
            </h2>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <p className="text-sm text-slate-500">Ainda não efectuou nenhuma encomenda com esta conta.</p>
              <Link href="/loja" className="mt-4 inline-block rounded-full bg-[#0066FF] px-5 py-2 text-xs font-bold uppercase text-white">
                Explorar Loja
              </Link>
            </div>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <Link
                      href={`/acompanhar?numero=${ord.order_number}`}
                      className="text-base font-extrabold text-slate-950 hover:text-[#0066FF]"
                    >
                      {ord.order_number}
                    </Link>
                    <p className="text-xs text-slate-400">{formatDatePT(ord.created_at, true)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase ${
                        ORDER_STATUS_META[ord.status]?.colorClass || "border-slate-300 bg-slate-700 text-white"
                      }`}
                    >
                      {ORDER_STATUS_META[ord.status]?.label || ord.status}
                    </span>
                    <span className="text-lg font-extrabold text-slate-950">
                      {formatKz(ord.total)}
                    </span>
                  </div>
                </div>
                <div className="space-y-1 text-xs text-slate-600">
                  {ord.order_items.map((it) => (
                    <div key={it.id} className="flex justify-between">
                      <span>{it.quantity}x {it.product_name}</span>
                      <span className="font-semibold text-slate-900">{formatKz(it.line_total)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function ContaPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <div className="border-b border-slate-200 bg-white px-4 py-4">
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
        <ContaContent />
      </Suspense>
    </div>
  );
}
