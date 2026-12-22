import React from "react";
import { requireStaffPage } from "@/lib/auth/session";
import { PromocoesClient } from "@/components/admin/PromocoesClient";

export default async function AdminPromocoesPage() {
  await requireStaffPage("promotions.manage");
  return <PromocoesClient />;
}
