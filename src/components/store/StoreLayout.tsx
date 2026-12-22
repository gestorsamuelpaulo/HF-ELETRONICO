import React from "react";
import { getPublicSettings } from "@/lib/store-data";
import { getCurrentUserContext } from "@/lib/auth/session";
import { StoreHeader } from "./StoreHeader";
import { StoreFooter } from "./StoreFooter";
import { InstallApp } from "./InstallApp";
import { WhatsAppFloat } from "./WhatsAppFloat";

export async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [settings, user] = await Promise.all([
    getPublicSettings(),
    getCurrentUserContext(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <StoreHeader settings={settings} user={user} />
      <InstallApp />
      <main className="flex-1">{children}</main>
      <StoreFooter settings={settings} />
      <WhatsAppFloat settings={settings} />
    </div>
  );
}
