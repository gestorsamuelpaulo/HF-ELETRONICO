import type { MetadataRoute } from "next";
import { createAdminSupabase } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const admin = createAdminSupabase();

  const [{ data: products }, { data: posts }] = await Promise.all([
    admin.from("products").select("slug, updated_at").eq("status", "published").is("deleted_at", null),
    admin.from("blog_posts").select("slug, updated_at").eq("status", "published"),
  ]);

  const staticRoutes = ["", "/loja", "/comparar", "/blog", "/sobre", "/contactos", "/faq", "/privacidade", "/termos", "/devolucoes", "/acompanhar"].map(
    (route) => ({
      url: `${base}${route}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1.0 : 0.8,
    })
  );

  const productRoutes = (products || []).map((p) => ({
    url: `${base}/produto/${p.slug}`,
    lastModified: new Date(p.updated_at),
    changeFrequency: "daily" as const,
    priority: 0.9,
  }));

  const blogRoutes = (posts || []).map((p) => ({
    url: `${base}/blog/${p.slug}`,
    lastModified: new Date(p.updated_at),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...productRoutes, ...blogRoutes];
}
