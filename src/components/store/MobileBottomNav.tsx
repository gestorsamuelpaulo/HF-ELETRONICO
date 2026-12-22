"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Grid2X2, Home, Store, Tags, UserRound } from "lucide-react";

export function MobileBottomNav({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const accountHref = signedIn ? "/conta" : "/entrar";
  const itemClass = (active: boolean) => `relative flex min-h-[54px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-700 ${active ? "text-blue-700" : "text-slate-500 hover:text-blue-700"}`;
  return <nav aria-label="Navegação móvel" className="fixed inset-x-0 bottom-0 z-[55] border-t border-slate-200 bg-white shadow-[0_-3px_16px_rgba(15,23,42,0.06)] lg:hidden no-print" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
    <div className="mx-auto flex max-w-xl items-stretch">
      <Link href="/" aria-current={pathname === "/" ? "page" : undefined} className={itemClass(pathname === "/")}><Home aria-hidden="true" className="h-5 w-5" /><span>Início</span></Link>
      <Link href="/#categorias" className={itemClass(false)}><Grid2X2 aria-hidden="true" className="h-5 w-5" /><span>Categorias</span></Link>
      <Link href="/loja" aria-current={pathname === "/loja" || pathname.startsWith("/produto/") ? "page" : undefined} className={itemClass(pathname === "/loja" || pathname.startsWith("/produto/"))}><Store aria-hidden="true" className="h-5 w-5" /><span>Loja</span></Link>
      <Link href="/loja?promo=true" className={itemClass(false)}><Tags aria-hidden="true" className="h-5 w-5" /><span>Promoções</span></Link>
      <Link href={accountHref} aria-current={["/conta", "/entrar", "/registar"].includes(pathname) ? "page" : undefined} className={itemClass(["/conta", "/entrar", "/registar"].includes(pathname))}><UserRound aria-hidden="true" className="h-5 w-5" /><span>Conta</span></Link>
    </div>
  </nav>;
}
