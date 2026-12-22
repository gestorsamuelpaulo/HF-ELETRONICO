"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function NewsletterBanner() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), consent_given: true, source: "homepage_banner" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ ok: false, text: data.error || "Não foi possível subscrever." });
      } else {
        setMsg({ ok: true, text: "Subscrição confirmada! Obrigado por acompanhar a HF ELETRÓNICO." });
        setEmail("");
      }
    } catch {
      setMsg({ ok: false, text: "Erro de ligação." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bg-white py-10">
      <div className="mx-auto max-w-7xl px-4">
        <div className="rounded-2xl bg-[#EEF2F7] px-6 py-7 sm:px-10 sm:py-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#0066FF] shadow-sm">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                  Junte-se à Comunidade HF ELETRÓNICO
                </h2>
                <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                  Receba ofertas exclusivas, novidades de hardware e dicas tecnológicas directamente no seu e-mail.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="O seu endereço de e-mail"
                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-[#0066FF]/15"
              />
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-[#0066FF] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0052CC] disabled:opacity-50"
              >
                {loading ? "A enviar..." : "Subscrever"}
              </button>
            </form>
          </div>

          {msg && (
            <p
              className={`mt-3 flex items-center gap-1.5 text-xs font-medium ${
                msg.ok ? "text-emerald-700" : "text-red-600"
              }`}
            >
              {msg.ok && <CheckCircle2 className="h-4 w-4 shrink-0" />}
              <span>{msg.text}</span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
