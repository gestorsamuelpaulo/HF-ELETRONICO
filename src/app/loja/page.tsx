import React, { Suspense } from "react";
import type { Metadata } from "next";
import { StoreLayout } from "@/components/store/StoreLayout";
import { CatalogClient } from "@/components/store/CatalogClient";
import {
  getPublicBrands,
  getPublicCategories,
  getPublicSettings,
  getPublishedProducts,
} from "@/lib/store-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Loja e Catálogo de Produtos",
  description:
    "Explore computadores portáteis, desktops, impressoras, monitores, tablets e acessórios em Angola com preços em Kwanzas (Kz).",
};

export default async function LojaPage() {
  const [productsRes, categories, brands, settings] = await Promise.all([
    getPublishedProducts({ limit: 100 }),
    getPublicCategories(),
    getPublicBrands(),
    getPublicSettings(),
  ]);

  return (
    <StoreLayout>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-zinc-400">A carregar catálogo...</div>}>
        <CatalogClient
          initialProducts={productsRes.products}
          categories={categories}
          brands={brands}
          whatsappNumber={settings.store_contacts.whatsapp_primary}
        />
      </Suspense>
    </StoreLayout>
  );
}
