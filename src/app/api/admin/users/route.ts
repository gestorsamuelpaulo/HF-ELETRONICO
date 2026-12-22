import { NextRequest, NextResponse } from "next/server";
import { hasUserPermission, logAudit, requireApiPermission } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await requireApiPermission("users.view");
  if (auth.errorResponse) return auth.errorResponse;

  const admin = createAdminSupabase();
  const [{ data: users }, { data: roles }, { data: permissions }, { data: rolePerms }, { data: userPerms }] =
    await Promise.all([
      admin.from("profiles").select("*, roles(id, slug, name)").order("created_at", { ascending: false }),
      admin.from("roles").select("*").order("name"),
      admin.from("permissions").select("*").order("module, code"),
      admin.from("role_permissions").select("*"),
      admin.from("user_permissions").select("*"),
    ]);

  return NextResponse.json({
    users: (users || []).map((u) => ({
      ...u,
      role: Array.isArray(u.roles) ? u.roles[0] : u.roles,
    })),
    roles: roles || [],
    permissions: permissions || [],
    role_permissions: rolePerms || [],
    user_permissions: userPerms || [],
    can_manage_roles: hasUserPermission(auth.user, "roles.manage"),
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiPermission("users.manage");
  if (auth.errorResponse) return auth.errorResponse;

  const body = await request.json();
  if (!body.email || !body.password || !body.full_name || !body.role_id) {
    return NextResponse.json({ error: "E-mail, senha, nome e função são obrigatórios." }, { status: 400 });
  }

  const admin = createAdminSupabase();
  // Prevent non-super_admin from creating super_admin
  const { data: targetRole } = await admin.from("roles").select("slug").eq("id", body.role_id).maybeSingle();
  if (targetRole?.slug === "super_admin" && auth.user.role_slug !== "super_admin") {
    return NextResponse.json({ error: "Apenas Super Administradores podem atribuir o perfil Super Administrador." }, { status: 403 });
  }

  const { data: createdAuth, error: authErr } = await admin.auth.admin.createUser({
    email: String(body.email).trim().toLowerCase(),
    password: String(body.password),
    email_confirm: true,
    user_metadata: { full_name: body.full_name, phone: body.phone || "" },
  });

  if (authErr || !createdAuth.user) {
    return NextResponse.json({ error: authErr?.message || "Erro ao criar conta." }, { status: 400 });
  }

  await admin.from("profiles").upsert({
    id: createdAuth.user.id,
    email: String(body.email).trim().toLowerCase(),
    full_name: body.full_name,
    phone: body.phone || "",
    whatsapp: body.whatsapp || body.phone || "",
    role_id: body.role_id,
    is_active: body.is_active !== false,
  });

  await logAudit({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    action: "USER_CREATED",
    entityType: "user",
    entityId: createdAuth.user.id,
    details: { email: body.email, role_slug: targetRole?.slug },
  });

  return NextResponse.json({ ok: true, id: createdAuth.user.id }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const admin = createAdminSupabase();

  if (body.kind === "role_permission") {
    const auth = await requireApiPermission("roles.manage");
    if (auth.errorResponse) return auth.errorResponse;
    if (body.granted) {
      await admin
        .from("role_permissions")
        .upsert({ role_id: body.role_id, permission_id: body.permission_id });
    } else {
      await admin
        .from("role_permissions")
        .delete()
        .eq("role_id", body.role_id)
        .eq("permission_id", body.permission_id);
    }
    await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "ROLE_PERMISSION_CHANGED", entityType: "role", entityId: body.role_id, details: body });
    return NextResponse.json({ ok: true });
  }

  if (body.kind === "user_permission") {
    const auth = await requireApiPermission("roles.manage");
    if (auth.errorResponse) return auth.errorResponse;
    if (body.state === "inherit") {
      await admin.from("user_permissions").delete().eq("user_id", body.user_id).eq("permission_id", body.permission_id);
    } else {
      await admin.from("user_permissions").upsert({
        user_id: body.user_id,
        permission_id: body.permission_id,
        granted: body.state === "allow",
      });
    }
    await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "USER_PERMISSION_OVERRIDE", entityType: "user", entityId: body.user_id, details: body });
    return NextResponse.json({ ok: true });
  }

  const auth = await requireApiPermission("users.manage");
  if (auth.errorResponse) return auth.errorResponse;

  if (!body.id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
  if (body.role_id) {
    const { data: targetRole } = await admin.from("roles").select("slug").eq("id", body.role_id).maybeSingle();
    if (targetRole?.slug === "super_admin" && auth.user.role_slug !== "super_admin") {
      return NextResponse.json({ error: "Apenas Super Administradores podem promover a Super Administrador." }, { status: 403 });
    }
  }

  const updates: Record<string, unknown> = {};
  if (body.full_name !== undefined) updates.full_name = body.full_name;
  if (body.phone !== undefined) updates.phone = body.phone;
  if (body.whatsapp !== undefined) updates.whatsapp = body.whatsapp;
  if (body.role_id !== undefined) updates.role_id = body.role_id;
  if (body.is_active !== undefined) updates.is_active = body.is_active;

  const { error } = await admin.from("profiles").update(updates).eq("id", body.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "USER_UPDATED", entityType: "user", entityId: body.id, details: updates });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiPermission("users.manage");
  if (auth.errorResponse) return auth.errorResponse;
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
  if (id === auth.user.id) {
    return NextResponse.json({ error: "Não pode eliminar a sua própria conta em sessão." }, { status: 400 });
  }

  const admin = createAdminSupabase();
  // Soft deactivate to preserve order/audit integrity, or delete auth if no audit
  await admin.from("profiles").update({ is_active: false }).eq("id", id);
  await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "USER_DEACTIVATED", entityType: "user", entityId: id });
  return NextResponse.json({ ok: true });
}
