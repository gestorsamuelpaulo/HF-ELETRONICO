"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import type { Brand, Category } from "@/lib/types";
import { useStore } from "@/components/providers/StoreProvider";

export function CategoriesBrandsClient() {
  const { notify } = useStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);

  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [editingCat, setEditingCat] = useState<Category | null>(null);

  const [brandName, setBrandName] = useState("");
  const [brandDesc, setBrandDesc] = useState("");
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);

  const loadAll = useCallback(async () => {
    const [cRes, bRes] = await Promise.all([
      fetch("/api/admin/categories"),
      fetch("/api/admin/brands"),
    ]);
    if (cRes.ok) setCategories((await cRes.json()).categories || []);
    if (bRes.ok) setBrands((await bRes.json()).brands || []);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function saveCategory(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: editingCat ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        editingCat
          ? { id: editingCat.id, name: catName, description: catDesc }
          : { name: catName, description: catDesc }
      ),
    });
    if (res.ok) {
      notify(editingCat ? "Categoria actualizada!" : "Categoria criada!");
      setCatName("");
      setCatDesc("");
      setEditingCat(null);
      loadAll();
    } else notify("Erro ou sem permissão.", "error");
  }

  async function deleteCategory(c: Category) {
    if (!confirm(`Eliminar categoria "${c.name}"?`)) return;
    const res = await fetch(`/api/admin/categories?id=${c.id}`, { method: "DELETE" });
    if (res.ok) { notify("Categoria eliminada."); loadAll(); }
    else { const d = await res.json().catch(() => ({})); notify(d.error || "Erro ao eliminar categoria.", "error"); }
  }

  async function saveBrand(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/brands", {
      method: editingBrand ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        editingBrand
          ? { id: editingBrand.id, name: brandName, description: brandDesc }
          : { name: brandName, description: brandDesc }
      ),
    });
    if (res.ok) {
      notify(editingBrand ? "Marca actualizada!" : "Marca criada!");
      setBrandName("");
      setBrandDesc("");
      setEditingBrand(null);
      loadAll();
    } else notify("Erro ou sem permissão.", "error");
  }

  async function deleteBrand(b: Brand) {
    if (!confirm(`Eliminar marca "${b.name}"?`)) return;
    const res = await fetch(`/api/admin/brands?id=${b.id}`, { method: "DELETE" });
    if (res.ok) { notify("Marca eliminada."); loadAll(); }
    else notify("Erro ao eliminar marca.", "error");
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-zinc-800 pb-5">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-electric">Organização</span>
        <h1 className="font-display text-3xl font-bold uppercase text-white">Categorias & Marcas</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Categories */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-5">
          <h2 className="font-display text-xl uppercase text-white">Categorias ({categories.length})</h2>
          <form onSubmit={saveCategory} className="space-y-3 border-b border-zinc-800 pb-5">
            <input
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Nome da categoria *"
              className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white"
            />
            <input
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Descrição curta"
              className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-xs text-white"
            />
            <div className="flex gap-2">
              <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-electric px-4 py-2 text-xs font-bold uppercase text-white">
                <Plus className="h-3.5 w-3.5" /> {editingCat ? "Actualizar" : "Adicionar Categoria"}
              </button>
              {editingCat && (
                <button type="button" onClick={() => { setEditingCat(null); setCatName(""); setCatDesc(""); }} className="rounded-lg border border-zinc-700 px-3 py-2 text-xs">
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <div className="divide-y divide-zinc-900 text-xs">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-semibold text-white">{c.name}</p>
                  <p className="text-zinc-500">/{c.slug}</p>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => { setEditingCat(c); setCatName(c.name); setCatDesc(c.description || ""); }} className="rounded border border-zinc-800 p-1.5 text-zinc-400 hover:text-electric">
                    <Edit className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => deleteCategory(c)} className="rounded border border-zinc-800 p-1.5 text-zinc-400 hover:text-red-400">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Brands */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-5">
          <h2 className="font-display text-xl uppercase text-white">Marcas Oficiais ({brands.length})</h2>
          <form onSubmit={saveBrand} className="space-y-3 border-b border-zinc-800 pb-5">
            <input
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Nome da marca *"
              className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white"
            />
            <input
              value={brandDesc}
              onChange={(e) => setBrandDesc(e.target.value)}
              placeholder="Descrição"
              className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-xs text-white"
            />
            <div className="flex gap-2">
              <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-electric px-4 py-2 text-xs font-bold uppercase text-white">
                <Plus className="h-3.5 w-3.5" /> {editingBrand ? "Actualizar" : "Adicionar Marca"}
              </button>
              {editingBrand && (
                <button type="button" onClick={() => { setEditingBrand(null); setBrandName(""); setBrandDesc(""); }} className="rounded-lg border border-zinc-700 px-3 py-2 text-xs">
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <div className="divide-y divide-zinc-900 text-xs">
            {brands.map((b) => (
              <div key={b.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-semibold text-white">{b.name}</p>
                  <p className="text-zinc-500">/{b.slug}</p>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => { setEditingBrand(b); setBrandName(b.name); setBrandDesc(b.description || ""); }} className="rounded border border-zinc-800 p-1.5 text-zinc-400 hover:text-electric">
                    <Edit className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => deleteBrand(b)} className="rounded border border-zinc-800 p-1.5 text-zinc-400 hover:text-red-400">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
