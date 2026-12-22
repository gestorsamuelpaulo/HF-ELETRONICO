import React from "react";
import { requireStaffPage } from "@/lib/auth/session";
import { ClientesClient } from "@/components/admin/ClientesClient";

export default async function AdminClientesPage() {
  await requireStaffPage("customers.view");
  return <ClientesClient />;
}
