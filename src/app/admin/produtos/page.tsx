import React from "react";
import { requireStaffPage } from "@/lib/auth/session";
import { ProdutosClient } from "@/components/admin/ProdutosClient";

export default async function AdminProdutosPage() {
  await requireStaffPage("products.view");
  return <ProdutosClient />;
}
