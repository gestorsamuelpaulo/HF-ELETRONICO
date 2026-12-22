import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { OrderStatus } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatKz(amount: number | string | null | undefined): string {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) return "0 Kz";
  const formatted = new Intl.NumberFormat("pt-PT", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(num));
  return `${formatted} Kz`;
}

export function formatDatePT(dateStr: string | null | undefined, withTime = false): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(d);
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const clean = phoneDigits.replace(/[^0-9]/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; colorClass: string; description: string }
> = {
  pending: {
    label: "Pendente",
    colorClass: "bg-slate-600 text-white border-slate-500",
    description: "Encomenda recebida, ainda não validada pela equipa.",
  },
  confirmed: {
    label: "Confirmada",
    colorClass: "bg-blue-600 text-white border-blue-500",
    description: "Encomenda validada pela HF ELETRÓNICO.",
  },
  awaiting_payment: {
    label: "Aguardando pagamento",
    colorClass: "bg-amber-600 text-white border-amber-500",
    description: "Pagamento por confirmar junto da tesouraria.",
  },
  paid: {
    label: "Paga",
    colorClass: "bg-emerald-600 text-white border-emerald-500",
    description: "Pagamento confirmado.",
  },
  preparing: {
    label: "Em preparação",
    colorClass: "bg-sky-600 text-white border-sky-500",
    description: "Equipamentos a ser conferidos e embalados.",
  },
  shipped: {
    label: "Enviada",
    colorClass: "bg-indigo-600 text-white border-indigo-500",
    description: "Encomenda entregue ao transporte / estafeta.",
  },
  completed: {
    label: "Concluída",
    colorClass: "bg-emerald-700 text-white border-emerald-600",
    description: "Compra entregue e finalizada.",
  },
  cancelled: {
    label: "Cancelada",
    colorClass: "bg-red-600 text-white border-red-500",
    description: "Encomenda cancelada e stock reposto.",
  },
  returned: {
    label: "Devolvida",
    colorClass: "bg-rose-600 text-white border-rose-500",
    description: "Processo de devolução registado.",
  },
};

export const ANGOLA_PROVINCES = [
  "Cabinda",
  "Bengo",
  "Benguela",
  "Bié",
  "Cuando Cubango",
  "Cuanza Norte",
  "Cuanza Sul",
  "Cunene",
  "Huambo",
  "Huíla",
  "Luanda",
  "Lunda Norte",
  "Lunda Sul",
  "Malanje",
  "Moxico",
  "Namibe",
  "Uíge",
  "Zaire",
];

// Simple safe markdown to HTML converter (escapes raw HTML to prevent XSS!)
export function markdownToSafeHtml(md: string): string {
  if (!md) return "";
  const escaped = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  const lines = escaped.split(/\r?\n/);
  const htmlParts: string[] = [];
  let inList = false;

  const formatInline = (txt: string) =>
    txt
      .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-slate-900">$1</strong>')
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/g, '<a href="$2" class="text-[#0066FF] underline hover:text-blue-700">$1</a>');

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (inList) {
        htmlParts.push("</ul>");
        inList = false;
      }
      continue;
    }
    if (trimmed.startsWith("### ")) {
      if (inList) { htmlParts.push("</ul>"); inList = false; }
      htmlParts.push(`<h3 class="mt-6 mb-2 text-lg font-bold tracking-tight text-slate-900">${formatInline(trimmed.slice(4))}</h3>`);
    } else if (trimmed.startsWith("## ")) {
      if (inList) { htmlParts.push("</ul>"); inList = false; }
      htmlParts.push(`<h2 class="mt-8 mb-3 text-2xl font-bold tracking-tight text-slate-900">${formatInline(trimmed.slice(3))}</h2>`);
    } else if (trimmed.startsWith("# ")) {
      if (inList) { htmlParts.push("</ul>"); inList = false; }
      htmlParts.push(`<h1 class="mt-8 mb-4 text-3xl font-bold tracking-tight text-slate-900">${formatInline(trimmed.slice(2))}</h1>`);
    } else if (trimmed.startsWith("&gt; ")) {
      if (inList) { htmlParts.push("</ul>"); inList = false; }
      htmlParts.push(`<blockquote class="my-4 rounded-r-lg border-l-4 border-[#0066FF] bg-slate-50 px-4 py-3 text-slate-700">${formatInline(trimmed.slice(5))}</blockquote>`);
    } else if (trimmed.startsWith("- ") || /^\d+\.\s/.test(trimmed)) {
      if (!inList) {
        htmlParts.push('<ul class="my-3 space-y-2 list-disc pl-5 text-slate-700">');
        inList = true;
      }
      const itemText = trimmed.startsWith("- ") ? trimmed.slice(2) : trimmed.replace(/^\d+\.\s/, "");
      htmlParts.push(`<li>${formatInline(itemText)}</li>`);
    } else {
      if (inList) { htmlParts.push("</ul>"); inList = false; }
      htmlParts.push(`<p class="my-3 leading-relaxed text-slate-700">${formatInline(trimmed)}</p>`);
    }
  }
  if (inList) htmlParts.push("</ul>");
  return htmlParts.join("\n");
}
