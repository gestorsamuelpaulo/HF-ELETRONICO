import React from "react";
import { requireStaffPage } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireStaffPage();
  return <AdminShell user={user}>{children}</AdminShell>;
}
