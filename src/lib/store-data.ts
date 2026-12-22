import { createAdminSupabase } from "@/lib/supabase/admin";
import type {
  Banner,
  BlogCategory,
  BlogPost,
  Brand,
  Category,
  Product,
  StoreSettings,
} from "@/lib/types";

const DEFAULT_SETTINGS: StoreSettings = {
  store_identity: {
    store_name: "HF ELETRÓNICO",
    brand_display_name: "HF ELETRÓNICO",
    tagline: "Loja de Computadores & Tecnologia Profissional",
    logo_url: "/images/hf-logo.png",
    promo_bar_text: "Entregas em Cabinda • Pagamento à entrega • Garantia oficial e assistência directa • Bairro 1.º de Maio, Cabinda",
  },
  store_contacts: {
    phone_primary: "+244 940 085 829",
    phone_secondary: "+244 941 936 586",
    whatsapp_primary: "244940085829",
    whatsapp_secondary: "244941936586",
    email: "hf.eletronico7@gmail.com",
    location: "Bairro 1.º de Maio, Cabinda, Angola",
    business_hours: "Seg a Sáb: 08h30 – 18h00",
    social: { facebook: "", instagram: "", linkedin: "" },
  },
  commerce_config: {
    currency_symbol: "Kz",
    currency_code: "AOA",
    delivery_methods: {
      store_pickup: { enabled: true, label: "Levantamento na Loja (Bairro 1.º de Maio, Cabinda)", cost: 0 },
      home_delivery: {
        enabled: true,
        // Entregas apenas em Cabinda.
        label: "Entrega ao Domicílio (apenas Cabinda)",
        default_cost_cabinda: 3500,
        default_cost_luanda: 3500,
        default_cost_provinces: 3500,
        free_over: 450000,
      },
    },
    // Pagamento apenas à entrega (em Cabinda). Os restantes métodos ficam
    // desactivados por predefinição; o servidor só aceita cash_on_delivery.
    payment_methods: {
      bank_transfer: {
        enabled: false,
        label: "Transferência Bancária (IBAN)",
        instructions: "Método indisponível: o pagamento é feito apenas à entrega.",
      },
      multicaixa_express: {
        enabled: false,
        label: "Multicaixa Express (Sob confirmação)",
        instructions: "Método indisponível: o pagamento é feito apenas à entrega.",
      },
      cash_on_delivery: {
        enabled: true,
        label: "Pagamento à Entrega (apenas Cabinda)",
        instructions:
          "Pague apenas quando receber o produto, em Cabinda (entrega ao domicílio ou levantamento na loja). Sem pagamentos antecipados.",
      },
      store_payment: {
        enabled: false,
        label: "Pagamento no Levantamento em Loja",
        instructions: "Use o Pagamento à Entrega ao levantar o produto na loja.",
      },
    },
    stock_policy: "deduct_on_order",
  },
  store_advantages: [],
};

// Always map strictly public product fields (never include private cost_price)
function mapPublicProduct(row: Record<string, unknown>): Product {
  const images = Array.isArray(row.product_images)
    ? [...row.product_images].sort((a, b) => (a.is_primary === b.is_primary ? a.sort_order - b.sort_order : a.is_primary ? -1 : 1))
    : [];

  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    sku: String(row.sku),
    short_description: String(row.short_description || ""),
    description: String(row.description || ""),
    category_id: (row.category_id as string) || null,
    brand_id: (row.brand_id as string) || null,
    category: (Array.isArray(row.categories) ? row.categories[0] : row.categories) as Category | null,
    brand: (Array.isArray(row.brands) ? row.brands[0] : row.brands) as Brand | null,
    sale_price: Number(row.sale_price),
    promo_price: row.promo_price != null ? Number(row.promo_price) : null,
    stock_quantity: Number(row.stock_quantity || 0),
    min_stock: Number(row.min_stock || 0),
    allow_backorder: Boolean(row.allow_backorder),
    status: (row.status as Product["status"]) || "published",
    availability_status: (row.availability_status as Product["availability_status"]) || "in_stock",
    is_featured: Boolean(row.is_featured),
    is_bestseller: Boolean(row.is_bestseller),
    is_new: Boolean(row.is_new),
    is_promo: Boolean(row.is_promo),
    is_demo: Boolean(row.is_demo),
    warranty_months: row.warranty_months != null ? Number(row.warranty_months) : null,
    warranty_text: (row.warranty_text as string) || null,
    weight_kg: row.weight_kg != null ? Number(row.weight_kg) : null,
    dimensions: (row.dimensions as string) || null,
    specs: (row.specs as Record<string, string>) || {},
    meta_title: (row.meta_title as string) || null,
    meta_description: (row.meta_description as string) || null,
    sales_count: Number(row.sales_count || 0),
    views_count: Number(row.views_count || 0),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    images,
  };
}

