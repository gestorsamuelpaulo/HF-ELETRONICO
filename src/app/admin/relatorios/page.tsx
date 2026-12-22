import React from "react";
import { requireStaffPage } from "@/lib/auth/session";
import { RelatoriosClient } from "@/components/admin/RelatoriosClient";

export default async function AdminRelatoriosPage() {
  await requireStaffPage("reports.view");
  return <RelatoriosClient />;
}
