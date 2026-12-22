"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Edit, Plus, Trash2, Upload, X } from "lucide-react";
import { formatDatePT, slugify } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

interface BlogPostRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image_url: string | null;
  category_id: string | null;
  author_id: string | null;
  status: string;
  is_featured: boolean;
  meta_title: string;
  meta_description: string;
  created_at: string;
  category?: { id: string; name: string };
}

interface BlogCategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
}

interface BlogCommentRow {
  id: string;
  author_name: string;
  author_email: string;
  content: string;
  status: string;
  created_at: string;
  blog_posts?: { title: string; slug: string };
}

export function BlogAdminClient() {
  const { notify } = useStore();
  const [posts, setPosts] = useState<BlogPostRow[]>([]);
  const [categories, setCategories] = useState<BlogCategoryRow[]>([]);
  const [authors, setAuthors] = useState<Array<{ id: string; name: string }>>([]);
  const [comments, setComments] = useState<BlogCommentRow[]>([]);
  const [tab, setTab] = useState<"posts" | "categories" | "comments">("posts");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BlogPostRow | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverUrl, setCoverUrl] = useState("/images/banners/hero-tech-angola.png");
  const [categoryId, setCategoryId] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [status, setStatus] = useState("published");
  const [isFeatured, setIsFeatured] = useState(false);

  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  const loadData = useCallback(async () => {
    const res = await fetch("/api/admin/blog");
    if (res.ok) {
      const d = await res.json();
      setPosts(d.posts || []);
      setCategories(d.categories || []);
      setAuthors(d.authors || []);
      setComments(d.comments || []);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function openNew() {
    setEditing(null);
    setTitle("");
    setSlug("");
    setExcerpt("");
    setContent("## Introdução\n\nEscreva aqui o artigo em Markdown...");
    setCoverUrl("/images/banners/hero-tech-angola.png");
    setCategoryId(categories[0]?.id || "");
    setAuthorId(authors[0]?.id || "");
    setStatus("published");
    setIsFeatured(false);
    setModalOpen(true);
  }

  function openEdit(p: BlogPostRow) {
    setEditing(p);
    setTitle(p.title);
    setSlug(p.slug);
    setExcerpt(p.excerpt);
    setContent(p.content);
    setCoverUrl(p.cover_image_url || "");
    setCategoryId(p.category_id || "");
    setAuthorId(p.author_id || "");
    setStatus(p.status);
    setIsFeatured(p.is_featured);
    setModalOpen(true);
  }

  async function handleCoverUpload(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("bucket", "blog-media");
    fd.append("folder", "covers");
    const res = await fetch("/api/admin/media", { method: "POST", body: fd });
    const d = await res.json();
    if (res.ok && d.url) {
      setCoverUrl(d.url);
      notify("Imagem de capa carregada!");
    } else notify("Erro no upload da imagem.", "error");
  }

  async function handleSavePost(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/blog", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing?.id,
        title,
        slug: slug || slugify(title),
        excerpt,
        content,
        cover_image_url: coverUrl || null,
        category_id: categoryId || null,
        author_id: authorId || null,
        status,
        is_featured: isFeatured,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      notify(editing ? "Artigo actualizado!" : "Artigo criado!");
      setModalOpen(false);
      loadData();
    } else notify(d.error || "Erro ao guardar artigo.", "error");
  }

  async function deletePost(id: string) {
    if (!confirm("Eliminar este artigo?")) return;
    await fetch(`/api/admin/blog?kind=post&id=${id}`, { method: "DELETE" });
    loadData();
  }

  async function createCategory(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/blog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "category", name: catName, description: catDesc }),
    });
    if (res.ok) {
      setCatName("");
      setCatDesc("");
      notify("Categoria do blog criada!");
      loadData();
    }
  }

  async function moderateComment(id: string, nextStatus: string) {
    await fetch("/api/admin/blog", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "comment", id, status: nextStatus }),
    });
    notify("Comentário actualizado!");
    loadData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-electric">Conteúdo Editorial</span>
          <h1 className="font-display text-3xl font-bold uppercase text-white">Blog & Artigos</h1>
        </div>
        <button onClick={openNew} className="inline-flex items-center gap-1.5 rounded-lg bg-electric px-4 py-2 text-xs font-bold uppercase text-white">
          <Plus className="h-4 w-4" /> Novo Artigo
        </button>
      </div>

      <div className="flex gap-2">
        {(
          [
            ["posts", `Artigos (${posts.length})`],
            ["categories", `Categorias (${categories.length})`],
            ["comments", `Comentários (${comments.length})`],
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

      {tab === "posts" && (
        <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 bg-black uppercase tracking-wider text-zinc-400">
                <th className="p-3">Título</th>
                <th className="p-3">Categoria</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Criado</th>
                <th className="p-3 text-right">Acções</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {posts.map((p) => (
                <tr key={p.id}>
                  <td className="p-3">
                    <p className="font-semibold text-white">{p.title}</p>
                    <p className="text-[11px] text-zinc-500">/blog/{p.slug}</p>
                  </td>
                  <td className="p-3 text-zinc-300">{p.category?.name || "Geral"}</td>
                  <td className="p-3 uppercase">{p.status}</td>
                  <td className="p-3 text-zinc-400">{formatDatePT(p.created_at)}</td>
                  <td className="p-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button onClick={() => openEdit(p)} className="rounded border border-zinc-800 p-1.5 text-zinc-400 hover:text-electric">
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => deletePost(p.id)} className="rounded border border-zinc-800 p-1.5 text-zinc-400 hover:text-red-400">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "categories" && (
        <div className="grid gap-6 md:grid-cols-2">
          <form onSubmit={createCategory} className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 space-y-3 text-xs">
            <h2 className="font-display text-lg uppercase text-white">Nova Categoria de Blog</h2>
            <input required value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Nome da categoria *" className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <input value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Descrição" className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            <button type="submit" className="rounded-lg bg-electric px-4 py-2 font-bold uppercase text-white">Adicionar</button>
          </form>
          <div className="space-y-2">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 text-xs">
                <div>
                  <p className="font-semibold text-white">{c.name}</p>
                  <p className="text-zinc-500">{c.description}</p>
                </div>
                <button
                  onClick={async () => {
                    await fetch(`/api/admin/blog?kind=category&id=${c.id}`, { method: "DELETE" });
                    loadData();
                  }}
                  className="text-zinc-500 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "comments" && (
        <div className="space-y-3 text-xs">
          {comments.length === 0 && <p className="text-zinc-500">Sem comentários registados.</p>}
          {comments.map((cm) => (
            <div key={cm.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <div>
                <p className="font-semibold text-white">{cm.author_name} • <span className="text-zinc-400">{cm.blog_posts?.title}</span></p>
                <p className="mt-1 text-zinc-300">{cm.content}</p>
                <p className="mt-1 text-[11px] uppercase text-zinc-500">Estado: {cm.status}</p>
              </div>
              <div className="flex gap-2">
                {cm.status !== "approved" && (
                  <button onClick={() => moderateComment(cm.id, "approved")} className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2.5 py-1 font-bold text-white">
                    <Check className="h-3.5 w-3.5" /> Aprovar
                  </button>
                )}
                <button onClick={() => moderateComment(cm.id, "rejected")} className="rounded border border-zinc-700 px-2.5 py-1 text-zinc-300">
                  Ocultar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <form onSubmit={handleSavePost} className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-zinc-700 bg-obsidian p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="font-display text-xl uppercase text-white">{editing ? "Editar Artigo" : "Novo Artigo"}</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5 text-zinc-400" /></button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-zinc-400">Título *</label>
                <input required value={title} onChange={(e) => { setTitle(e.target.value); if (!editing) setSlug(slugify(e.target.value)); }} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
              </div>
              <div>
                <label className="mb-1 block text-zinc-400">Slug URL</label>
                <input value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
              </div>
              <div>
                <label className="mb-1 block text-zinc-400">Estado</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white">
                  <option value="published">Publicado</option>
                  <option value="draft">Rascunho</option>
                  <option value="scheduled">Agendado</option>
                  <option value="archived">Arquivado</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-zinc-400">Categoria</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white">
                  <option value="">—</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-zinc-400">Autor</label>
                <select value={authorId} onChange={(e) => setAuthorId(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white">
                  <option value="">—</option>
                  {authors.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-zinc-400">Imagem de Capa (URL ou Upload)</label>
              <div className="flex gap-2">
                <input value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} className="flex-1 rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-700 px-3 py-2 text-white hover:border-electric">
                  <Upload className="h-3.5 w-3.5" /> Upload
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleCoverUpload(e.target.files[0])} />
                </label>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-zinc-400">Resumo</label>
              <textarea rows={2} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
            </div>

            <div>
              <label className="mb-1 block text-zinc-400">Conteúdo (Markdown) *</label>
              <textarea required rows={10} value={content} onChange={(e) => setContent(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 font-mono text-white" />
            </div>

            <label className="flex items-center gap-2 text-zinc-300">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} /> Artigo em destaque
            </label>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-zinc-700 px-4 py-2">Cancelar</button>
              <button type="submit" className="rounded-lg bg-electric px-5 py-2 font-bold uppercase text-white">Guardar Artigo</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
