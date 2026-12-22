"use client";

import React from "react";
import Link from "next/link";
import { GitCompare, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatKz } from "@/lib/format";

export default function CompararPage() {
  const { compareProducts, removeCompare, addToCart } = useStore();

  const allSpecKeys = Array.from(
    new Set(compareProducts.flatMap((p) => Object.keys(p.specs || {})))
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <div className="border-b border-slate-200 bg-white px-4 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="text-lg font-extrabold tracking-tight text-slate-950">
            ← HF ELETRÓNICO
          </Link>
          <Link href="/loja" className="text-xs font-semibold text-[#0066FF] hover:underline">
            Adicionar Produtos
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
          Comparador de Equipamentos ({compareProducts.length}/4)
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Compare especificações técnicas, garantias e preços lado a lado antes de decidir.
        </p>

        {compareProducts.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white py-16 text-center px-4 shadow-sm">
            <GitCompare className="mx-auto mb-3 h-10 w-10 text-slate-300" />
            <p className="text-lg font-bold text-slate-900">Nenhum equipamento no comparador</p>
            <p className="mt-2 text-sm text-slate-500">
              Seleccione até 4 produtos na loja clicando no ícone de comparação.
            </p>
            <Link
              href="/loja"
              className="mt-5 inline-block rounded-full bg-[#0066FF] px-6 py-2.5 text-xs font-bold uppercase text-white hover:bg-[#0052CC]"
            >
              Ir para a Loja
            </Link>
          </div>
        ) : (
          <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC]">
                  <th className="w-48 p-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Característica
                  </th>
                  {compareProducts.map((p) => (
                    <th key={p.id} className="p-4 align-top">
                      <div className="space-y-3">
                        <div className="aspect-[4/3] w-40 rounded-xl border border-slate-200 bg-[#F6F7F9] p-2">
                          <img
                            src={p.images?.[0]?.url || "/images/products/laptop-asus-vivobook.png"}
                            alt={p.name}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <Link href={`/produto/${p.slug}`} className="block font-bold text-slate-900 hover:text-[#0066FF]">
                          {p.name}
                        </Link>
                        <p className="text-lg font-extrabold text-[#0066FF]">
                          {formatKz(p.promo_price ?? p.sale_price)}
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => addToCart(p, 1)}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-bold uppercase text-white hover:bg-[#0066FF]"
                          >
                            <ShoppingBag className="h-3 w-3" /> Comprar
                          </button>
                          <button
                            onClick={() => removeCompare(p.id)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:text-red-600"
                            aria-label="Remover"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-4 font-medium text-slate-500">Marca</td>
                  {compareProducts.map((p) => (
                    <td key={p.id} className="p-4 font-medium text-slate-900">{p.brand?.name || "—"}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-500">Disponibilidade</td>
                  {compareProducts.map((p) => (
                    <td key={p.id} className="p-4 text-slate-800">
                      {p.stock_quantity > 0
                        ? `Em stock (${p.stock_quantity})`
                        : p.allow_backorder
                          ? "Sob consulta"
                          : "Esgotado"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-500">Garantia</td>
                  {compareProducts.map((p) => (
                    <td key={p.id} className="p-4 text-slate-800">{p.warranty_text || "—"}</td>
                  ))}
                </tr>
                {allSpecKeys.map((key) => (
                  <tr key={key}>
                    <td className="p-4 font-medium text-slate-500">{key.replace(/_/g, " ")}</td>
                    {compareProducts.map((p) => (
                      <td key={p.id} className="p-4 text-slate-800">
                        {p.specs?.[key] || "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
