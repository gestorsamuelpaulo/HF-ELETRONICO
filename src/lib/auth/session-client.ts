import type { RoleSlug } from "@/lib/types";

const STAFF_ROLES: RoleSlug[] = [
  "super_admin",
  "admin",
  "sales_manager",
  "editor",
  "stock_manager",
];

export function isStaffRole(role: RoleSlug | undefined | null): boolean {
  if (!role) return false;
  return STAFF_ROLES.includes(role);
}
