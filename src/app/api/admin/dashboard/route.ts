import { NextRequest, NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const auth = await requireApiPermission("dashboard.view");
  if (auth.errorResponse) return auth.errorResponse;

  const period = request.nextUrl.searchParams.get("period") || "30d";
  const includeDemo = request.nextUrl.searchParams.get("include_demo") === "true";

  const now = new Date();
  let startDate: string | null = null;
  if (period === "7d") startDate = new Date(now.getTime() - 7 * 86400000).toISOString();
  else if (period === "30d") startDate = new Date(now.getTime() - 30 * 86400000).toISOString();
  else if (period === "90d") startDate = new Date(now.getTime() - 90 * 86400000).toISOString();

  const admin = createAdminSupabase();

  let ordersQ = admin
    .from("orders")
    .select("id, order_number, status, payment_status, total, discount_amount, is_demo, created_at, order_items(product_id, product_name, quantity, line_total, products(category_id, categories(name)))");
  if (!includeDemo) ordersQ = ordersQ.eq("is_demo", false);
  if (startDate) ordersQ = ordersQ.gte("created_at", startDate);

  const [
    { data: orders },
    { data: products },
    { count: customersCount },
    { count: pendingPayments },
    { count: pendingReviews },
    { count: newMessages },
    { data: notifications },
    { data: coupons },
  ] = await Promise.all([
    ordersQ,
    (() => {
      let query = admin.from("products").select("id, name, sku, stock_quantity, min_stock, status, availability_status, sales_count").is("deleted_at", null);
      if (!includeDemo) query = query.eq("is_demo", false);
      return query;
    })(),
    (() => {
      let query = admin.from("customers").select("id", { count: "exact", head: true });
      if (!includeDemo) query = query.eq("is_demo", false);
      return query;
    })(),
    (() => {
      let query = admin.from("payments").select("id, orders!inner(is_demo)", { count: "exact", head: true }).in("status", ["pending", "submitted"]);
      if (!includeDemo) query = query.eq("orders.is_demo", false);
      return query;
    })(),
    admin.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending"),
    admin.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "new"),
    admin.from("notifications").select("*").eq("audience", "staff").order("created_at", { ascending: false }).limit(12),
    admin.from("coupons").select("code, name, usage_count, is_active").order("usage_count", { ascending: false }).limit(5),
  ]);

  const validOrders = (orders || []).filter((o) => !["cancelled", "returned"].includes(o.status));
  const totalSales = validOrders.reduce((acc, o) => acc + Number(o.total || 0), 0);
  const demoOrdersCount = (orders || []).filter((o) => o.is_demo).length;

  const statusCounts: Record<string, number> = {};
  for (const o of orders || []) {
    statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
  }

  // Daily sales series
  const dailyMap = new Map<string, number>();
  for (const o of validOrders) {
    const day = o.created_at.slice(0, 10);
    dailyMap.set(day, (dailyMap.get(day) || 0) + Number(o.total || 0));
  }
  const dailySales = Array.from(dailyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, total]) => ({ date, total }));

  // Revenue by category & top products
  const categoryRevenueMap = new Map<string, number>();
  const topProdMap = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const o of validOrders) {
    const items = Array.isArray(o.order_items) ? o.order_items : [];
    for (const it of items) {
      const prevP = topProdMap.get(it.product_name) || { name: it.product_name, qty: 0, revenue: 0 };
      prevP.qty += Number(it.quantity || 0);
      prevP.revenue += Number(it.line_total || 0);
      topProdMap.set(it.product_name, prevP);

      const prodObj = Array.isArray(it.products) ? it.products[0] : it.products;
      const catObj = prodObj ? (Array.isArray(prodObj.categories) ? prodObj.categories[0] : prodObj.categories) : null;
      const catName = catObj?.name || "Outros";
      categoryRevenueMap.set(catName, (categoryRevenueMap.get(catName) || 0) + Number(it.line_total || 0));
    }
  }

  const allProds = products || [];
  const activeProducts = allProds.filter((p) => p.status === "published").length;
  const lowStockProducts = allProds.filter((p) => p.stock_quantity > 0 && p.stock_quantity <= p.min_stock);
  const outOfStockProducts = allProds.filter((p) => p.stock_quantity === 0);

  return NextResponse.json({
    kpis: {
      total_sales: totalSales,
      orders_count: (orders || []).length,
      valid_orders_count: validOrders.length,
      active_products: activeProducts,
      customers_count: customersCount || 0,
      has_demo_data: demoOrdersCount > 0,
    },
    alerts: {
      low_stock: lowStockProducts,
      out_of_stock: outOfStockProducts,
      pending_orders: (statusCounts.pending || 0) + (statusCounts.awaiting_payment || 0),
      pending_payments: pendingPayments ?? 0,
      pending_reviews: pendingReviews ?? 0,
      new_messages: newMessages ?? 0,
    },
    charts: {
      daily_sales: dailySales,
      orders_by_status: Object.entries(statusCounts).map(([status, count]) => ({ status, count })),
      revenue_by_category: Array.from(categoryRevenueMap.entries()).map(([category, revenue]) => ({ category, revenue })),
      top_products: Array.from(topProdMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 6),
      coupons: coupons || [],
    },
    notifications: notifications || [],
  });
}
