"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Boxes,
  CreditCard,
  ExternalLink,
  FileText,
  FolderTree,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Package,
  Percent,
  Settings,
  Shield,
  ShoppingCart,
  Users,
  X,
} from "lucide-react";
import type { UserContext } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  perms?: string[];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, perms: ["dashboard.view"] },
  { href: "/admin/produtos", label: "Produtos", icon: Package, perms: ["products.view"] },
  { href: "/admin/categorias-marcas", label: "Categorias & Marcas", icon: FolderTree, perms: ["categories.manage", "brands.manage", "products.view"] },
  { href: "/admin/inventario", label: "Inventário & Stock", icon: Boxes, perms: ["inventory.view"] },
  { href: "/admin/encomendas", label: "Encomendas", icon: ShoppingCart, perms: ["orders.view"] },
  { href: "/admin/pagamentos", label: "Pagamentos", icon: CreditCard, perms: ["payments.view"] },
  { href: "/admin/clientes", label: "Clientes (CRM)", icon: Users, perms: ["customers.view"] },
  { href: "/admin/promocoes", label: "Promoções & Cupões", icon: Percent, perms: ["promotions.manage"] },
  { href: "/admin/blog", label: "Blog & Artigos", icon: FileText, perms: ["blog.view", "blog.manage"] },
  { href: "/admin/cms", label: "CMS, Banners & Media", icon: Layers, perms: ["cms.manage", "banners.manage", "media.manage", "reviews.manage", "messages.manage"] },
  { href: "/admin/relatorios", label: "Relatórios & Finanças", icon: BarChart3, perms: ["reports.view"] },
  { href: "/admin/utilizadores", label: "Utilizadores & Permissões", icon: Shield, perms: ["users.view", "roles.manage"] },
  { href: "/admin/configuracoes", label: "Configurações & Auditoria", icon: Settings, perms: ["settings.manage", "audit.view"] },
];

export function AdminShell({
  user,
  children,
}: {
  user: UserContext;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const allowedItems = NAV_ITEMS.filter((item) => {
    if (user.role_slug === "super_admin") return true;
    if (!item.perms) return true;
    return item.perms.some((p) => user.permissions.includes(p));
  });

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/entrar");
    router.refresh();
  }

  const navContent = (
    <div className="flex h-full flex-col bg-black border-r border-zinc-800">
      <div className="flex items-center gap-3 border-b border-zinc-800 px-5 py-4">
        <img
          src="/images/hf-logo.png"
          alt="HF"
          className="h-9 w-11 rounded border border-white/20 bg-obsidian object-contain p-0.5"
        />
        <div className="min-w-0">
          <p className="font-display text-base font-bold uppercase tracking-wider text-white truncate">
            HF Admin
          </p>
          <p className="text-[10px] uppercase tracking-widest text-electric truncate">
            {user.role_name}
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {allowedItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold uppercase tracking-wide transition ${
                active
                  ? "bg-electric text-white shadow"
                  : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-zinc-800 p-4 space-y-2.5">
        <div className="text-xs">
          <p className="font-semibold text-white truncate">{user.full_name || user.email}</p>
          <p className="text-[11px] text-zinc-500 truncate">{user.email}</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-800 py-2 text-[11px] font-semibold uppercase text-zinc-300 hover:border-white hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Ver Loja
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-800 px-3 py-2 text-[11px] font-semibold uppercase text-zinc-400 hover:border-red-500 hover:text-red-300"
            title="Sair"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-obsidian text-white">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-black/80">
          <div className="relative w-72 max-w-full h-full">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            {navContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-between border-b border-zinc-800 bg-black/80 px-4 py-3 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg border border-zinc-800 p-2 text-zinc-300"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-base uppercase tracking-wider">HF ELETRÓNICO • Admin</span>
          <Link href="/" className="text-xs text-electric">Loja</Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
