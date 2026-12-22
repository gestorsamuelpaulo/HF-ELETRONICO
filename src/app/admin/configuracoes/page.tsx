import React from "react";
import { requireStaffPage } from "@/lib/auth/session";
import { ConfiguracoesClient } from "@/components/admin/ConfiguracoesClient";

export default async function AdminConfiguracoesPage() {
  await requireStaffPage("settings.manage");
  return <ConfiguracoesClient />;
}
