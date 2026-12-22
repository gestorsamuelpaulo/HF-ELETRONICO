import React from "react";
import { requireStaffPage } from "@/lib/auth/session";
import { EncomendasClient } from "@/components/admin/EncomendasClient";

export default async function AdminEncomendasPage() {
  await requireStaffPage("orders.view");
  return <EncomendasClient />;
}
