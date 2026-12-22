import React from "react";
import type { Metadata } from "next";
import { CmsPageView } from "@/components/store/CmsPageView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Sobre Nós",
  description:
    "Conheça a HF ELETRÓNICO — visão, missão e valores da loja de computadores e tecnologia no Bairro 1.º de Maio, Cabinda, Angola.",
};

export default function SobrePage() {
  return <CmsPageView slug="sobre" />;
}
