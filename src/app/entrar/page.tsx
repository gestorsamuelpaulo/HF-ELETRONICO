"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, LogIn, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const nextUrl = sp.get("next") || "/conta";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      // Evita ficar preso em "A autenticar..." se a ligação ao Supabase
      // demorar demasiado (rede lenta ou lock de sessão).
      const authPromise = supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      const timeout = new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error("A ligação ao servidor está a demorar demasiado. Verifique a internet e tente novamente.")),
          20000
        )
      );
      const { data, error: authErr } = await Promise.race([authPromise, timeout]);

      if (authErr || !data.user) {
        // Mostra a causa específica (ex.: "Invalid login credentials",
        // "Email not confirmed", "Invalid API key") para facilitar o diagnóstico.
        setError(authErr?.message || "Credenciais inválidas. Verifique o e-mail e a palavra-passe.");
        return;
      }

      setLoading(false);
      router.push(nextUrl);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro de comunicação ao iniciar sessão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="mb-6 text-center">
          <Link href="/" className="inline-block">
            <img
              src="/images/hf-logo.png"
              alt="HF ELETRÓNICO"
              className="mx-auto h-14 w-auto rounded-xl bg-[#0B0F19] p-1.5 shadow-sm"
            />
          </Link>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-950">
            Iniciar Sessão
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Aceda à sua conta de cliente ou ao painel administrativo autorizado.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">E-mail</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu-email@exemplo.ao"
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Palavra-passe</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0066FF] py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0052CC] disabled:opacity-50"
          >
            <LogIn className="h-4 w-4" />
            {loading ? "A autenticar..." : "Entrar na Conta"}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-5 text-center text-xs text-slate-500 space-y-2">
          <p>
            Ainda não tem conta?{" "}
            <Link href="/registar" className="font-semibold text-[#0066FF] hover:underline">
              Criar conta de cliente
            </Link>
          </p>
          <p>
            <Link href="/" className="text-slate-400 hover:text-slate-900">
              ← Voltar à loja
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function EntrarPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <LoginForm />
    </Suspense>
  );
}
