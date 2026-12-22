import React from "react";
import { requireStaffPage } from "@/lib/auth/session";
import { PagamentosClient } from "@/components/admin/PagamentosClient";

export default async function AdminPagamentosPage() {
  await requireStaffPage("payments.view");
  return <PagamentosClient />;
}