export async function getPublicSettings(): Promise<StoreSettings> {
  const supabase = createAdminSupabase();
  const { data } = await supabase
    .from("settings")
    .select("key, value")
    .eq("is_public", true);

  const map = Object.fromEntries((data || []).map((r) => [r.key, r.value]));
  return {
    store_identity: { ...DEFAULT_SETTINGS.store_identity, ...(map.store_identity || {}) },
    store_contacts: { ...DEFAULT_SETTINGS.store_contacts, ...(map.store_contacts || {}) },
    commerce_config: { ...DEFAULT_SETTINGS.commerce_config, ...(map.commerce_config || {}) },
    store_advantages: Array.isArray(map.store_advantages) ? map.store_advantages : DEFAULT_SETTINGS.store_advantages,
  };
}

export async function getPublicCategories(): Promise<Category[]> {
  const supabase = createAdminSupabase();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  return (data || []) as Category[];
}

export async function getPublicBrands(): Promise<Brand[]> {
  const supabase = createAdminSupabase();
  const { data } = await supabase
    .from("brands")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  return (data || []) as Brand[];
}

export async function getPublicBanners(): Promise<Banner[]> {
  const supabase = createAdminSupabase();
  const { data } = await supabase
    .from("banners")
    .select("*")
    .eq("is_active", true)
    .eq("position", "hero")
    .order("sort_order", { ascending: true });
  return (data || []) as Banner[];
}

export async function getPublishedProducts(filters?: {
  q?: string;
  categorySlug?: string;
  brandSlug?: string;
  minPrice?: number;
  maxPrice?: number;
  availability?: string;
  promoOnly?: boolean;
  featuredOnly?: boolean;
  bestsellerOnly?: boolean;
  newOnly?: boolean;
  sort?: string;
  limit?: number;
  offset?: number;
}): Promise<{ products: Product[]; total: number }> {
  const supabase = createAdminSupabase();
  let query = supabase
    .from("products")
    .select(
      "id, name, slug, sku, short_description, description, category_id, brand_id, sale_price, promo_price, stock_quantity, min_stock, allow_backorder, status, availability_status, is_featured, is_bestseller, is_new, is_promo, is_demo, warranty_months, warranty_text, weight_kg, dimensions, specs, meta_title, meta_description, sales_count, views_count, created_at, updated_at, categories(id, name, slug), brands(id, name, slug), product_images(id, product_id, url, alt_text, sort_order, is_primary)",
      { count: "exact" }
    )
    .eq("status", "published")
    .is("deleted_at", null);

  if (filters?.q) {
    // Strip PostgREST filter metacharacters before interpolating into an OR expression.
    const clean = filters.q.trim().replace(/[%_,().\\"']/g, "").slice(0, 100);
    if (clean) {
      const [categoryMatches, brandMatches] = await Promise.all([
        supabase.from("categories").select("id").ilike("name", `%${clean}%`).eq("is_active", true).limit(50),
        supabase.from("brands").select("id").ilike("name", `%${clean}%`).eq("is_active", true).limit(50),
      ]);
      const clauses = [`name.ilike.%${clean}%`, `short_description.ilike.%${clean}%`, `sku.ilike.%${clean}%`];
      const categoryIds = (categoryMatches.data || []).map((x) => x.id);
      const brandIds = (brandMatches.data || []).map((x) => x.id);
      if (categoryIds.length) clauses.push(`category_id.in.(${categoryIds.join(",")})`);
      if (brandIds.length) clauses.push(`brand_id.in.(${brandIds.join(",")})`);
      query = query.or(clauses.join(","));
    }
  }

  if (filters?.categorySlug) {
    const { data: cat } = await supabase.from("categories").select("id").eq("slug", filters.categorySlug).maybeSingle();
    if (cat) query = query.eq("category_id", cat.id);
  }

  if (filters?.brandSlug) {
    const { data: brand } = await supabase.from("brands").select("id").eq("slug", filters.brandSlug).maybeSingle();
    if (brand) query = query.eq("brand_id", brand.id);
  }

  if (filters?.minPrice != null && !Number.isNaN(filters.minPrice)) {
    query = query.gte("sale_price", filters.minPrice);
  }
  if (filters?.maxPrice != null && !Number.isNaN(filters.maxPrice)) {
    query = query.lte("sale_price", filters.maxPrice);
  }
  if (filters?.availability && ["in_stock", "out_of_stock", "on_order"].includes(filters.availability)) {
    query = query.eq("availability_status", filters.availability);
  }
  if (filters?.promoOnly) query = query.eq("is_promo", true);
  if (filters?.featuredOnly) query = query.eq("is_featured", true);
  if (filters?.bestsellerOnly) query = query.eq("is_bestseller", true);
  if (filters?.newOnly) query = query.eq("is_new", true);

  switch (filters?.sort) {
    case "price_asc":
      query = query.order("sale_price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("sale_price", { ascending: false });
      break;
    case "bestsellers":
      query = query.order("sales_count", { ascending: false });
      break;
    case "popular":
      query = query.order("views_count", { ascending: false });
      break;
    case "discount":
      query = query.order("is_promo", { ascending: false }).order("promo_price", { ascending: true });
      break;
    default:
      query = query.order("created_at", { ascending: false });
      break;
  }

  const limit = filters?.limit ?? 24;
  const offset = filters?.offset ?? 0;
  query = query.range(offset, offset + limit - 1);

  const { data, count } = await query;
  return {
    products: (data || []).map((r) => mapPublicProduct(r as unknown as Record<string, unknown>)),
    total: count ?? 0,
  };
}

export async function getProductBySlug(slug: string): Promise<{
  product: Product | null;
  related: Product[];
  reviews: Array<{
    id: string;
    customer_name: string;
    rating: number;
    title: string;
    comment: string;
    is_verified_purchase: boolean;
    created_at: string;
  }>;
}> {
  const supabase = createAdminSupabase();
  const { data } = await supabase
    .from("products")
    .select(
      "id, name, slug, sku, short_description, description, category_id, brand_id, sale_price, promo_price, stock_quantity, min_stock, allow_backorder, status, availability_status, is_featured, is_bestseller, is_new, is_promo, is_demo, warranty_months, warranty_text, weight_kg, dimensions, specs, meta_title, meta_description, sales_count, views_count, created_at, updated_at, categories(id, name, slug), brands(id, name, slug), product_images(id, product_id, url, alt_text, sort_order, is_primary)"
    )
    .eq("slug", slug)
    .eq("status", "published")
    .is("deleted_at", null)
    .maybeSingle();

  if (!data) {
    return { product: null, related: [], reviews: [] };
  }

  // Increment views count non-blocking
  supabase
    .from("products")
    .update({ views_count: (data.views_count || 0) + 1 })
    .eq("id", data.id)
    .then(() => {});

  const product = mapPublicProduct(data as unknown as Record<string, unknown>);

  const [{ data: relatedRows }, { data: reviewRows }] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, name, slug, sku, short_description, description, category_id, brand_id, sale_price, promo_price, stock_quantity, min_stock, allow_backorder, status, availability_status, is_featured, is_bestseller, is_new, is_promo, is_demo, warranty_months, warranty_text, weight_kg, dimensions, specs, meta_title, meta_description, sales_count, views_count, created_at, updated_at, categories(id, name, slug), brands(id, name, slug), product_images(id, product_id, url, alt_text, sort_order, is_primary)"
      )
      .eq("status", "published")
        .is("deleted_at", null)
      .neq("id", product.id)
      .or(`category_id.eq.${product.category_id},brand_id.eq.${product.brand_id}`)
      .limit(4),
    supabase
      .from("reviews")
      .select("id, customer_name, rating, title, comment, is_verified_purchase, created_at")
      .eq("product_id", product.id)
      .eq("status", "approved")
      .order("created_at", { ascending: false }),
  ]);

  return {
    product,
    related: (relatedRows || []).map((r) => mapPublicProduct(r as unknown as Record<string, unknown>)),
    reviews: product.is_demo ? [] : reviewRows || [],
  };
}

