import React from "react";
import { requireStaffPage } from "@/lib/auth/session";
import { CmsAdminClient } from "@/components/admin/CmsAdminClient";

export default async function AdminCmsPage() {
  await requireStaffPage(["cms.manage", "banners.manage", "reviews.manage", "messages.manage"]);
  return <CmsAdminClient />;
}
