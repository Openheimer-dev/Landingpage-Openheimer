import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { NextPageNav } from "@/components/NextPageNav";
import { PageTransition } from "@/components/PageTransition";
import { SERVICES } from "@/config/site";
import { Globe, Wrench, Rocket, Palette, CheckCircle2, ArrowRight } from "lucide-react";

const serviceIcons = {
  criacao: Globe,
  manutencao: Wrench,
  upgrades: Rocket,
  design: Palette,
};

export default function ServicesPage() {
  return (
    <main className="min-h-screen relative bg-[#08090E] text-slate-100 overflow-x-hidden">
      <Header />

      <PageTransition>
        <section className="pt-32 pb-20 sm:pt-40 sm:pb-24 relative">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            {/* Header da Página */}
            <div className="max-w-3xl mb-14">
              <span className="text-xs font-mono uppercase tracking-widest text-sky-400 block mb-2">
                MEUS SERVIÇOS
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Soluções completas para posicionar sua empresa com autoridade na internet.
              </h1>
              <p className="mt-4 text-base text-slate-400 leading-relaxed">
                Cuido de todas as etapas: desde a concepção visual e arquitetura de código até a publicação, manutenção preventiva e modernizações.
              </p>
            </div>

            {/* Cards Detalhados dos 4 Serviços */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {SERVICES.map((s) => {
                const Icon = serviceIcons[s.id as keyof typeof serviceIcons] || Globe;
                return (
                  <div
                    key={s.id}
                    className="rounded-2xl glass-panel p-7 sm:p-8 border border-white/[0.08] hover:border-sky-500/30 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-white/[0.05] text-slate-300">
                        {s.tag}
                      </span>
                      <span className="text-xs font-mono text-slate-500">{s.metric}</span>
                    </div>

                    <div className="w-12 h-12 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-sky-400 mb-4">
                      <Icon className="w-6 h-6" />
                    </div>

                    <h2 className="text-xl font-bold text-white mb-2">{s.title}</h2>
                    <p className="text-sm text-slate-400 leading-relaxed mb-6">
                      {s.description}
                    </p>

                    <div className="space-y-2.5 pt-4 border-t border-white/[0.06]">
                      {s.details.map((detail, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* PRÓXIMA ETAPA: PLANOS */}
        <NextPageNav
          subtitle="PASSO 2 DE 5"
          label="Ver meus planos e valores →"
          href="/planos"
        />
      </PageTransition>

      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
