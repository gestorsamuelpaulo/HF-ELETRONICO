import React from "react";
import { requireStaffPage } from "@/lib/auth/session";
import { UtilizadoresClient } from "@/components/admin/UtilizadoresClient";

export default async function AdminUtilizadoresPage() {
  await requireStaffPage("users.view");
  return <UtilizadoresClient />;
}
