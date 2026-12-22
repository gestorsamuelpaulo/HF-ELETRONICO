"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Edit, Plus, Search, Trash2, X } from "lucide-react";
import { formatDatePT, formatKz } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

interface CustomerRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  whatsapp: string;
  nif: string;
  status: string;
  total_orders: number;
  total_spent: number;
  last_order_at: string | null;
  notes: string;
  orders?: Array<{ id: string; order_number: string; total: number; status: string; created_at: string }>;
}

export function ClientesClient() {
  const { notify } = useStore();
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [q, setQ] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerRow | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [nif, setNif] = useState("");
  const [status, setStatus] = useState("active");
  const [notes, setNotes] = useState("");

  const loadData = useCallback(async () => {
    const res = await fetch(`/api/admin/customers?q=${encodeURIComponent(q)}`);
    if (res.ok) setCustomers((await res.json()).customers || []);
  }, [q]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function openNew() {
    setEditing(null);
    setFullName("");
    setEmail("");
    setPhone("");
    setWhatsapp("");
    setNif("");
    setStatus("active");
    setNotes("");
    setModalOpen(true);
  }

  function openEdit(c: CustomerRow) {
    setEditing(c);
    setFullName(c.full_name);
    setEmail(c.email || "");
    setPhone(c.phone);
    setWhatsapp(c.whatsapp || "");
    setNif(c.nif || "");
    setStatus(c.status);
    setNotes(c.notes || "");
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/customers", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing?.id,
        full_name: fullName,
        email,
        phone,
        whatsapp: whatsapp || phone,
        nif,
        status,
        notes,
      }),
    });
    if (res.ok) {
      notify(editing ? "Cliente actualizado!" : "Cliente criado!");
      setModalOpen(false);
      loadData();
    } else notify("Erro ao guardar cliente.", "error");
  }

  async function handleDelete(c: CustomerRow) {
    if (!confirm(`Eliminar/desactivar "${c.full_name}"?`)) return;
    const res = await fetch(`/api/admin/customers?id=${c.id}`, { method: "DELETE" });
    const d = await res.json();
    if (res.ok) {
      notify(d.message || "Cliente removido.");
      loadData();
    } else notify(d.error || "Erro ao remover.", "error");
  }

  function exportCsv() {
    const header = ["Nome", "Telefone", "WhatsApp", "Email", "Estado", "Encomendas", "Total_Kz"];
    const rows = customers.map((c) => [
      `"${c.full_name.replace(/"/g, '""')}"`,
      c.phone,
      c.whatsapp,
      c.email,
      c.status,
      c.total_orders,
      c.total_spent,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clientes-hf-eletrico.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-electric">CRM</span>
          <h1 className="font-display text-3xl font-bold uppercase text-white">Clientes ({customers.length})</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-semibold uppercase text-white">
            <Download className="h-3.5 w-3.5" /> CSV
          </button>
          <button onClick={openNew} className="inline-flex items-center gap-1.5 rounded-lg bg-electric px-4 py-2 text-xs font-bold uppercase text-white">
            <Plus className="h-4 w-4" /> Novo Cliente
          </button>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pesquisar nome, telefone ou e-mail..." className="w-full rounded-lg border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-xs text-white" />
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-800 bg-black uppercase tracking-wider text-zinc-400">
              <th className="p-3">Cliente</th>
              <th className="p-3">Contactos</th>
              <th className="p-3">Compras</th>
              <th className="p-3">Última Compra</th>
              <th className="p-3">Estado</th>
              <th className="p-3 text-right">Acções</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-zinc-900/40">
                <td className="p-3">
                  <p className="font-semibold text-white">{c.full_name}</p>
                  {c.notes && <p className="text-[11px] text-zinc-500 line-clamp-1">{c.notes}</p>}
                </td>
                <td className="p-3 text-zinc-300">
                  <p>{c.phone}</p>
                  <p className="text-[11px] text-zinc-500">{c.email || "—"}</p>
                </td>
                <td className="p-3">
                  <p className="font-bold text-white">{formatKz(c.total_spent)}</p>
                  <p className="text-[11px] text-zinc-500">{c.total_orders} encomenda(s)</p>
                </td>
                <td className="p-3 text-zinc-400">{formatDatePT(c.last_order_at)}</td>
                <td className="p-3 uppercase text-zinc-300">{c.status}</td>
                <td className="p-3 text-right">
                  <div className="inline-flex gap-1.5">
                    <button onClick={() => openEdit(c)} className="rounded border border-zinc-800 p-1.5 text-zinc-400 hover:text-electric">
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => handleDelete(c)} className="rounded border border-zinc-800 p-1.5 text-zinc-400 hover:text-red-400">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <form onSubmit={handleSave} className="w-full max-w-lg rounded-2xl border border-zinc-700 bg-obsidian p-6 space-y-4 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-lg uppercase text-white">{editing ? "Editar Cliente" : "Novo Cliente"}</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5 text-zinc-400" /></button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-zinc-400">Nome Completo *</label>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
              </div>
              <div>
                <label className="mb-1 block text-zinc-400">Telefone *</label>
                <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
              </div>
              <div>
                <label className="mb-1 block text-zinc-400">WhatsApp</label>
                <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
              </div>
              <div>
                <label className="mb-1 block text-zinc-400">E-mail</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
              </div>
              <div>
                <label className="mb-1 block text-zinc-400">Estado</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white">
                  <option value="active">Activo</option>
                  <option value="vip">VIP</option>
                  <option value="inactive">Inactivo</option>
                  <option value="blocked">Bloqueado</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-zinc-400">Notas Internas</label>
              <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-zinc-700 px-4 py-2">Cancelar</button>
              <button type="submit" className="rounded-lg bg-electric px-5 py-2 font-bold uppercase text-white">Guardar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
