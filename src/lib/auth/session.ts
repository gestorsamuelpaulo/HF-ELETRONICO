import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import type { RoleSlug, UserContext } from "@/lib/types";

const STAFF_ROLES: RoleSlug[] = [
  "super_admin",
  "admin",
  "sales_manager",
  "editor",
  "stock_manager",
];

export async function getCurrentUserContext(): Promise<UserContext | null> {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const admin = createAdminSupabase();
  const { data: profile, error } = await admin
    .from("profiles")
    .select("id, email, full_name, phone, whatsapp, avatar_url, is_active, role_id, roles(slug, name)")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !profile) return null;

  const roleData = Array.isArray(profile.roles) ? profile.roles[0] : profile.roles;
  const roleSlug = (roleData?.slug || "customer") as RoleSlug;
  const roleName = roleData?.name || "Cliente";

  if (!profile.is_active) return null;

  let permissions: string[] = [];
  if (roleSlug === "super_admin") {
    const { data: allPerms } = await admin.from("permissions").select("code");
    permissions = (allPerms || []).map((p) => p.code);
  } else {
    const { data: rolePerms } = await admin
      .from("role_permissions")
      .select("permissions(code)")
      .eq("role_id", profile.role_id);

    const permSet = new Set<string>(
      (rolePerms || [])
        .map((rp) => {
          const pObj = Array.isArray(rp.permissions) ? rp.permissions[0] : rp.permissions;
          return pObj?.code;
        })
        .filter((c): c is string => Boolean(c))
    );

    // Apply per-user overrides
    const { data: userOverrides } = await admin
      .from("user_permissions")
      .select("granted, permissions(code)")
      .eq("user_id", user.id);

    for (const ov of userOverrides || []) {
      const pObj = Array.isArray(ov.permissions) ? ov.permissions[0] : ov.permissions;
      if (!pObj?.code) continue;
      if (ov.granted) permSet.add(pObj.code);
      else permSet.delete(pObj.code);
    }

    permissions = Array.from(permSet);
  }

  return {
    id: profile.id,
    email: profile.email || user.email || "",
    full_name: profile.full_name || "",
    phone: profile.phone || "",
    whatsapp: profile.whatsapp || "",
    avatar_url: profile.avatar_url || null,
    role_slug: roleSlug,
    role_name: roleName,
    is_active: profile.is_active,
    permissions,
  };
}

export function isStaffRole(role: RoleSlug): boolean {
  return STAFF_ROLES.includes(role);
}

export function hasUserPermission(user: UserContext | null, required: string | string[]): boolean {
  if (!user || !user.is_active) return false;
  if (user.role_slug === "super_admin") return true;
  const list = Array.isArray(required) ? required : [required];
  return list.some((code) => user.permissions.includes(code));
}

export async function requireStaffPage(requiredPermission?: string | string[]): Promise<UserContext> {
  const user = await getCurrentUserContext();
  if (!user) {
    redirect("/entrar?next=/admin");
  }
  if (!isStaffRole(user.role_slug)) {
    redirect("/conta?erro=acesso_negado");
  }
  if (requiredPermission && !hasUserPermission(user, requiredPermission)) {
    redirect("/admin?erro=sem_permissao");
  }
  return user;
}

export async function requireApiPermission(
  requiredPermission?: string | string[]
): Promise<{ user: UserContext; errorResponse?: never } | { user?: never; errorResponse: NextResponse }> {
  const user = await getCurrentUserContext();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { error: "Autenticação necessária." },
        { status: 401 }
      ),
    };
  }
  if (!isStaffRole(user.role_slug)) {
    return {
      errorResponse: NextResponse.json(
        { error: "Acesso proibido: esta conta não tem perfil administrativo." },
        { status: 403 }
      ),
    };
  }
  if (requiredPermission && !hasUserPermission(user, requiredPermission)) {
    return {
      errorResponse: NextResponse.json(
        { error: "Permissão insuficiente para executar esta operação." },
        { status: 403 }
      ),
    };
  }
  return { user };
}

export async function logAudit(params: {
  actorId: string | null;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}) {
  try {
    const admin = createAdminSupabase();
    await admin.from("audit_logs").insert({
      actor_id: params.actorId,
      actor_email: params.actorEmail,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId || "",
      details: params.details || {},
      ip_address: params.ipAddress || "",
    });
  } catch (err) {
    console.error("Audit log failed:", err);
  }
}
