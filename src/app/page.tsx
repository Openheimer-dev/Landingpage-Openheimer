import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { NextPageNav } from "@/components/NextPageNav";
import { PageTransition } from "@/components/PageTransition";
import { SITE_CONFIG, SERVICES } from "@/config/site";
import { generateWhatsAppLink } from "@/lib/utils";
import { ArrowRight, MessageCircle, Sparkles, Layers, ShieldCheck, Zap } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen relative bg-[#08090E] text-slate-100 overflow-x-hidden">
      <Header />

      <PageTransition>
        {/* HERO SECTION */}
        <section className="pt-32 pb-16 sm:pt-40 sm:pb-24 relative">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
            {/* Slogan & Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs text-slate-300 mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="font-mono uppercase tracking-widest text-[11px] text-slate-300">
                {SITE_CONFIG.slogan}
              </span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400">Design &amp; Engenharia Front-end</span>
            </div>

            {/* Título Principal */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight">
              Seu negócio merece um site que passe confiança.
            </h1>

            {/* Subtítulo */}
            <p className="mt-5 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
              {SITE_CONFIG.description}
            </p>

            {/* CTAs Principais da Home */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                href="/servicos"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold bg-white text-slate-950 hover:bg-slate-100 transition-colors shadow-md"
              >
                <span>Conhecer meus serviços</span>
                <ArrowRight className="w-4 h-4 text-slate-950" />
              </Link>

              <Link
                href="/planos"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold bg-white/[0.05] border border-white/15 text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
              >
                <span>Ver planos e preços</span>
              </Link>

              <a
                href={generateWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Chamar no WhatsApp</span>
              </a>
            </div>

            {/* Mockup Tecnológico Leve e Estático (sem lag) */}
            <div className="mt-14 max-w-4xl mx-auto rounded-2xl glass-panel p-4 sm:p-5 border border-white/10 text-left">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-[11px] font-mono text-slate-500 ml-2 hidden sm:inline">
                    miguel-openheimer.dev / studio-experience
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  Lighthouse 100/100
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-xl bg-white/[0.02] border border-white/[0.05] p-4">
                  <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center text-sky-400 mb-2">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h4 className="text-sm font-semibold text-white">Design Autoral</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Não uso modelos prontos. Construo cada tela de forma única para a sua marca.
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.02] border border-white/[0.05] p-4">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-2">
                    <Zap className="w-4 h-4" />
                  </div>
                  <h4 className="text-sm font-semibold text-white">Velocidade Extrema</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Carregamento instantâneo em CDN global, evitando perda de potenciais clientes.
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.02] border border-white/[0.05] p-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 mb-2">
                    <Layers className="w-4 h-4" />
                  </div>
                  <h4 className="text-sm font-semibold text-white">Animações Fluidas</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Micro-interações suaves e elegantes projetadas para rodar a 60 FPS sem travar.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RESUMO RÁPIDO DOS SERVIÇOS NA HOME */}
        <section className="py-16 border-t border-white/[0.06] bg-[#07090F]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-sky-400 block mb-1">
                  O QUE FAÇO
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Serviços especializados para o seu negócio
                </h2>
              </div>
              <Link
                href="/servicos"
                className="text-xs font-semibold text-sky-300 hover:text-white flex items-center gap-1 group"
              >
                <span>Ver detalhes dos serviços</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {SERVICES.map((s) => (
                <div key={s.id} className="p-5 rounded-2xl glass-panel border border-white/[0.08]">
                  <span className="text-[11px] font-mono text-slate-500 block mb-2">{s.metric}</span>
                  <h3 className="text-base font-bold text-white mb-1.5">{s.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* GUIA PARA A PRÓXIMA PÁGINA (SERVIÇOS) */}
        <NextPageNav
          subtitle="PASSO 1 DE 5"
          label="Ver todos os serviços em detalhes →"
          href="/servicos"
        />
      </PageTransition>

      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
