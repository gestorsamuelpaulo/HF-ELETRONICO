import React from "react";
import { requireStaffPage } from "@/lib/auth/session";
import { InventarioClient } from "@/components/admin/InventarioClient";

export default async function AdminInventarioPage() {
  await requireStaffPage("inventory.view");
  return <InventarioClient />;
}
