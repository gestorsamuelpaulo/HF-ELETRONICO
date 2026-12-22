import React from "react";
import { StoreLayout } from "@/components/store/StoreLayout";
import { AboutSection } from "@/components/store/AboutSection";
import { getCmsPage } from "@/lib/store-data";
import { formatDatePT, markdownToSafeHtml } from "@/lib/format";

export async function CmsPageView({ slug }: { slug: string }) {
  const page = await getCmsPage(slug);
  if (!page) {
    return (
      <StoreLayout>
        <div className="mx-auto max-w-4xl px-4 py-16 text-center text-slate-500">
          Conteúdo não encontrado.
        </div>
      </StoreLayout>
    );
  }

  const faqItems = Array.isArray(page.structured_data?.items)
    ? (page.structured_data.items as Array<{ question: string; answer: string }>)
    : [];

  return (
    <StoreLayout>
      <div className="bg-[#F8FAFC] py-12">
        <div className={`mx-auto ${slug === "sobre" ? "max-w-6xl" : "max-w-4xl"} px-4 space-y-8`}>
          <div className="border-b border-slate-200 pb-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#0066FF]">
              Informação Institucional
            </span>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              {page.title}
            </h1>
            {page.subtitle && <p className="mt-2 text-sm text-slate-600">{page.subtitle}</p>}
            <p className="mt-2 text-[11px] text-slate-400">
              Última actualização: {formatDatePT(page.updated_at)}
            </p>
          </div>

          {slug === "sobre" && <AboutSection showHistoryLink={false} embedded />}

          <div
            className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm"
            dangerouslySetInnerHTML={{ __html: markdownToSafeHtml(page.content) }}
          />

          {faqItems.length > 0 && (
            <div className="space-y-4">
              {faqItems.map((item, idx) => (
                <details
                  key={idx}
                  open={idx === 0}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <summary className="cursor-pointer text-base font-bold text-slate-900 group-open:text-[#0066FF]">
                    {item.question}
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.answer}</p>
                </details>
              ))}
            </div>
          )}
        </div>
      </div>
    </StoreLayout>
  );
}
