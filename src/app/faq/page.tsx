import React from "react";
import type { Metadata } from "next";
import { CmsPageView } from "@/components/store/CmsPageView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Perguntas Frequentes (FAQ)",
  description: "Esclareça dúvidas sobre compras, entregas, pagamentos e garantias na HF ELETRÓNICO.",
};

export default function FaqPage() {
  return <CmsPageView slug="faq" />;
}
