import type { Metadata } from "next";
import { Inter, Oswald } from "next/font/google";
import "./globals.css";
import { MobileNavigationFrame } from "@/components/store/MobileNavigationFrame";
import { StoreProvider } from "@/components/providers/StoreProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-oswald",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "HF ELETRÓNICO | Loja de Computadores e Tecnologia em Angola",
    template: "%s | HF ELETRÓNICO Angola",
  },
  description:
    "Loja online profissional de computadores portáteis, desktops, impressoras, monitores, tablets e acessórios tecnológicos em Angola. Atendimento directo no Bairro 1.º de Maio.",
  keywords: [
    "loja de computadores Angola",
    "informática Cabinda",
    "computadores Cabinda",
    "portáteis HP Dell ASUS Lenovo",
    "impressoras Canon Epson HP",
    "HF ELETRÓNICO",
    "HF Eletrónico",
    "Bairro 1 de Maio",
  ],
  appleWebApp: { capable: true, title: "HF ELETRÓNICO", statusBarStyle: "black-translucent" },
  icons: { apple: "/app-icons/icon-180.png" },
  openGraph: {
    type: "website",
    locale: "pt_AO",
    siteName: "HF ELETRÓNICO",
    title: "HF ELETRÓNICO | Loja de Computadores & Tecnologia em Angola",
    description:
      "Equipamentos tecnológicos originais em Kwanzas (Kz) com garantia e atendimento via WhatsApp.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt" className={`${inter.variable} ${oswald.variable}`}>
      <body className="min-h-screen bg-white text-slate-900 antialiased selection:bg-[#0066FF] selection:text-white">
        <StoreProvider><MobileNavigationFrame>{children}</MobileNavigationFrame></StoreProvider>
      </body>
    </html>
  );
}
