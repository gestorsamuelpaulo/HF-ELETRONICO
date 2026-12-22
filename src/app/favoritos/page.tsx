"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/store/ProductCard";

export default function FavoritosPage() {
  const { wishlistIds } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products?limit=60")
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .finally(() => setLoading(false));
  }, []);

  const favProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <div className="border-b border-slate-200 bg-white px-4 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="text-lg font-extrabold tracking-tight text-slate-950">
            ← HF ELETRÓNICO
          </Link>
          <Link href="/loja" className="text-xs font-semibold text-[#0066FF] hover:underline">
            Explorar Catálogo
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
          Meus Favoritos ({favProducts.length})
        </h1>

        {loading ? (
          <p className="mt-8 text-slate-500">A carregar favoritos...</p>
        ) : favProducts.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white py-16 text-center px-4 shadow-sm">
            <Heart className="mx-auto mb-3 h-10 w-10 text-slate-300" />
            <p className="text-lg font-bold text-slate-900">Sem produtos guardados</p>
            <p className="mt-2 text-sm text-slate-500">
              Clique no ícone de coração em qualquer equipamento para guardá-lo aqui.
            </p>
            <Link
              href="/loja"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0066FF] px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-[#0052CC]"
            >
              Ver Produtos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {favProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
