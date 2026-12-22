import { NextRequest, NextResponse } from "next/server";
import { hasUserPermission, logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await requireApiPermission(["settings.manage", "audit.view", "dashboard.view"]);
  if (auth.errorResponse) return auth.errorResponse;

  const admin = createAdminSupabase();
  const canAudit = hasUserPermission(auth.user, "audit.view");

  const [{ data: settings }, { data: notifications }, { data: logs }] = await Promise.all([
    admin.from("settings").select("*").order("key"),
    admin.from("notifications").select("*").eq("audience", "staff").order("created_at", { ascending: false }).limit(30),
    canAudit
      ? admin.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(100)
      : Promise.resolve({ data: [] }),
  ]);

  return NextResponse.json({
    settings: settings || [],
    notifications: notifications || [],
    audit_logs: logs || [],
    can_manage_settings: hasUserPermission(auth.user, "settings.manage"),
    can_view_audit: canAudit,
  });
}

export async function PUT(request: NextRequest) {
  const auth = await requireApiPermission("settings.manage");
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  if (!body.key || body.value === undefined) {
    return NextResponse.json({ error: "Chave e valor obrigatórios." }, { status: 400 });
  }

  const admin = createAdminSupabase();
  const { error } = await admin
    .from("settings")
    .update({
      value: body.value,
      updated_by: auth.user.id,
      updated_at: new Date().toISOString(),
    })
    .eq("key", body.key);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAudit({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "SETTING_UPDATED",
    entityType: "setting",
    entityId: body.key,
    details: { key: body.key },
  });

  return NextResponse.json({ ok: true });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const admin = createAdminSupabase();

  if (body.action === "mark_notifications_read") {
    const auth = await requireApiPermission("dashboard.view");
    if (auth.errorResponse) return auth.errorResponse;
    await admin.from("notifications").update({ is_read: true }).eq("audience", "staff");
    return NextResponse.json({ ok: true });
  }

  if (body.action === "purge_demo_orders") {
    const auth = await requireApiPermission("settings.manage");
    if (auth.errorResponse) return auth.errorResponse;
    await admin.from("orders").delete().eq("is_demo", true);
    await admin.from("customers").delete().eq("is_demo", true);
    await logAudit({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "DEMO_ORDERS_PURGED",
      entityType: "system",
      details: { message: "Registos de demonstração removidos pelo administrador." },
    });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Acção inválida." }, { status: 400 });
}
