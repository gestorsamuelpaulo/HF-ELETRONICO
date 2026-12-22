import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { StoreLayout } from "@/components/store/StoreLayout";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";
import { getProductBySlug, getPublicSettings } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getProductBySlug(slug);
  if (!product) return { title: "Produto não encontrado" };
  return {
    title: product.is_demo ? `${product.name} (demonstração)` : product.meta_title || product.name,
    ...(product.is_demo ? { robots: { index: false, follow: false } } : {}),
    description: product.meta_description || product.short_description,
    openGraph: {
      title: product.name,
      description: product.short_description,
      images: product.images?.[0]?.url ? [product.images[0].url] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ product, related, reviews }, settings] = await Promise.all([
    getProductBySlug(slug),
    getPublicSettings(),
  ]);

  if (!product) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.short_description,
    image: product.images?.map((i) => i.url) || [],
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: "AOA",
      price: product.promo_price ?? product.sale_price,
      availability:
        product.stock_quantity > 0
          ? "https://schema.org/InStock"
          : product.allow_backorder
            ? "https://schema.org/PreOrder"
            : "https://schema.org/OutOfStock",
    },
  };

  return (
    <StoreLayout>
      {!product.is_demo && <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />}
      <ProductDetailClient
        product={product}
        related={related}
        reviews={reviews}
        whatsappNumber={settings.store_contacts.whatsapp_primary}
      />
    </StoreLayout>
  );
}
