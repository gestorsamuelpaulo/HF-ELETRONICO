"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Store,
  Tag,
  Truck,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { ANGOLA_PROVINCES, buildWhatsAppUrl, formatKz } from "@/lib/format";

function CheckoutContent() {
  const sp = useSearchParams();
  const { cart, cartSubtotal, clearCart, sessionKey, notify } = useStore();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [nif, setNif] = useState("");

  const [deliveryMethod, setDeliveryMethod] = useState<"store_pickup" | "home_delivery">("store_pickup");
  const [province, setProvince] = useState("Cabinda");
  const [municipality, setMunicipality] = useState("Cabinda");
  const [neighborhood, setNeighborhood] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [landmark, setLandmark] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<
    "bank_transfer" | "multicaixa_express" | "cash_on_delivery" | "store_payment"
  >("bank_transfer");
  const [customerNotes, setCustomerNotes] = useState("");

  const [couponCode, setCouponCode] = useState(sp.get("cupao") || "");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount_amount: number; name: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [orderResult, setOrderResult] = useState<{
    order_id: string;
    order_number: string;
    status: string;
    subtotal: number;
    discount_amount: number;
    shipping_cost: number;
    total: number;
  } | null>(null);

  const shippingCost =
    deliveryMethod === "store_pickup"
      ? 0
      : cartSubtotal >= 450000
        ? 0
        : province.toLowerCase() === "cabinda"
          ? 3500
          : 8500;

  const discountAmount = appliedCoupon?.discount_amount || 0;
  const totalEstimated = Math.max(0, cartSubtotal - discountAmount + shippingCost);

  async function validateCoupon() {
    if (!couponCode.trim()) return;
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
      setAppliedCoupon(null);
      notify(data.error || "Cupão inválido.", "error");
    } else {
      setAppliedCoupon({
        code: data.code,
        discount_amount: Number(data.discount_amount),
        name: data.name,
      });
      notify(`Cupão ${data.code} aplicado!`);
    }
  }

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) {
      notify("O seu carrinho está vazio.", "error");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          phone,
          whatsapp: whatsapp || phone,
          email,
          nif,
          delivery_method: deliveryMethod,
          payment_method: paymentMethod,
          province,
          municipality,
          neighborhood,
          street_address: streetAddress,
          landmark,
          coupon_code: appliedCoupon?.code || couponCode.trim() || null,
          customer_notes: customerNotes,
          session_key: sessionKey,
          items: cart.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Não foi possível finalizar a encomenda.", "error");
        return;
      }
      setOrderResult(data);
      clearCart();
      notify(`Encomenda ${data.order_number} registada com sucesso!`);
    } catch {
      notify("Erro de comunicação ao registar a encomenda.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  if (orderResult) {
    const waConfirmUrl = buildWhatsAppUrl(
      "244940085829",
      `Olá HF ELETRÓNICO! Acabei de registar a encomenda *${orderResult.order_number}* no valor de *${formatKz(orderResult.total)}* em nome de ${fullName}. Gostaria de confirmar os passos de pagamento/entrega.`
    );

    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-5">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#0066FF]">
              Encomenda Registada
            </span>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950">
              Obrigado pela sua preferência!
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Número da Encomenda:{" "}
              <strong className="text-lg font-extrabold text-slate-950">{orderResult.order_number}</strong>
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 text-left text-sm space-y-2">
            <div className="flex justify-between text-slate-500">
              <span>Estado actual</span>
              <span className="font-bold text-amber-600 uppercase">
                {orderResult.status === "awaiting_payment" ? "Aguardando pagamento" : "Pendente de confirmação"}
              </span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">{formatKz(orderResult.subtotal)}</span>
            </div>
            {orderResult.discount_amount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Desconto</span>
                <span>-{formatKz(orderResult.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-500">
              <span>Entrega</span>
              <span className="font-semibold text-slate-900">{formatKz(orderResult.shipping_cost)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-bold">
              <span className="text-slate-900">Total da Encomenda</span>
              <span className="text-xl font-extrabold text-slate-950">{formatKz(orderResult.total)}</span>
            </div>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-left text-xs text-slate-700 leading-relaxed">
            <strong className="block text-slate-900 mb-1">Importante sobre a validação do pagamento:</strong>
            Por segurança comercial, nenhum pagamento é confirmado automaticamente sem verificação real. Caso tenha seleccionado Transferência Bancária ou Multicaixa Express, envie o comprovativo via WhatsApp citando a referência <strong>{orderResult.order_number}</strong>.
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a
              href={waConfirmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" /> Enviar Referência via WhatsApp
            </a>
            <Link
              href={`/acompanhar?numero=${encodeURIComponent(orderResult.order_number)}&contacto=${encodeURIComponent(phone)}`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-800 hover:border-[#0066FF] hover:text-[#0066FF]"
            >
              Acompanhar Encomenda
            </Link>
            <Link
              href="/loja"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-700 hover:bg-slate-100"
            >
              Voltar à Loja
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
        Finalizar Encomenda
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Preencha os seus dados para reservar o stock e registar a sua encomenda com segurança.
      </p>

      {cart.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <p className="text-slate-500">O seu carrinho está vazio.</p>
          <Link href="/loja" className="mt-4 inline-block rounded-full bg-[#0066FF] px-6 py-2.5 text-xs font-bold uppercase text-white">
            Explorar Produtos
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmitOrder} className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            {/* Customer Info */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-950">1. Dados do Cliente</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-600">Nome completo *</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ex: António Manuel da Silva"
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Telefone principal *</label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+244 9XX XXX XXX"
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">WhatsApp (se diferente)</label>
                  <input
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+244 9XX XXX XXX"
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">E-mail</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="cliente@exemplo.ao"
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">NIF (opcional, para factura)</label>
                  <input
                    value={nif}
                    onChange={(e) => setNif(e.target.value)}
                    placeholder="Número de Contribuinte"
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Delivery */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-950">2. Recebimento & Entrega</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("store_pickup")}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                    deliveryMethod === "store_pickup"
                      ? "border-[#0066FF] bg-blue-50/70"
                      : "border-slate-200 bg-[#F8FAFC] hover:border-slate-300"
                  }`}
                >
                  <Store className="h-5 w-5 shrink-0 text-[#0066FF] mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Levantamento na Loja</p>
                    <p className="text-xs text-slate-500">Bairro 1.º de Maio • Grátis</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod("home_delivery")}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                    deliveryMethod === "home_delivery"
                      ? "border-[#0066FF] bg-blue-50/70"
                      : "border-slate-200 bg-[#F8FAFC] hover:border-slate-300"
                  }`}
                >
                  <Truck className="h-5 w-5 shrink-0 text-[#0066FF] mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Entrega ao Domicílio</p>
                    <p className="text-xs text-slate-500">
                      {cartSubtotal >= 450000 ? "Grátis (acima de 450.000 Kz)" : "Cabinda: 3.500 Kz | Outras Províncias: 8.500 Kz"}
                    </p>
                  </div>
                </button>
              </div>

              {deliveryMethod === "home_delivery" && (
                <div className="grid gap-4 pt-2 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Província *</label>
                    <select
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm text-slate-900"
                    >
                      {ANGOLA_PROVINCES.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Município *</label>
                    <input
                      required
                      value={municipality}
                      onChange={(e) => setMunicipality(e.target.value)}
                      placeholder="Ex: Cabinda, Cacongo, Buco-Zau, Belize..."
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Bairro *</label>
                    <input
                      required
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="Ex: Bairro 1.º de Maio, Lombo-Lombo, Chibodo..."
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Ponto de referência</label>
                    <input
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="Ex: Próximo ao Supermercado..."
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-600">Rua / Edifício / Casa *</label>
                    <input
                      required
                      value={streetAddress}
                      onChange={(e) => setStreetAddress(e.target.value)}
                      placeholder="Endereço completo para entrega"
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900"
                    />
                  </div>
                </div>
              )}

              {deliveryMethod === "store_pickup" && (
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-xs text-slate-600">
                  <MapPin className="h-4 w-4 text-[#0066FF] shrink-0" />
                  <span>Localização de levantamento: Bairro 1.º de Maio, Cabinda, Angola (Seg a Sáb, 08h30–18h00).</span>
                </div>
              )}
            </div>

            {/* Payment */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-950">3. Método de Pagamento</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  {
                    id: "bank_transfer",
                    title: "Transferência Bancária",
                    desc: "Sujeito a envio de comprovativo e validação.",
                  },
                  {
                    id: "multicaixa_express",
                    title: "Multicaixa Express",
                    desc: "Confirmação de referência via atendimento.",
                  },
                  {
                    id: "cash_on_delivery",
                    title: "Pagamento na Entrega",
                    desc: "Disponível para entregas em Cabinda.",
                  },
                  {
                    id: "store_payment",
                    title: "Pagar na Loja",
                    desc: "Pagamento presencial no levantamento.",
                  },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as typeof paymentMethod)}
                    className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                      paymentMethod === m.id
                        ? "border-[#0066FF] bg-blue-50/70"
                        : "border-slate-200 bg-[#F8FAFC] hover:border-slate-300"
                    }`}
                  >
                    <CreditCard className="h-5 w-5 shrink-0 text-[#0066FF] mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">{m.title}</p>
                      <p className="text-xs text-slate-500">{m.desc}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Observações adicionais</label>
                <textarea
                  rows={2}
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  placeholder="Horário preferencial, instruções de contacto..."
                  className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
              <h2 className="text-lg font-bold text-slate-950">Resumo da Encomenda</h2>

              <div className="max-h-64 overflow-y-auto space-y-3 pr-1">
                {cart.map((item) => (
                  <div key={item.product_id} className="flex items-center gap-3 border-b border-slate-100 pb-3">
                    <img src={item.image_url} alt={item.name} className="h-12 w-12 rounded-lg bg-[#F6F7F9] object-contain p-1" />
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900">{item.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {item.quantity}x {formatKz(item.price)}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-slate-900">
                      {formatKz(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Cupão promocional"
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-8 pr-3 text-xs uppercase text-slate-900"
                  />
                </div>
                <button
                  type="button"
                  onClick={validateCoupon}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold uppercase text-slate-700 hover:border-[#0066FF] hover:text-[#0066FF]"
                >
                  Validar
                </button>
              </div>

              <div className="space-y-2 border-t border-slate-200 pt-4 text-sm">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">{formatKz(cartSubtotal)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Desconto ({appliedCoupon.code})</span>
                    <span>-{formatKz(appliedCoupon.discount_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500">
                  <span>Entrega</span>
                  <span className="font-semibold text-slate-900">
                    {shippingCost === 0 ? "Grátis" : formatKz(shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3">
                  <span className="font-bold text-slate-900">Total a Pagar</span>
                  <span className="text-2xl font-extrabold text-slate-950">
                    {formatKz(totalEstimated)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0066FF] py-4 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#0052CC] disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" />
                {submitting ? "A registar encomenda..." : "Confirmar Encomenda"}
              </button>

              <p className="text-center text-[11px] text-slate-400">
                Os preços e a disponibilidade de stock são validados em tempo real no servidor.
              </p>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <div className="border-b border-slate-200 bg-white px-4 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="text-lg font-extrabold tracking-tight text-slate-950">
            HF ELETRÓNICO • Checkout Seguro
          </Link>
          <Link href="/carrinho" className="text-xs font-semibold text-slate-500 hover:text-[#0066FF]">
            ← Voltar ao Carrinho
          </Link>
        </div>
      </div>
      <Suspense fallback={<div className="p-12 text-center text-slate-500">A carregar checkout...</div>}>
        <CheckoutContent />
      </Suspense>
    </div>
  );
}
