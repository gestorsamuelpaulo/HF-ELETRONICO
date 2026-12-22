export default function Loading() {
  return <main aria-busy="true" aria-live="polite" className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10">
    <p className="text-sm font-medium text-slate-600">A carregar a página…</p>
    <div aria-hidden="true" className="mt-6 space-y-4 motion-safe:animate-pulse">
      <div className="h-8 w-48 rounded bg-slate-200" />
      <div className="h-48 rounded-xl bg-slate-100" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><div className="h-36 rounded-lg bg-slate-100" /><div className="h-36 rounded-lg bg-slate-100" /><div className="hidden h-36 rounded-lg bg-slate-100 sm:block" /><div className="hidden h-36 rounded-lg bg-slate-100 sm:block" /></div>
    </div>
  </main>;
}
