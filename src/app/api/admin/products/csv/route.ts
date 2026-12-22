import { NextRequest, NextResponse } from "next/server";
import { hasUserPermission, logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { slugify } from "@/lib/format";

export async function GET() {
  const auth = await requireApiPermission("products.view");
  if (auth.errorResponse) return auth.errorResponse;

  const admin = createAdminSupabase();
  const { data } = await admin
    .from("products")
    .select("sku, name, slug, sale_price, promo_price, stock_quantity, min_stock, status, short_description, categories(name), brands(name), product_costs(cost_price)")
    .is("deleted_at", null)
    .order("name");

  const canCosts = hasUserPermission(auth.user, "products.costs");
  const header = canCosts
    ? ["sku", "name", "category", "brand", "sale_price", "promo_price", "cost_price", "stock_quantity", "min_stock", "status", "short_description"]
    : ["sku", "name", "category", "brand", "sale_price", "promo_price", "stock_quantity", "min_stock", "status", "short_description"];

  const escapeCsv = (val: unknown) => `"${String(val ?? "").replace(/"/g, '""')}"`;

  const lines = [header.join(",")];
  for (const p of data || []) {
    const cat = Array.isArray(p.categories) ? p.categories[0]?.name : (p.categories as { name?: string } | null)?.name;
    const brand = Array.isArray(p.brands) ? p.brands[0]?.name : (p.brands as { name?: string } | null)?.name;
    const cost = Array.isArray(p.product_costs) ? p.product_costs[0]?.cost_price : (p.product_costs as { cost_price?: number } | null)?.cost_price;
    const row = canCosts
      ? [p.sku, p.name, cat, brand, p.sale_price, p.promo_price ?? "", cost ?? 0, p.stock_quantity, p.min_stock, p.status, p.short_description]
      : [p.sku, p.name, cat, brand, p.sale_price, p.promo_price ?? "", p.stock_quantity, p.min_stock, p.status, p.short_description];
    lines.push(row.map(escapeCsv).join(","));
  }

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="catalogo-hf-eletrico.csv"`,
    },
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiPermission("products.create");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { csv } = (await request.json()) as { csv: string };
    if (!csv || typeof csv !== "string") {
      return NextResponse.json({ error: "Conteúdo CSV inválido." }, { status: 400 });
    }

    const lines = csv
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      return NextResponse.json({ error: "O CSV deve conter cabeçalho e pelo menos uma linha." }, { status: 400 });
    }

    const parseLine = (line: string) => {
      const cells: string[] = [];
      let curr = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"' && line[i + 1] === '"') {
          curr += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = !inQuotes;
        } else if (ch === "," && !inQuotes) {
          cells.push(curr.trim());
          curr = "";
        } else {
          curr += ch;
        }
      }
      cells.push(curr.trim());
      return cells;
    };

    const headers = parseLine(lines[0]).map((h) => h.toLowerCase());
    const admin = createAdminSupabase();
    let imported = 0;

    for (const line of lines.slice(1)) {
      const vals = parseLine(line);
      const row = Object.fromEntries(headers.map((h, i) => [h, vals[i] ?? ""]));
      if (!row.name || !row.sku) continue;

      const salePrice = Number(row.sale_price || 0);
      const stockQty = Math.max(0, parseInt(row.stock_quantity || "0", 10) || 0);
      const { data: prod } = await admin
        .from("products")
        .upsert(
          {
            sku: row.sku,
            name: row.name,
            slug: slugify(row.name) + "-" + row.sku.toLowerCase().replace(/[^a-z0-9]/g, ""),
            sale_price: salePrice,
            promo_price: row.promo_price ? Number(row.promo_price) : null,
            stock_quantity: stockQty,
            min_stock: parseInt(row.min_stock || "5", 10) || 5,
            status: ["draft", "published", "archived"].includes(row.status) ? row.status : "draft",
            availability_status: stockQty > 0 ? "in_stock" : "out_of_stock",
            short_description: row.short_description || "",
            created_by: auth.user.id,
          },
          { onConflict: "sku" }
        )
        .select("id")
        .single();

      if (prod && row.cost_price) {
        await admin.from("product_costs").upsert({
          product_id: prod.id,
          cost_price: Number(row.cost_price || 0),
          updated_by: auth.user.id,
        });
      }
      imported++;
    }

    await logAudit({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "PRODUCTS_CSV_IMPORTED",
      entityType: "product",
      details: { imported },
    });

    return NextResponse.json({ ok: true, imported });
  } catch (err) {
    console.error("CSV import error:", err);
    return NextResponse.json({ error: "Erro ao importar CSV." }, { status: 500 });
  }
}
