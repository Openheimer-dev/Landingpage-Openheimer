"use client";

import { motion } from "framer-motion";
import { Terminal, Code2, ExternalLink, Sparkles, CheckCircle2 } from "lucide-react";
import { SITE_CONFIG, GSTUDY_PROJECT } from "@/config/site";

export function About() {
  return (
    <section id="sobre" className="py-24 sm:py-32 relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Coluna Esquerda: Elemento Visual Autoral & Monograma (SEM FOTO) */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-sm">
              {/* Glow perimetral */}
              <div className="absolute inset-0 bg-gradient-to-tr from-sky-500/20 to-purple-600/20 rounded-3xl blur-2xl -z-10" />

              {/* Bloco Gráfico Escultural */}
              <div className="glass-panel rounded-3xl p-8 border border-white/10 shadow-2xl relative overflow-hidden">
                <div className="flex items-center justify-between pb-6 border-b border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="text-[11px] font-mono text-slate-400 uppercase tracking-widest">
                      PERFIL TÉCNICO
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-sky-400">STATUS: ATIVO</span>
                </div>

                {/* Monograma de Iniciais MCO Estilizado com Efeito Tridimensional */}
                <div className="py-10 flex flex-col items-center justify-center text-center">
                  <div className="relative w-28 h-28 rounded-2xl bg-gradient-to-br from-white/10 via-white/[0.03] to-transparent border border-white/15 flex items-center justify-center shadow-inner group">
                    {/* Linhas de grade sutis */}
                    <div className="absolute inset-2 border border-white/[0.05] rounded-xl" />
                    <span className="text-4xl font-extrabold tracking-tighter bg-gradient-to-br from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                      {SITE_CONFIG.brandMark}
                    </span>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                      className="absolute -inset-1 rounded-2xl border border-sky-400/20 border-dashed pointer-events-none"
                    />
                  </div>

                  <h3 className="text-lg font-bold text-white mt-6 tracking-tight">
                    {SITE_CONFIG.author.name}
                  </h3>
                  <p className="text-xs text-sky-400 font-mono mt-1">
                    {SITE_CONFIG.author.role}
                  </p>
                  <p className="text-xs text-slate-400 mt-2">
                    {SITE_CONFIG.author.experience}
                  </p>
                </div>

                {/* Métricas / Badges Técnicos */}
                <div className="pt-6 border-t border-white/[0.06] grid grid-cols-2 gap-3 text-center">
                  <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                    <span className="text-xs font-bold text-white block">100% Autoral</span>
                    <span className="text-[10px] text-slate-500 font-mono uppercase">Sem modelos prontos</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                    <span className="text-xs font-bold text-emerald-400 block">Modern Stack</span>
                    <span className="text-[10px] text-slate-500 font-mono uppercase">Next.js &amp; Motion</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Coluna Direita: Biografia e Card de Prova de Trabalho (GStudy) */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs font-mono text-purple-300 mb-4">
                SOBRE MIM &amp; FILOSOFIA
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                Engenharia de precisão para negócios que não aceitam parecer genéricos.
              </h2>
              <div className="mt-5 space-y-4 text-sm sm:text-base text-slate-400 leading-relaxed font-normal">
                <p>
                  Sou desenvolvedor e designer focado na interseção entre estética visual refinada e código de alta performance. Acredito que um site deve ser muito mais do que um cartão de visitas digital: é a principal vitrine da credibilidade do seu negócio.
                </p>
                <p>
                  Ao invés de layouts engessados e pesados de construtores genéricos, utilizo arquiteturas modernas baseadas em Next.js, TypeScript e Tailwind CSS, garantindo que seu site carregue instantaneamente em qualquer dispositivo.
                </p>
              </div>
            </div>

            {/* Card de Prova de Trabalho: GStudy */}
            <div className="rounded-3xl glass-panel p-6 sm:p-8 border border-white/10 relative overflow-hidden group hover:border-sky-500/30 transition-all duration-300">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-mono uppercase bg-sky-500/10 text-sky-300 border border-sky-500/20">
                    {GSTUDY_PROJECT.tag}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    {GSTUDY_PROJECT.category}
                  </span>
                </div>
                <a
                  href={GSTUDY_PROJECT.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono hover:text-emerald-300"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{GSTUDY_PROJECT.displayUrl} ↗</span>
                </a>
              </div>

              <h3 className="text-2xl font-bold text-white tracking-tight group-hover:text-sky-300 transition-colors">
                {GSTUDY_PROJECT.title}
              </h3>
              <p className="text-xs font-medium text-slate-300 mt-1">
                {GSTUDY_PROJECT.subtitle}
              </p>

              <p className="text-xs sm:text-sm text-slate-400 mt-3 leading-relaxed">
                {GSTUDY_PROJECT.description}
              </p>

              {/* Stack de Tecnologias Usadas */}
              <div className="mt-5 pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {GSTUDY_PROJECT.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <a
                  href={GSTUDY_PROJECT.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-mono text-sky-400 hover:text-sky-300 flex items-center gap-1"
                >
                  <span>Ver projeto online</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
