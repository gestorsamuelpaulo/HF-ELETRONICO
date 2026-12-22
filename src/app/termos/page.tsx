import React from "react";
import type { Metadata } from "next";
import { CmsPageView } from "@/components/store/CmsPageView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Termos e Condições",
  description: "Termos e condições comerciais da HF ELETRÓNICO Angola.",
};

export default function TermosPage() {
  return <CmsPageView slug="termos" />;
}
