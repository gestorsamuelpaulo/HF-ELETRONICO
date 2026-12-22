import React from "react";
import type { Metadata } from "next";
import { CmsPageView } from "@/components/store/CmsPageView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Devoluções, Garantia e Entregas",
  description: "Condições de entrega, levantamento em loja e garantia técnica na HF ELETRÓNICO.",
};

export default function DevolucoesPage() {
  return <CmsPageView slug="devolucoes" />;
}
