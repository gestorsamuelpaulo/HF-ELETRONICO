import React from "react";
import Link from "next/link";
import { ArrowRight, Award, CheckCircle2, Eye, MapPin, Target } from "lucide-react";

interface AboutSectionProps {
  showHistoryLink?: boolean;
  embedded?: boolean;
}

const PILLARS = {
  visao: {
    title: "Visão",
    subtitle: "Referência Tecnológica Regional",
    description:
      "Ser a referência líder em soluções informáticas, hardware corporativo e assistência técnica em Cabinda e em todo o território angolano, reconhecida pela fiabilidade dos equipamentos e pela confiança duradoura dos nossos clientes.",
  },
  missao: {
    title: "Missão",
    subtitle: "Tecnologia Fiável & Atendimento Próximo",
    description:
      "Disponibilizar computadores portáteis, desktops, impressoras, monitores e acessórios originais com preços transparentes em Kwanzas (Kz), orientação técnica honesta, garantia oficial e suporte ágil para impulsionar empresas, profissionais e estudantes.",
  },
  valores: {
    title: "Valores",
    subtitle: "Os Nossos Princípios Diários",
    items: [
      {
        label: "Transparência comercial",
        detail: "Preços claros em Kz, stock real e zero promessas irreais.",
      },
      {
        label: "Qualidade certificada",
        detail: "Equipamentos originais de marcas líderes com garantia formalizada.",
      },
      {
        label: "Proximidade e rigor",
        detail: "Aconselhamento técnico honesto por WhatsApp, telefone e loja física.",
      },
      {
        label: "Compromisso pós-venda",
        detail: "Assistência dedicada e entregas rápidas em Cabinda e províncias.",
      },
    ],
  },
};

export function AboutSection({
  showHistoryLink = true,
  embedded = false,
}: AboutSectionProps) {
  const inner = (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#0066FF]">
            <MapPin className="h-3.5 w-3.5" />
            Sobre Nós • Bairro 1.º de Maio, Cabinda
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Compromisso com Tecnologia Original e Confiança em Cabinda
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-[15px]">
            A <strong className="font-semibold text-slate-900">HF ELETRÓNICO</strong> dedica-se ao
            fornecimento de computadores portáteis, workstations corporativas, impressoras, monitores e
            periféricos de marcas oficiais (HP, Dell, ASUS, Acer, Lenovo, Intel, Microsoft, Canon e Epson),
            unindo stock real, transparência e apoio técnico especializado.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {showHistoryLink && (
            <Link
              href="/sobre"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 shadow-sm transition hover:border-[#0066FF] hover:text-[#0066FF] sm:text-sm"
            >
              Conhecer a HF ELETRÓNICO <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          <Link
            href="/contactos"
            className="inline-flex items-center gap-2 rounded-full bg-[#0066FF] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0052CC] sm:text-sm"
          >
            Falar com a Equipa
          </Link>
        </div>
      </div>

      {/* 3 Pillars: Visão, Missão, Valores */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Visão */}
        <article className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-[#0066FF]">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#0066FF]">
                {PILLARS.visao.subtitle}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                {PILLARS.visao.title}
              </h3>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            {PILLARS.visao.description}
          </p>
        </article>

        {/* Missão */}
        <article className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-[#0066FF]">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#0066FF]">
                {PILLARS.missao.subtitle}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                {PILLARS.missao.title}
              </h3>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            {PILLARS.missao.description}
          </p>
        </article>

        {/* Valores */}
        <article className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-[#0066FF]">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#0066FF]">
                {PILLARS.valores.subtitle}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                {PILLARS.valores.title}
              </h3>
            </div>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-600">
            {PILLARS.valores.items.map((val) => (
              <li key={val.label} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0066FF]" />
                <span>
                  <strong className="font-semibold text-slate-900">{val.label}:</strong>{" "}
                  {val.detail}
                </span>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </div>
  );

  if (embedded) {
    return <section id="sobre-nos">{inner}</section>;
  }

  return (
    <section
      id="sobre-nos"
      className="border-y border-slate-200/80 bg-[#F8FAFC] py-12 sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4">{inner}</div>
    </section>
  );
}
