"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Plus, Trash2, Upload } from "lucide-react";
import { formatDatePT } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

interface CmsData {
  banners: Array<{ id: string; title: string; subtitle: string; badge_text: string; image_url: string; position: string; cta_label: string; cta_url: string; is_active: boolean }>;
  pages: Array<{ id: string; slug: string; title: string; subtitle: string; content: string; is_published: boolean }>;
  reviews: Array<{ id: string; author_name: string; rating: number; comment: string; status: string; created_at: string; products?: { name: string } }>;
  subscribers: Array<{ id: string; email: string; name: string; status: string; created_at: string }>;
  messages: Array<{ id: string; name: string; email: string; phone: string; subject: string; message: string; status: string; created_at: string }>;
}

export function CmsAdminClient() {
  const { notify } = useStore();
  const [data, setData] = useState<CmsData>({ banners: [], pages: [], reviews: [], subscribers: [], messages: [] });
  const [tab, setTab] = useState<"pages" | "banners" | "reviews" | "messages" | "newsletter">("pages");

  // Edit CMS page state
  const [selectedPageId, setSelectedPageId] = useState("");
  const [pTitle, setPTitle] = useState("");
  const [pSubtitle, setPSubtitle] = useState("");
  const [pContent, setPContent] = useState("");

  // New Banner state
  const [bTitle, setBTitle] = useState("");
  const [bSubtitle, setBSubtitle] = useState("");
  const [bImage, setBImage] = useState("/images/banners/hero-tech-angola.png");

  const loadAll = useCallback(async () => {
    const res = await fetch("/api/admin/cms");
    if (res.ok) {
      const d: CmsData = await res.json();
      setData(d);
      if (d.pages.length > 0 && !selectedPageId) {
        const first = d.pages[0];
        setSelectedPageId(first.id);
        setPTitle(first.title);
        setPSubtitle(first.subtitle || "");
        setPContent(first.content);
      }
    }
  }, [selectedPageId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  function selectPage(id: string) {
    const found = data.pages.find((p) => p.id === id);
    if (!found) return;
    setSelectedPageId(found.id);
    setPTitle(found.title);
    setPSubtitle(found.subtitle || "");
    setPContent(found.content);
  }

  async function savePage(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/cms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "page", id: selectedPageId, title: pTitle, subtitle: pSubtitle, content: pContent, is_published: true }),
    });
    if (res.ok) {
      notify("Página institucional actualizada no storefront!");
      loadAll();
    } else notify("Erro ao actualizar página.", "error");
  }

  async function uploadBannerFile(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("bucket", "banners");
    const res = await fetch("/api/admin/media", { method: "POST", body: fd });
    const d = await res.json();
    if (res.ok && d.asset?.public_url) setBImage(d.asset.public_url);
    else notify(d.error || "Não foi possível carregar a imagem.", "error");
  }

  async function addBanner(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "banner", title: bTitle, subtitle: bSubtitle, image_url: bImage, position: "hero" }),
    });
    if (res.ok) {
      notify("Banner criado!");
      setBTitle("");
      setBSubtitle("");
      loadAll();
    }
  }

  async function patchItem(kind: string, id: string, fields: Record<string, unknown>) {
    const res = await fetch("/api/admin/cms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, ...fields }),
    });
    if (res.ok) { notify("Actualizado!"); loadAll(); }
    else notify("Não foi possível actualizar.", "error");
  }

  async function deleteItem(kind: string, id: string) {
    if (!window.confirm("Tem a certeza de que pretende eliminar este registo?")) return;
    const res = await fetch(`/api/admin/cms?kind=${kind}&id=${id}`, { method: "DELETE" });
    if (res.ok) loadAll();
    else notify("Não foi possível eliminar o registo.", "error");
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-zinc-800 pb-5">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-electric">Páginas, Media & Atendimento</span>
        <h1 className="font-display text-3xl font-bold uppercase text-white">CMS, Banners & Mensagens</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["pages", `Páginas (${data.pages.length})`],
            ["banners", `Banners (${data.banners.length})`],
            ["reviews", `Avaliações (${data.reviews.length})`],
            ["messages", `Mensagens (${data.messages.length})`],
            ["newsletter", `Newsletter (${data.subscribers.length})`],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold uppercase ${
              tab === k ? "bg-white text-black" : "border border-zinc-800 bg-zinc-950 text-zinc-400"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "pages" && (
        <div className="grid gap-6 lg:grid-cols-4">
          <div className="space-y-2">
            {data.pages.map((p) => (
              <button
                key={p.id}
                onClick={() => selectPage(p.id)}
                className={`block w-full rounded-xl border p-3 text-left text-xs ${
                  selectedPageId === p.id ? "border-electric bg-zinc-900 text-white" : "border-zinc-800 bg-zinc-950 text-zinc-400"
                }`}
              >
                <p className="font-semibold">{p.title}</p>
                <p className="text-[11px] text-zinc-500">/{p.slug}</p>
              </button>
            ))}
          </div>
          <form onSubmit={savePage} className="lg:col-span-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 text-xs">
            <input value={pTitle} onChange={(e) => setPTitle(e.target.value)} placeholder="Título da página" className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <input value={pSubtitle} onChange={(e) => setPSubtitle(e.target.value)} placeholder="Subtítulo" className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <textarea rows={12} value={pContent} onChange={(e) => setPContent(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 font-mono text-white" />
            <button type="submit" className="rounded-lg bg-electric px-5 py-2.5 font-bold uppercase text-white">Guardar Página</button>
          </form>
        </div>
      )}

      {tab === "banners" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={addBanner} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-3 text-xs">
            <h2 className="font-display text-xl uppercase text-white">Adicionar Banner</h2>
            <input required value={bTitle} onChange={(e) => setBTitle(e.target.value)} placeholder="Título *" className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <input value={bSubtitle} onChange={(e) => setBSubtitle(e.target.value)} placeholder="Subtítulo" className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <div className="flex gap-2">
              <input required value={bImage} onChange={(e) => setBImage(e.target.value)} placeholder="URL da imagem" className="flex-1 rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-700 px-3 py-2 text-white">
                <Upload className="h-3.5 w-3.5" /> Upload
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadBannerFile(e.target.files[0])} />
              </label>
            </div>
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-electric px-5 py-2 font-bold uppercase text-white">
              <Plus className="h-4 w-4" /> Criar Banner
            </button>
          </form>
          <div className="space-y-3 text-xs">
            {data.banners.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <div className="flex items-center gap-3">
                  <img src={b.image_url} alt={b.title} className="h-12 w-20 rounded object-cover" />
                  <div>
                    <p className="font-semibold text-white">{b.title}</p>
                    <p className="text-[11px] text-zinc-500">{b.position}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => patchItem("banner", b.id, { is_active: !b.is_active })}
                    className={`rounded px-2 py-1 font-bold uppercase ${b.is_active ? "bg-emerald-950 text-emerald-300" : "bg-zinc-800 text-zinc-400"}`}
                  >
                    {b.is_active ? "Activo" : "Inactivo"}
                  </button>
                  <button onClick={() => deleteItem("banner", b.id)} className="text-zinc-500 hover:text-red-400">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "reviews" && (
        <div className="space-y-3 text-xs">
          {data.reviews.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <div>
                <p className="font-semibold text-white">{r.author_name} ({r.rating}★) — {r.products?.name}</p>
                <p className="mt-1 text-zinc-300">{r.comment}</p>
                <p className="mt-1 text-[11px] uppercase text-zinc-500">Estado: {r.status}</p>
              </div>
              <div className="flex gap-2">
                {r.status !== "approved" && (
                  <button onClick={() => patchItem("review", r.id, { status: "approved" })} className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2.5 py-1 font-bold text-white">
                    <Check className="h-3.5 w-3.5" /> Aprovar
                  </button>
                )}
                <button onClick={() => patchItem("review", r.id, { status: "rejected" })} className="rounded border border-zinc-700 px-2.5 py-1">Rejeitar</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "messages" && (
        <div className="space-y-3 text-xs">
          {data.messages.map((m) => (
            <div key={m.id} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-semibold text-white">{m.subject || "Contacto"} — {m.name}</p>
                  <p className="text-zinc-500">{m.email} • {m.phone} • {formatDatePT(m.created_at, true)}</p>
                </div>
                <select
                  value={m.status}
                  onChange={(e) => patchItem("message", m.id, { status: e.target.value })}
                  className="rounded border border-zinc-800 bg-black px-2 py-1 text-white"
                >
                  <option value="new">Nova</option>
                  <option value="read">Lida</option>
                  <option value="replied">Respondida</option>
                  <option value="archived">Arquivada</option>
                </select>
              </div>
              <p className="mt-3 text-zinc-300">{m.message}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "newsletter" && (
        <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-zinc-800 bg-black uppercase text-zinc-400">
                <th className="p-3">E-mail</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Inscrito em</th>
                <th className="p-3 text-right">Acção</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {data.subscribers.map((s) => (
                <tr key={s.id}>
                  <td className="p-3 font-semibold text-white">{s.email}</td>
                  <td className="p-3 uppercase text-zinc-300">{s.status}</td>
                  <td className="p-3 text-zinc-400">{formatDatePT(s.created_at)}</td>
                  <td className="p-3 text-right">
                    <button onClick={() => deleteItem("subscriber", s.id)} className="text-zinc-500 hover:text-red-400">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
