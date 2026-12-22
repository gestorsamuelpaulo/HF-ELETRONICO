"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { MobileBottomNav } from "./MobileBottomNav";

export function MobileNavigationFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const admin = pathname === "/admin" || pathname.startsWith("/admin/");
  return <>
    <div className={admin ? "min-h-screen" : "min-h-screen pb-[calc(58px+env(safe-area-inset-bottom))] lg:pb-0"}>{children}</div>
    {!admin && <Suspense fallback={null}><MobileBottomNav /></Suspense>}
  </>;
}
