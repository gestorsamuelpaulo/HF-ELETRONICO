import { NextRequest, NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const auth = await requireApiPermission("orders.view");
  if (auth.errorResponse) return auth.errorResponse;

  const sp = request.nextUrl.searchParams;
  const status = sp.get("status");
  const q = sp.get("q")?.trim();

  const admin = createAdminSupabase();
  let query = admin
    .from("orders")
    .select(
      "*, customers(id, full_name, email, phone, whatsapp), order_items(*), payments(*), order_status_history(*)"
    )
    .order("created_at", { ascending: false });

  if (status && status !== "all") query = query.eq("status", status);
  if (q) {
    const clean = q.replace(/[%_]/g, "");
    query = query.or(`order_number.ilike.%${clean}%,coupon_code.ilike.%${clean}%`);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const mapped = (data || []).map((o) => ({
    ...o,
    customer: Array.isArray(o.customers) ? o.customers[0] : o.customers,
    items: o.order_items || [],
    payments: o.payments || [],
    history: [...(o.order_status_history || [])].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    ),
  }));

  return NextResponse.json({ orders: mapped });
}
