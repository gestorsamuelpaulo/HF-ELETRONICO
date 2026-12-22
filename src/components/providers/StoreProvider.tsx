"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import type { CartItem, Product } from "@/lib/types";
import { formatKz } from "@/lib/format";

interface ToastMsg {
  id: string;
  type: "success" | "error" | "info";
  text: string;
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (v: boolean) => void;
  addToCart: (product: Product, qty?: number) => void;
  updateQuantity: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  compareProducts: Product[];
  toggleCompare: (product: Product) => void;
  removeCompare: (productId: string) => void;
  sessionKey: string;
  notify: (text: string, type?: "success" | "error" | "info") => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [compareProducts, setCompareProducts] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [sessionKey, setSessionKey] = useState("");
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const notify = useCallback((text: string, type: "success" | "error" | "info" = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("hf_cart_v1");
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedWish = localStorage.getItem("hf_wishlist_v1");
      if (savedWish) setWishlistIds(JSON.parse(savedWish));

      const savedCompare = localStorage.getItem("hf_compare_v1");
      if (savedCompare) setCompareProducts(JSON.parse(savedCompare));

      let sk = localStorage.getItem("hf_session_key");
      if (!sk) {
        sk = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
        localStorage.setItem("hf_session_key", sk);
      }
      setSessionKey(sk);
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("hf_cart_v1", JSON.stringify(cart));
    } catch {
      // ignore
    }
    if (sessionKey && cart.length > 0) {
      const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
      fetch("/api/cart/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_key: sessionKey, items: cart, subtotal }),
      }).catch(() => {});
    }
  }, [cart, hydrated, sessionKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("hf_wishlist_v1", JSON.stringify(wishlistIds));
    } catch {}
  }, [wishlistIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("hf_compare_v1", JSON.stringify(compareProducts));
    } catch {}
  }, [compareProducts, hydrated]);

  const addToCart = useCallback(
    (product: Product, qty = 1) => {
      if (product.is_demo) { notify("Produto de demonstração: não está disponível para compra.", "info"); return; }
      if (product.stock_quantity <= 0 && !product.allow_backorder) {
        notify("Este produto encontra-se actualmente esgotado.", "error");
        return;
      }
      const primaryImg = product.images?.[0]?.url || "/images/products/laptop-asus-vivobook.png";
      const unitPrice = Number(product.promo_price ?? product.sale_price);

      setCart((prev) => {
        const existing = prev.find((i) => i.product_id === product.id);
        if (existing) {
          const nextQty = existing.quantity + qty;
          if (!product.allow_backorder && nextQty > product.stock_quantity) {
            notify(`Stock máximo disponível: ${product.stock_quantity} unidade(s).`, "info");
            return prev.map((i) =>
              i.product_id === product.id ? { ...i, quantity: product.stock_quantity } : i
            );
          }
          return prev.map((i) =>
            i.product_id === product.id ? { ...i, quantity: nextQty, price: unitPrice } : i
          );
        }
        return [
          ...prev,
          {
            product_id: product.id,
            slug: product.slug,
            name: product.name,
            sku: product.sku,
            price: unitPrice,
            original_price: Number(product.sale_price),
            image_url: primaryImg,
            quantity: Math.max(1, qty),
            max_stock: product.stock_quantity,
            allow_backorder: product.allow_backorder,
          },
        ];
      });
      notify(`"${product.name}" adicionado ao carrinho.`);
      setIsCartOpen(true);
    },
    [notify]
  );

  const updateQuantity = useCallback(
    (productId: string, qty: number) => {
      if (qty <= 0) {
        setCart((prev) => prev.filter((i) => i.product_id !== productId));
        return;
      }
      setCart((prev) =>
        prev.map((i) => {
          if (i.product_id !== productId) return i;
          const clamped = !i.allow_backorder && i.max_stock > 0 ? Math.min(qty, i.max_stock) : qty;
          return { ...i, quantity: clamped };
        })
      );
    },
    []
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.product_id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const exists = wishlistIds.includes(productId);
      setWishlistIds((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId]
      );
      notify(exists ? "Removido dos favoritos." : "Guardado nos favoritos.");
      try {
        await fetch(exists ? `/api/wishlist?product_id=${productId}` : "/api/wishlist", {
          method: exists ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          body: exists ? undefined : JSON.stringify({ product_id: productId }),
        });
      } catch {
        // Guest fallback persists in localStorage
      }
    },
    [wishlistIds, notify]
  );

  const toggleCompare = useCallback(
    (product: Product) => {
      setCompareProducts((prev) => {
        const exists = prev.some((p) => p.id === product.id);
        if (exists) {
          notify("Produto removido do comparador.");
          return prev.filter((p) => p.id !== product.id);
        }
        if (prev.length >= 4) {
          notify("Pode comparar no máximo 4 produtos em simultâneo.", "info");
          return prev;
        }
        notify(`"${product.name}" adicionado ao comparador.`);
        return [...prev, product];
      });
    },
    [notify]
  );

  const removeCompare = useCallback((productId: string) => {
    setCompareProducts((prev) => prev.filter((p) => p.id !== productId));
  }, []);

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const cartSubtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        wishlistIds,
        toggleWishlist,
        compareProducts,
        toggleCompare,
        removeCompare,
        sessionKey,
        notify,
      }}
    >
      {children}

      {/* Toast stack */}
      <div className="fixed top-4 right-4 z-[80] flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 shadow-xl"
          >
            {t.type === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0066FF]" />
            )}
            <span>{t.text}</span>
          </div>
        ))}
      </div>

      {/* Slide-over Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[70] flex justify-end bg-slate-950/50 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-[#0066FF]" />
                <h2 className="text-base font-bold text-slate-900">
                  Carrinho ({cartCount})
                </h2>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                aria-label="Fechar carrinho"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <ShoppingBag className="mb-3 h-10 w-10 text-slate-300" />
                  <p className="text-sm font-medium text-slate-500">O seu carrinho está vazio.</p>
                  <Link
                    href="/loja"
                    onClick={() => setIsCartOpen(false)}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0066FF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0052CC]"
                  >
                    Explorar Catálogo
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.product_id}
                    className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                  >
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-16 w-16 rounded-lg bg-white border border-slate-200 object-contain p-1"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/produto/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="line-clamp-2 text-sm font-semibold text-slate-900 hover:text-[#0066FF]"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-sm font-bold text-slate-900">
                        {formatKz(item.price)}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                          <button
                            onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                            className="p-1.5 text-slate-600 hover:text-slate-900"
                            aria-label="Diminuir quantidade"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold text-slate-900">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                            className="p-1.5 text-slate-600 hover:text-slate-900"
                            aria-label="Aumentar quantidade"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.product_id)}
                          className="text-slate-400 hover:text-red-600"
                          aria-label="Remover"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-slate-200 bg-slate-50 p-5 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Subtotal estimado</span>
                  <span className="text-xl font-extrabold text-slate-950">
                    {formatKz(cartSubtotal)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/carrinho"
                    onClick={() => setIsCartOpen(false)}
                    className="flex items-center justify-center rounded-lg border border-slate-300 bg-white py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    Ver Carrinho
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setIsCartOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-[#0066FF] py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC]"
                  >
                    Finalizar <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
