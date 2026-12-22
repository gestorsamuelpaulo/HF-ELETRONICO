"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { buildWhatsAppUrl, formatKz } from "@/lib/format";

export default function CarrinhoPage() {
  const { cart, cartSubtotal, updateQuantity, removeFromCart, clearCart, notify } = useStore();
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState<{ code: string; amount: number; name: string } | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  async function handleValidateCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCheckingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode.trim(),
          items: cart.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!data.valid) {
        setDiscount(null);
        notify(data.error || "Cupão inválido.", "error");
      } else {
        setDiscount({ code: data.code, amount: Number(data.discount_amount), name: data.name });
        notify(`Cupão ${data.code} válido (-${formatKz(data.discount_amount)})!`);
      }
    } catch {
      notify("Erro ao validar cupão.", "error");
    } finally {
      setCheckingCoupon(false);
    }
  }

  const finalTotal = Math.max(0, cartSubtotal - (discount?.amount || 0));
  const waSummary = cart
    .map((i) => `• ${i.quantity}x ${i.name} (${formatKz(i.price * i.quantity)})`)
    .join("\n");
  const waUrl = buildWhatsAppUrl(
    "244940085829",
    `Olá HF ELETRÓNICO! Gostaria de esclarecer dúvidas sobre os artigos do meu carrinho:\n${waSummary}\nSubtotal: ${formatKz(finalTotal)}`
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <div className="border-b border-slate-200 bg-white px-4 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="text-lg font-extrabold tracking-tight text-slate-950">
            ← HF ELETRÓNICO
          </Link>
          <Link href="/loja" className="text-xs font-semibold text-[#0066FF] hover:underline">
            Continuar a Comprar
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
          Carrinho de Compras
        </h1>

        {cart.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white py-16 text-center px-4 shadow-sm">
            <ShoppingBag className="mx-auto mb-3 h-12 w-12 text-slate-300" />
            <p className="text-lg font-bold text-slate-900">O seu carrinho está vazio</p>
            <p className="mt-2 text-sm text-slate-500">
              Explore computadores, impressoras e acessórios no nosso catálogo.
            </p>
            <Link
              href="/loja"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0066FF] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0052CC]"
            >
              Ir para a Loja <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.product_id}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="h-24 w-24 rounded-xl bg-[#F6F7F9] object-contain p-2"
                  />
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/produto/${item.slug}`}
                      className="text-base font-bold text-slate-900 hover:text-[#0066FF]"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-slate-400">SKU: {item.sku}</p>
                    <p className="mt-1 text-base font-extrabold text-slate-900">
                      {formatKz(item.price)} <span className="text-xs font-normal text-slate-400">/ un.</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-[#F8FAFC]">
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                        className="p-2 text-slate-600 hover:text-slate-900"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-bold text-slate-900">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        className="p-2 text-slate-600 hover:text-slate-900"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <span className="w-28 text-right text-base font-extrabold text-slate-900">
                      {formatKz(item.price * item.quantity)}
                    </span>

                    <button
                      onClick={() => removeFromCart(item.product_id)}
                      className="text-slate-400 hover:text-red-600"
                      aria-label="Remover item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}

              <button
                onClick={clearCart}
                className="text-xs font-medium text-slate-500 hover:text-red-600 underline"
              >
                Esvaziar carrinho
              </button>
            </div>

            {/* Summary */}
            <div className="lg:col-span-4 space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                <h2 className="text-lg font-bold text-slate-950">Resumo do Pedido</h2>

                <form onSubmit={handleValidateCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Código do cupão"
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-8 pr-3 text-xs uppercase text-slate-900"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={checkingCoupon}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 hover:border-[#0066FF] hover:text-[#0066FF]"
                  >
                    Aplicar
                  </button>
                </form>

                <div className="space-y-2 border-t border-slate-200 pt-4 text-sm">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-900">{formatKz(cartSubtotal)}</span>
                  </div>
                  {discount && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Cupão ({discount.code})</span>
                      <span>-{formatKz(discount.amount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Entrega / Levantamento</span>
                    <span>Calculado no checkout</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-3">
                    <span className="font-bold text-slate-900">Total estimado</span>
                    <span className="text-xl font-extrabold text-slate-950">
                      {formatKz(finalTotal)}
                    </span>
                  </div>
                </div>

                <Link
                  href={discount ? `/checkout?cupao=${encodeURIComponent(discount.code)}` : "/checkout"}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0066FF] py-3.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0052CC]"
                >
                  Avançar para Checkout <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-600 hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" /> Tirar Dúvidas via WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
