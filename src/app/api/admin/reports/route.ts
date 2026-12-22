import { NextRequest, NextResponse } from "next/server";
import { hasUserPermission, logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const auth = await requireApiPermission("reports.view");
  if (auth.errorResponse) return auth.errorResponse;

  const sp = request.nextUrl.searchParams;
  const includeDemo = sp.get("include_demo") === "true";
  const from = sp.get("from");
  const to = sp.get("to");

  const admin = createAdminSupabase();
  let ordersQ = admin
    .from("orders")
    .select("id, order_number, customer_id, status, payment_status, subtotal, discount_amount, shipping_cost, total, is_demo, created_at, order_items(product_id, product_name, quantity, unit_price, unit_cost, line_total, products(categories(name)))");
  if (!includeDemo) ordersQ = ordersQ.eq("is_demo", false);
  if (from) ordersQ = ordersQ.gte("created_at", `${from}T00:00:00.000Z`);
  if (to) ordersQ = ordersQ.lte("created_at", `${to}T23:59:59.999Z`);

  let expQ = admin.from("expenses").select("*").order("expense_date", { ascending: false });
  if (from) expQ = expQ.gte("expense_date", from);
  if (to) expQ = expQ.lte("expense_date", to);

  const [{ data: orders }, { data: products }, { data: expenses }, { data: customers }] = await Promise.all([
    ordersQ,
    (() => {
      let query = admin.from("products").select("id, name, sku, stock_quantity, min_stock, sales_count, sale_price, product_costs(cost_price)").is("deleted_at", null);
      if (!includeDemo) query = query.eq("is_demo", false);
      return query;
    })(),
    expQ,
    admin.from("customers").select("id, full_name, total_orders, total_spent, is_demo"),
  ]);

  const allOrders = orders || [];
  const cancelledOrders = allOrders.filter((o) => ["cancelled", "returned"].includes(o.status));
  const validOrders = allOrders.filter((o) => !["cancelled", "returned"].includes(o.status));

  const grossRevenue = validOrders.reduce((acc, o) => acc + Number(o.subtotal || 0), 0);
  const totalDiscounts = validOrders.reduce((acc, o) => acc + Number(o.discount_amount || 0), 0);
  const cancelledAmount = cancelledOrders.reduce((acc, o) => acc + Number(o.total || 0), 0);
  const operationalRevenue = validOrders.reduce((acc, o) => acc + Number(o.total || 0), 0);
  const avgOrderValue = validOrders.length > 0 ? operationalRevenue / validOrders.length : 0;

  let totalCogs = 0;
  const prodPerformance = new Map<string, { name: string; qty: number; revenue: number; cost: number }>();
  const categorySales = new Map<string, { category: string; qty: number; revenue: number }>();

  for (const o of validOrders) {
    const items = Array.isArray(o.order_items) ? o.order_items : [];
    for (const it of items) {
      const qty = Number(it.quantity || 0);
      const rev = Number(it.line_total || 0);
      const cost = Number(it.unit_cost || 0) * qty;
      totalCogs += cost;

      const prev = prodPerformance.get(it.product_name) || { name: it.product_name, qty: 0, revenue: 0, cost: 0 };
      prev.qty += qty;
      prev.revenue += rev;
      prev.cost += cost;
      prodPerformance.set(it.product_name, prev);

      const pObj = Array.isArray(it.products) ? it.products[0] : it.products;
      const cObj = pObj ? (Array.isArray(pObj.categories) ? pObj.categories[0] : pObj.categories) : null;
      const catName = cObj?.name || "Sem Categoria";
      const prevCat = categorySales.get(catName) || { category: catName, qty: 0, revenue: 0 };
      prevCat.qty += qty;
      prevCat.revenue += rev;
      categorySales.set(catName, prevCat);
    }
  }

  const totalExpenses = (expenses || []).reduce((acc, e) => acc + Number(e.amount || 0), 0);
  const grossProfit = operationalRevenue - totalCogs;
  const netProfit = grossProfit - totalExpenses;

  const canFinancial = hasUserPermission(auth.user, "reports.financial");

  const invProducts = products || [];
  const inventoryValueAtCost = invProducts.reduce((acc, p) => {
    const cObj = Array.isArray(p.product_costs) ? p.product_costs[0] : p.product_costs;
    return acc + Number(p.stock_quantity || 0) * Number(cObj?.cost_price ?? 0);
  }, 0);

  const recurringCustomers = (customers || []).filter((c) => c.total_orders > 1 && (includeDemo || !c.is_demo)).length;

  return NextResponse.json({
    can_financial: canFinancial,
    summary: {
      orders_total: allOrders.length,
      valid_orders: validOrders.length,
      cancelled_orders: cancelledOrders.length,
      gross_revenue: grossRevenue,
      total_discounts: totalDiscounts,
      cancelled_amount: cancelledAmount,
      operational_revenue: operationalRevenue,
      average_order_value: avgOrderValue,
      recurring_customers: recurringCustomers,
      ...(canFinancial
        ? {
            total_cogs: totalCogs,
            gross_profit: grossProfit,
            total_expenses: totalExpenses,
            net_profit: netProfit,
            inventory_value_at_cost: inventoryValueAtCost,
          }
        : {}),
    },
    products_ranking: Array.from(prodPerformance.values()).sort((a, b) => b.revenue - a.revenue),
    categories_breakdown: Array.from(categorySales.values()).sort((a, b) => b.revenue - a.revenue),
    inventory_summary: {
      total_units: invProducts.reduce((acc, p) => acc + Number(p.stock_quantity || 0), 0),
      out_of_stock: invProducts.filter((p) => p.stock_quantity === 0).length,
      low_stock: invProducts.filter((p) => p.stock_quantity > 0 && p.stock_quantity <= p.min_stock).length,
    },
    expenses: canFinancial ? expenses || [] : [],
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiPermission("expenses.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const body = await request.json();

  if (!body.title || body.amount == null) {
    return NextResponse.json({ error: "Título e valor são obrigatórios." }, { status: 400 });
  }

  const admin = createAdminSupabase();
  const { data, error } = await admin
    .from("expenses")
    .insert({
      title: body.title,
      category: body.category || "Operacional",
      amount: Number(body.amount),
      expense_date: body.expense_date || new Date().toISOString().slice(0, 10),
      notes: body.notes || "",
      created_by: auth.user.id,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "EXPENSE_CREATED", entityType: "expense", entityId: data.id, details: { title: data.title, amount: data.amount } });
  return NextResponse.json({ expense: data }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiPermission("expenses.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });

  const admin = createAdminSupabase();
  const { error } = await admin.from("expenses").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
