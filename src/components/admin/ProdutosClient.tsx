"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Copy,
  Download,
  Edit,
  ExternalLink,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { Brand, Category, Product } from "@/lib/types";
import { formatKz } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

export function ProdutosClient() {
  const { notify } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [canSeeCosts, setCanSeeCosts] = useState(false);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvText, setCsvText] = useState("");

  // Form fields
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [brandId, setBrandId] = useState("");
  const [costPrice, setCostPrice] = useState("0");
  const [salePrice, setSalePrice] = useState("0");
  const [promoPrice, setPromoPrice] = useState("");
  const [stockQty, setStockQty] = useState("0");
  const [minStock, setMinStock] = useState("5");
  const [allowBackorder, setAllowBackorder] = useState(false);
  const [status, setStatus] = useState<"draft" | "published" | "archived">("published");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestseller, setIsBestseller] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [isPromo, setIsPromo] = useState(false);
  const [warrantyText, setWarrantyText] = useState("12 meses de garantia limitada");
  const [imageUrl, setImageUrl] = useState("/images/products/laptop-asus-vivobook.png");
  const [specsList, setSpecsList] = useState<Array<{ key: string; value: string }>>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Bulk
  const [bulkAction, setBulkAction] = useState<"percent_price" | "set_status" | "add_stock">("percent_price");
  const [bulkValue, setBulkValue] = useState("10");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, cRes, bRes] = await Promise.all([
        fetch(`/api/admin/products?q=${encodeURIComponent(q)}&status=${statusFilter}`),
        fetch("/api/admin/categories"),
        fetch("/api/admin/brands"),
      ]);
      if (pRes.ok) {
        const pd = await pRes.json();
        setProducts(pd.products || []);
        setCanSeeCosts(Boolean(pd.can_see_costs));
      }
      if (cRes.ok) setCategories((await cRes.json()).categories || []);
      if (bRes.ok) setBrands((await bRes.json()).brands || []);
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  function openNew() {
    setEditing(null);
    setName("");
    setSku(`HF-${Date.now().toString(36).toUpperCase().slice(-5)}`);
    setShortDesc("");
    setDescription("");
    setCategoryId(categories[0]?.id || "");
    setBrandId(brands[0]?.id || "");
    setCostPrice("0");
    setSalePrice("0");
    setPromoPrice("");
    setStockQty("10");
    setMinStock("5");
    setAllowBackorder(false);
    setStatus("published");
    setIsFeatured(false);
    setIsBestseller(false);
    setIsNew(true);
    setIsPromo(false);
    setWarrantyText("12 meses de garantia limitada");
    setImageUrl("/images/products/laptop-asus-vivobook.png");
    setSpecsList([
      { key: "Processador", value: "" },
      { key: "Memória_RAM", value: "" },
      { key: "Armazenamento", value: "" },
    ]);
    setModalOpen(true);
  }

  function openEdit(p: Product) {
    setEditing(p);
    setName(p.name);
    setSku(p.sku);
    setShortDesc(p.short_description || "");
    setDescription(p.description || "");
    setCategoryId(p.category_id || "");
    setBrandId(p.brand_id || "");
    setCostPrice(String(p.cost_price ?? 0));
    setSalePrice(String(p.sale_price));
    setPromoPrice(p.promo_price != null ? String(p.promo_price) : "");
    setStockQty(String(p.stock_quantity));
    setMinStock(String(p.min_stock));
    setAllowBackorder(p.allow_backorder);
    setStatus(p.status);
    setIsFeatured(p.is_featured);
    setIsBestseller(p.is_bestseller);
    setIsNew(p.is_new);
    setIsPromo(p.is_promo);
    setWarrantyText(p.warranty_text || "");
    setImageUrl(p.images?.[0]?.url || "/images/products/laptop-asus-vivobook.png");
    setSpecsList(
      Object.entries(p.specs || {}).map(([key, value]) => ({ key, value: String(value) }))
    );
    setModalOpen(true);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", "products");
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) notify(data.error || "Erro ao carregar imagem.", "error");
      else {
        setImageUrl(data.asset.public_url);
        notify("Imagem carregada no Supabase Storage!");
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const specsObj: Record<string, string> = {};
    for (const s of specsList) {
      if (s.key.trim() && s.value.trim()) {
        specsObj[s.key.trim()] = s.value.trim();
      }
    }

    const payload = {
      name,
      sku,
      short_description: shortDesc,
      description,
      category_id: categoryId || null,
      brand_id: brandId || null,
      cost_price: canSeeCosts ? Number(costPrice || 0) : undefined,
      sale_price: Number(salePrice || 0),
      promo_price: promoPrice.trim() ? Number(promoPrice) : null,
      stock_quantity: parseInt(stockQty || "0", 10),
      min_stock: parseInt(minStock || "5", 10),
      allow_backorder: allowBackorder,
      status,
      is_featured: isFeatured,
      is_bestseller: isBestseller,
      is_new: isNew,
      is_promo: isPromo,
      warranty_text: warrantyText,
      specs: specsObj,
      images: imageUrl ? [{ url: imageUrl, alt_text: name, is_primary: true }] : [],
    };

    try {
      const res = await fetch(
        editing ? `/api/admin/products/${editing.id}` : "/api/admin/products",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) notify(data.error || "Erro ao gravar produto.", "error");
      else {
        notify(editing ? "Produto actualizado!" : "Produto criado com sucesso!");
        setModalOpen(false);
        loadAll();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDuplicate(id: string) {
    const res = await fetch(`/api/admin/products/${id}/duplicate`, { method: "POST" });
    if (res.ok) {
      notify("Produto duplicado como rascunho!");
      loadAll();
    } else {
      notify("Erro ao duplicar produto.", "error");
    }
  }

  async function handleDelete(p: Product) {
    if (!confirm(`Confirma eliminar/arquivar "${p.name}"? Se existirem encomendas associadas, será arquivado logicamente para preservar o histórico.`)) {
      return;
    }
    const res = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      notify(data.message || "Produto eliminado.");
      loadAll();
    } else {
      notify(data.error || "Sem permissão ou erro ao eliminar.", "error");
    }
  }

  async function runBulk() {
    if (selectedIds.length === 0) return;
    const val = bulkAction === "set_status" ? bulkValue : Number(bulkValue);
    const res = await fetch("/api/admin/products/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_ids: selectedIds, action: bulkAction, value: val }),
    });
    if (res.ok) {
      notify(`Actualização em massa aplicada a ${selectedIds.length} produto(s).`);
      setSelectedIds([]);
      loadAll();
    } else {
      notify("Erro na operação em massa.", "error");
    }
  }

  async function importCsv(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/products/csv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv: csvText }),
    });
    const data = await res.json();
    if (res.ok) {
      notify(`${data.imported} produto(s) importado(s) via CSV!`);
      setCsvModalOpen(false);
      setCsvText("");
      loadAll();
    } else {
      notify(data.error || "Erro ao importar CSV.", "error");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-electric">
            Catálogo & Preços
          </span>
          <h1 className="font-display text-3xl font-bold uppercase text-white">
            Gestão de Produtos ({products.length})
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={async () => {
              const res = await fetch("/api/admin/products/csv");
              if (!res.ok) return notify("Erro ao exportar CSV.", "error");
              const blob = await res.blob();
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "hf-eletrico-produtos.csv";
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-semibold uppercase text-zinc-200 hover:border-white"
          >
            <Download className="h-3.5 w-3.5" /> Exportar CSV
          </button>
          <button
            onClick={() => setCsvModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-semibold uppercase text-zinc-200 hover:border-white"
          >
            <Upload className="h-3.5 w-3.5" /> Importar CSV
          </button>
          <button
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-electric px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-electric-bright"
          >
            <Plus className="h-4 w-4" /> Novo Produto
          </button>
        </div>
      </div>

      {/* Filters & Bulk */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Nome ou SKU..."
              className="rounded-lg border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-xs text-white"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white"
          >
            <option value="all">Todos os estados</option>
            <option value="published">Publicados</option>
            <option value="draft">Rascunhos</option>
            <option value="archived">Arquivados</option>
          </select>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-electric/50 bg-electric/10 px-3 py-1.5 text-xs">
            <span className="font-bold">{selectedIds.length} seleccionado(s):</span>
            <select
              value={bulkAction}
              onChange={(e) => setBulkAction(e.target.value as typeof bulkAction)}
              className="rounded border border-zinc-700 bg-black px-2 py-1 text-xs"
            >
              <option value="percent_price">Ajustar preço (%)</option>
              <option value="set_status">Definir estado</option>
              <option value="add_stock">Somar stock (+/-)</option>
            </select>
            {bulkAction === "set_status" ? (
              <select
                value={bulkValue}
                onChange={(e) => setBulkValue(e.target.value)}
                className="rounded border border-zinc-700 bg-black px-2 py-1 text-xs"
              >
                <option value="published">Publicado</option>
                <option value="draft">Rascunho</option>
                <option value="archived">Arquivado</option>
              </select>
            ) : (
              <input
                type="number"
                value={bulkValue}
                onChange={(e) => setBulkValue(e.target.value)}
                className="w-20 rounded border border-zinc-700 bg-black px-2 py-1 text-xs"
              />
            )}
            <button onClick={runBulk} className="rounded bg-electric px-3 py-1 font-bold text-white">
              Aplicar
            </button>
          </div>
        )}
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-800 bg-black uppercase tracking-wider text-zinc-400">
              <th className="p-3 w-8">
                <input
                  type="checkbox"
                  checked={products.length > 0 && selectedIds.length === products.length}
                  onChange={(e) =>
                    setSelectedIds(e.target.checked ? products.map((p) => p.id) : [])
                  }
                />
              </th>
              <th className="p-3">Produto</th>
              <th className="p-3">Categoria / Marca</th>
              {canSeeCosts && <th className="p-3">Custo (Privado)</th>}
              <th className="p-3">Preço Venda</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Estado</th>
              <th className="p-3 text-right">Acções</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {loading ? (
              <tr><td colSpan={8} className="p-8 text-center text-zinc-500">A carregar produtos...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={8} className="p-8 text-center text-zinc-500">Nenhum produto encontrado.</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-zinc-900/40">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(p.id)}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked ? [...prev, p.id] : prev.filter((x) => x !== p.id)
                        )
                      }
                    />
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images?.[0]?.url || "/images/products/laptop-asus-vivobook.png"}
                        alt={p.name}
                        className="h-10 w-10 rounded bg-silver object-contain p-0.5"
                      />
                      <div>
                        <p className="font-semibold text-white">{p.name}</p>
                        <p className="text-[11px] text-zinc-500">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-zinc-300">
                    <p>{p.category?.name || "—"}</p>
                    <p className="text-[11px] text-zinc-500">{p.brand?.name || "—"}</p>
                  </td>
                  {canSeeCosts && (
                    <td className="p-3 font-medium text-amber-300">
                      {formatKz(p.cost_price ?? 0)}
                    </td>
                  )}
                  <td className="p-3">
                    <p className="font-bold text-white">{formatKz(p.promo_price ?? p.sale_price)}</p>
                    {p.promo_price != null && (
                      <p className="text-[10px] text-zinc-500 line-through">{formatKz(p.sale_price)}</p>
                    )}
                  </td>
                  <td className="p-3">
                    <span
                      className={`font-bold ${
                        p.stock_quantity === 0
                          ? "text-red-400"
                          : p.stock_quantity <= p.min_stock
                            ? "text-amber-400"
                            : "text-emerald-400"
                      }`}
                    >
                      {p.stock_quantity} un.
                    </span>
                  </td>
                  <td className="p-3">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        p.status === "published"
                          ? "bg-emerald-950 text-emerald-300"
                          : p.status === "draft"
                            ? "bg-zinc-800 text-zinc-300"
                            : "bg-red-950 text-red-300"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/produto/${p.slug}`}
                        target="_blank"
                        title="Pré-visualizar"
                        className="rounded border border-zinc-800 p-1.5 text-zinc-400 hover:text-white"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        onClick={() => openEdit(p)}
                        title="Editar"
                        className="rounded border border-zinc-800 p-1.5 text-zinc-400 hover:text-electric"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDuplicate(p.id)}
                        title="Duplicar"
                        className="rounded border border-zinc-800 p-1.5 text-zinc-400 hover:text-white"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(p)}
                        title="Eliminar / Arquivar"
                        className="rounded border border-zinc-800 p-1.5 text-zinc-400 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-700 bg-obsidian p-6">
            <div className="mb-5 flex items-center justify-between border-b border-zinc-800 pb-3">
              <h2 className="font-display text-xl uppercase text-white">
                {editing ? `Editar: ${editing.name}` : "Novo Produto"}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-zinc-400">Nome do Produto *</label>
                  <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white" />
                </div>
                <div>
                  <label className="mb-1 block text-zinc-400">SKU *</label>
                  <input required value={sku} onChange={(e) => setSku(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="mb-1 block text-zinc-400">Estado de Publicação</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white">
                    <option value="published">Publicado</option>
                    <option value="draft">Rascunho</option>
                    <option value="archived">Arquivado</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-zinc-400">Categoria</label>
                  <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white">
                    <option value="">Sem categoria</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-zinc-400">Marca</label>
                  <select value={brandId} onChange={(e) => setBrandId(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white">
                    <option value="">Sem marca</option>
                    {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>

                {canSeeCosts && (
                  <div>
                    <label className="mb-1 block text-amber-300">Preço de Compra (Kz — Privado)</label>
                    <input type="number" min="0" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} className="w-full rounded-lg border border-amber-800/60 bg-black px-3 py-2 text-white" />
                  </div>
                )}
                <div>
                  <label className="mb-1 block text-zinc-400">Preço de Venda (Kz) *</label>
                  <input type="number" required min="0" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="mb-1 block text-zinc-400">Preço Promocional (Kz — opcional)</label>
                  <input type="number" min="0" value={promoPrice} onChange={(e) => setPromoPrice(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="mb-1 block text-zinc-400">Quantidade em Stock</label>
                  <input type="number" min="0" value={stockQty} onChange={(e) => setStockQty(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="mb-1 block text-zinc-400">Stock Mínimo (Alerta)</label>
                  <input type="number" min="0" value={minStock} onChange={(e) => setMinStock(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="mb-1 block text-zinc-400">Garantia</label>
                  <input value={warrantyText} onChange={(e) => setWarrantyText(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-zinc-400">Imagem Principal (Upload Supabase Storage ou URL)</label>
                <div className="flex flex-wrap gap-2 items-center">
                  <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="flex-1 rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
                  <label className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 font-semibold hover:border-electric">
                    {uploading ? "A carregar..." : "Carregar Imagem"}
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-zinc-400">Descrição Curta</label>
                <input value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
              </div>
              <div>
                <label className="mb-1 block text-zinc-400">Descrição Completa</label>
                <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white" />
              </div>

              {/* Specs */}
              <div className="space-y-2 rounded-xl border border-zinc-800 bg-black p-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-zinc-300 uppercase">Especificações Técnicas</span>
                  <button type="button" onClick={() => setSpecsList([...specsList, { key: "", value: "" }])} className="text-electric hover:underline">
                    + Adicionar Campo
                  </button>
                </div>
                {specsList.map((s, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={s.key}
                      onChange={(e) => {
                        const next = [...specsList];
                        next[i].key = e.target.value;
                        setSpecsList(next);
                      }}
                      placeholder="Ex: Processador"
                      className="w-1/3 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-white"
                    />
                    <input
                      value={s.value}
                      onChange={(e) => {
                        const next = [...specsList];
                        next[i].value = e.target.value;
                        setSpecsList(next);
                      }}
                      placeholder="Ex: Intel Core i7"
                      className="flex-1 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-white"
                    />
                    <button type="button" onClick={() => setSpecsList(specsList.filter((_, j) => j !== i))} className="text-red-400 px-1">×</button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} /> Destaque</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={isBestseller} onChange={(e) => setIsBestseller(e.target.checked)} /> Mais Vendido</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={isNew} onChange={(e) => setIsNew(e.target.checked)} /> Novidade</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={isPromo} onChange={(e) => setIsPromo(e.target.checked)} /> Promoção</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={allowBackorder} onChange={(e) => setAllowBackorder(e.target.checked)} /> Permitir Pré-encomenda sem stock</label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-zinc-700 px-4 py-2 font-semibold">Cancelar</button>
                <button type="submit" disabled={saving} className="rounded-lg bg-electric px-5 py-2 font-bold uppercase text-white">
                  {saving ? "A guardar..." : "Guardar Produto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CSV Import Modal */}
      {csvModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <form onSubmit={importCsv} className="w-full max-w-xl rounded-2xl border border-zinc-700 bg-obsidian p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg uppercase text-white">Importar Catálogo CSV</h2>
              <button type="button" onClick={() => setCsvModalOpen(false)}><X className="h-5 w-5 text-zinc-400" /></button>
            </div>
            <p className="text-xs text-zinc-400">
              Cole o conteúdo CSV com cabeçalho: <code>sku,name,sale_price,promo_price,cost_price,stock_quantity,min_stock,status,short_description</code>
            </p>
            <textarea
              required
              rows={7}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={'sku,name,sale_price,stock_quantity,status\nHF-NEW-01,"Rato Sem Fios Pro",18500,15,published'}
              className="w-full rounded-lg border border-zinc-800 bg-black p-3 font-mono text-xs text-white"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCsvModalOpen(false)} className="rounded-lg border border-zinc-700 px-4 py-2 text-xs">Cancelar</button>
              <button type="submit" className="rounded-lg bg-electric px-5 py-2 text-xs font-bold uppercase text-white">Importar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
