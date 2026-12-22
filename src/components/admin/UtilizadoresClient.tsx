"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Shield, Trash2 } from "lucide-react";
import { formatDatePT } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

interface StaffRow {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  is_active: boolean;
  role?: { id: string; slug: string; name: string };
}

interface RoleRow {
  id: string;
  slug: string;
  name: string;
}

export function UtilizadoresClient() {
  const { notify } = useStore();
  const [users, setUsers] = useState<StaffRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<Array<{ id: string; actor_email: string; action: string; entity_type: string; created_at: string }>>([]);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [roleId, setRoleId] = useState("");

  const loadAll = useCallback(async () => {
    const [uRes, sRes] = await Promise.all([fetch("/api/admin/users"), fetch("/api/admin/settings")]);
    if (uRes.ok) {
      const d = await uRes.json();
      setUsers(d.users || []);
      setRoles(d.roles || []);
      if (!roleId && d.roles?.length) {
        const defaultRole = d.roles.find((r: RoleRow) => r.slug === "sales_manager") || d.roles[0];
        setRoleId(defaultRole.id);
      }
    }
    if (sRes.ok) {
      const sd = await sRes.json();
      setAuditLogs(sd.audit_logs || []);
    }
  }, [roleId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: fullName, email, phone, password, role_id: roleId }),
    });
    const d = await res.json();
    if (res.ok) {
      notify("Utilizador criado com sucesso!");
      setFullName("");
      setEmail("");
      setPassword("");
      setPhone("");
      loadAll();
    } else notify(d.error || "Erro ao criar utilizador.", "error");
  }

  async function changeRole(id: string, nextRoleId: string) {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, role_id: nextRoleId }),
    });
    const d = await res.json();
    if (res.ok) {
      notify("Função actualizada!");
      loadAll();
    } else notify(d.error || "Sem permissão.", "error");
  }

  async function toggleUser(u: StaffRow) {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, is_active: !u.is_active }),
    });
    loadAll();
  }

  async function deactivateUser(id: string) {
    if (!confirm("Desactivar este utilizador?")) return;
    const res = await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" });
    const d = await res.json();
    if (res.ok) {
      notify("Utilizador desactivado.");
      loadAll();
    } else notify(d.error || "Erro.", "error");
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-zinc-800 pb-5">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-electric">RBAC & Segurança</span>
        <h1 className="font-display text-3xl font-bold uppercase text-white">Utilizadores & Permissões</h1>
      </div>

      <form onSubmit={createUser} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 text-xs">
        <h2 className="font-display text-lg uppercase text-white flex items-center gap-2">
          <Shield className="h-4 w-4 text-electric" /> Criar Novo Utilizador
        </h2>
        <div className="grid gap-3 sm:grid-cols-5">
          <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nome completo *" className="rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail *" className="rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Telefone" className="rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
          <input required type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Senha (mín 8) *" className="rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
          <select value={roleId} onChange={(e) => setRoleId(e.target.value)} className="rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white">
            {roles.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-electric px-5 py-2.5 font-bold uppercase text-white">
          <Plus className="h-4 w-4" /> Criar Conta
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 text-xs">
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="border-b border-zinc-800 bg-black uppercase text-zinc-400">
              <th className="p-3">Nome / E-mail</th>
              <th className="p-3">Função / Perfil</th>
              <th className="p-3">Estado</th>
              <th className="p-3 text-right">Acções</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-3">
                  <p className="font-semibold text-white">{u.full_name}</p>
                  <p className="text-[11px] text-zinc-500">{u.email}</p>
                </td>
                <td className="p-3">
                  <select
                    value={u.role?.id || ""}
                    onChange={(e) => changeRole(u.id, e.target.value)}
                    className="rounded border border-zinc-800 bg-black px-2 py-1 text-white"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </td>
                <td className="p-3">
                  <button
                    onClick={() => toggleUser(u)}
                    className={`rounded px-2.5 py-1 font-bold uppercase ${u.is_active ? "bg-emerald-950 text-emerald-300" : "bg-red-950 text-red-300"}`}
                  >
                    {u.is_active ? "Activo" : "Desactivado"}
                  </button>
                </td>
                <td className="p-3 text-right">
                  <button onClick={() => deactivateUser(u.id)} className="text-zinc-500 hover:text-red-400" title="Desactivar conta">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Audit Logs */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
        <h2 className="mb-4 font-display text-xl uppercase text-white">Registo de Auditoria (Segurança)</h2>
        <div className="max-h-72 overflow-y-auto space-y-1.5 text-xs">
          {auditLogs.map((l) => (
            <div key={l.id} className="flex flex-wrap justify-between gap-2 border-b border-zinc-900 py-2 text-zinc-400">
              <span>
                <strong className="text-white">{l.action}</strong> • {l.entity_type} • por {l.actor_email}
              </span>
              <span>{formatDatePT(l.created_at, true)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
