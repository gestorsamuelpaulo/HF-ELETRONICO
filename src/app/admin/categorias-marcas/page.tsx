import React from "react";
import { requireStaffPage } from "@/lib/auth/session";
import { CategoriesBrandsClient } from "@/components/admin/CategoriesBrandsClient";

export default async function AdminCategoriesBrandsPage() {
  await requireStaffPage(["categories.manage", "brands.manage", "products.view"]);
  return <CategoriesBrandsClient />;
}
