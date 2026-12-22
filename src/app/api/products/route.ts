import { NextRequest, NextResponse } from "next/server";
import { getPublishedProducts } from "@/lib/store-data";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const result = await getPublishedProducts({
      q: sp.get("q") || undefined,
      categorySlug: sp.get("categoria") || undefined,
      brandSlug: sp.get("marca") || undefined,
      minPrice: sp.get("min") ? Number(sp.get("min")) : undefined,
      maxPrice: sp.get("max") ? Number(sp.get("max")) : undefined,
      availability: sp.get("disponibilidade") || undefined,
      promoOnly: sp.get("promo") === "true",
      featuredOnly: sp.get("destaque") === "true",
      bestsellerOnly: sp.get("mais_vendidos") === "true",
      newOnly: sp.get("novidades") === "true",
      sort: sp.get("ordenar") || undefined,
      limit: sp.get("limit") ? Math.min(Number(sp.get("limit")), 60) : 24,
      offset: sp.get("offset") ? Number(sp.get("offset")) : 0,
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json({ error: "Erro ao carregar catálogo." }, { status: 500 });
  }
}