export async function getPublishedBlogPosts(filters?: {
  categorySlug?: string;
  q?: string;
  limit?: number;
}): Promise<{ posts: BlogPost[]; categories: BlogCategory[] }> {
  const supabase = createAdminSupabase();
  const [{ data: cats }, { data: catMatch }] = await Promise.all([
    supabase.from("blog_categories").select("*").eq("is_active", true).order("sort_order", { ascending: true }),
    filters?.categorySlug
      ? supabase.from("blog_categories").select("id").eq("slug", filters.categorySlug).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  let query = supabase
    .from("blog_posts")
    .select("*, blog_categories(*), blog_authors(*)")
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false });

  if (catMatch?.id) query = query.eq("category_id", catMatch.id);
  if (filters?.q) {
    const clean = filters.q.trim().replace(/[%_]/g, "");
    if (clean) query = query.or(`title.ilike.%${clean}%,excerpt.ilike.%${clean}%`);
  }
  if (filters?.limit) query = query.limit(filters.limit);

  const { data: posts } = await query;
  const mapped: BlogPost[] = (posts || []).map((p) => ({
    ...p,
    category: Array.isArray(p.blog_categories) ? p.blog_categories[0] : p.blog_categories,
    author: Array.isArray(p.blog_authors) ? p.blog_authors[0] : p.blog_authors,
  }));

  return { posts: mapped, categories: (cats || []) as BlogCategory[] };
}

export async function getCmsPage(slug: string) {
  const supabase = createAdminSupabase();
  const { data } = await supabase
    .from("cms_pages")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  return data;
}
