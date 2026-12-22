import React from "react";
import { requireStaffPage } from "@/lib/auth/session";
import { BlogAdminClient } from "@/components/admin/BlogAdminClient";

export default async function AdminBlogPage() {
  await requireStaffPage(["blog.view", "blog.manage"]);
  return <BlogAdminClient />;
}
