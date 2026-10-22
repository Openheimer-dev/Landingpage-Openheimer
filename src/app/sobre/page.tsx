import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { NextPageNav } from "@/components/NextPageNav";
import { PageTransition } from "@/components/PageTransition";
import { SITE_CONFIG, GSTUDY_PROJECT } from "@/config/site";
import { LogoIcon } from "@/components/LogoIcon";
import { CheckCircle2, ShieldCheck, Terminal, Award } from "lucide-react";

export default function AboutPage() {
  return (
    <main className="min-h-screen relative bg-[#08090E] text-slate-100 overflow-x-hidden">
      <Header />

      <PageTransition>
        <section className="pt-32 pb-20 sm:pt-40 sm:pb-24 relative">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Elemento Gráfico de Identidade com a Logo Oficial */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-full max-w-sm rounded-2xl glass-panel p-7 border border-white/10 text-center">
                  <div className="flex items-center justify-between pb-4 border-b border-white/[0.06] mb-6">
                    <span className="text-[11px] font-mono text-slate-400 uppercase tracking-widest">
                      PERFIL DO DESENVOLVEDOR
                    </span>
                    <span className="text-[11px] font-mono text-emerald-400">DISPONÍVEL</span>
                  </div>

                  {/* Logo Oficial em Alta Resolução */}
                  <div className="w-24 h-24 mx-auto rounded-2xl bg-white/[0.04] border border-white/15 flex items-center justify-center p-3 shadow-inner">
                    <LogoIcon className="w-full h-full drop-shadow-[0_4px_16px_rgba(56,189,248,0.35)]" />
                  </div>

                  <h2 className="text-xl font-bold text-white mt-5">{SITE_CONFIG.author.name}</h2>
                  <p className="text-xs text-sky-400 font-mono mt-1">{SITE_CONFIG.author.role}</p>
                  <p className="text-xs text-slate-400 mt-2">{SITE_CONFIG.author.experience}</p>

                  <div className="mt-6 pt-5 border-t border-white/[0.06] grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                      <span className="font-bold text-white block">100% Autoral</span>
                      <span className="text-[10px] text-slate-500 font-mono">Zero templates</span>
                    </div>
                    <div className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.05]">
                      <span className="font-bold text-emerald-400 block">Performance</span>
                      <span className="text-[10px] text-slate-500 font-mono">Código limpo</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Minha Biografia em Primeira Pessoa */}
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <span className="text-xs font-mono uppercase tracking-widest text-sky-400 block mb-2">
                    MINHA HISTÓRIA E FILOSOFIA
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                    Desenvolvo interfaces elegantes para quem não aceita sites lentos ou genéricos.
                  </h1>
                </div>

                <div className="space-y-4 text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                  <p>
                    Meu compromisso é construir experiências digitais onde cada pixel tem um propósito. Ao invés de usar temas prontos e cheios de código desnecessário, escrevo arquiteturas modernas em Next.js e TypeScript, garantindo carregamento instantâneo.
                  </p>
                  <p>
                    Com o slogan <strong>&ldquo;Be creative&rdquo;</strong>, aplico rigor estético e design autoral a cada projeto. Seu cliente percebe imediatamente a diferença entre um site comum e uma presença digital de alto nível.
                  </p>
                </div>
              </div>
            </div>

            {/* Card do Projeto GStudy */}
            <div className="mt-14 p-7 sm:p-8 rounded-2xl glass-panel border border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-sky-500/10 text-sky-300 border border-sky-500/20">
                  {GSTUDY_PROJECT.tag}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Em Produção</span>
                </div>
              </div>

              <h2 className="text-2xl font-bold text-white">{GSTUDY_PROJECT.title}</h2>
              <p className="text-xs font-medium text-slate-300 mt-0.5">{GSTUDY_PROJECT.subtitle}</p>
              <p className="text-xs sm:text-sm text-slate-400 mt-3 leading-relaxed">
                {GSTUDY_PROJECT.description}
              </p>

              <div className="mt-5 pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {GSTUDY_PROJECT.technologies.map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/[0.04] text-slate-300 border border-white/[0.08]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <span className="text-[11px] font-mono text-slate-500 italic">
                  {GSTUDY_PROJECT.placeholderNote}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* PRÓXIMA ETAPA: CERTIFICADOS */}
        <NextPageNav
          subtitle="PASSO 4 DE 5"
          label="Ver meus certificados e formações →"
          href="/certificados"
        />
      </PageTransition>

      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
