import React from "react";
import type { Metadata } from "next";
import { CmsPageView } from "@/components/store/CmsPageView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Política de Privacidade",
  description: "Política de Privacidade e Cookies da loja online HF ELETRÓNICO.",
};

export default function PrivacidadePage() {
  return <CmsPageView slug="privacidade" />;
}
