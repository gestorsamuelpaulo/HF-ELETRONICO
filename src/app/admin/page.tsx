import React from "react";
import { requireStaffPage } from "@/lib/auth/session";
import { DashboardClient } from "@/components/admin/DashboardClient";

export default async function AdminDashboardPage() {
  await requireStaffPage("dashboard.view");
  return <DashboardClient />;
}
