"use client";

import { useEffect, useState } from "react";
import { Download, Smartphone, X } from "lucide-react";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallApp() {
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const nav = navigator as Navigator & { standalone?: boolean };
    const ua = navigator.userAgent;
    setIos(/iPad|iPhone|iPod/.test(ua) || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1));
    setMobile(/Android|iPad|iPhone|iPod/i.test(ua) || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1));
    setInstalled(window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true);
    const onPrompt = (event: Event) => { event.preventDefault(); setPrompt(event as InstallEvent); };
    const onInstalled = () => { setInstalled(true); setPrompt(null); setHelp(false); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  if (!mobile || installed) return null;
  async function install() {
    if (!prompt) { setHelp(true); return; }
    try { await prompt.prompt(); await prompt.userChoice; }
    catch { setHelp(true); }
    finally { setPrompt(null); }
  }
  return (
    <section aria-label="Instalar aplicação" className="border-b border-blue-100 bg-blue-50 px-4 py-2.5">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Smartphone aria-hidden="true" className="h-5 w-5 shrink-0 text-blue-700" />
          <p className="text-xs font-medium leading-snug text-slate-700">Tenha a HF ELETRÓNICO no seu telemóvel</p>
        </div>
        <button type="button" onClick={install} className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
          <Download aria-hidden="true" className="h-4 w-4" /> Instalar app
        </button>
      </div>
      {help && <div role="dialog" aria-label="Como instalar a aplicação" className="mx-auto mt-3 flex max-w-7xl items-start justify-between gap-4 rounded-lg border border-blue-200 bg-white p-3 text-sm text-slate-700">
        <p>{ios ? <>No iPhone, abra este site no <strong>Safari</strong>, toque em <strong>Partilhar</strong> e depois em <strong>Adicionar ao ecrã principal</strong>. Se aparecer, active «Abrir como app».</> : <>No Android, abra este site no <strong>Chrome</strong>, toque no menu de três pontos e escolha <strong>Instalar aplicação</strong> ou <strong>Adicionar ao ecrã principal</strong>. As opções podem variar consoante o navegador.</>}</p>
        <button type="button" onClick={() => setHelp(false)} aria-label="Fechar instruções" className="rounded p-1 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
      </div>}
    </section>
  );
}
