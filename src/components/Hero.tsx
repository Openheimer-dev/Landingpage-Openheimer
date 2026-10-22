"use client";

import { motion } from "framer-motion";
import { ArrowRight, MessageCircle, Sparkles, Layers, ShieldCheck, Zap } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { generateWhatsAppLink } from "@/lib/utils";

export function Hero() {
  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
      {/* Luzes de Fundo e Gradientes Sutis */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-sky-500/10 via-indigo-500/10 to-transparent blur-3xl pointer-events-none rounded-full" />
      <div className="absolute top-1/3 right-10 w-[300px] h-[250px] bg-violet-600/10 blur-3xl pointer-events-none rounded-full" />

      {/* Grid de background sutil */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255, 255, 255, 0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.4) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center">
        {/* Badge Editorial / Status */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs text-slate-300 mb-8 backdrop-blur-sm"
        >
          <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping opacity-75" />
          <span className="font-mono uppercase tracking-widest text-[11px] text-slate-300">
            {SITE_CONFIG.slogan}
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400">Design &amp; Engenharia Front-end</span>
        </motion.div>

        {/* Título Principal de Alto Impacto */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white max-w-4xl leading-[1.08]"
        >
          Sites que respiram sofisticação, velocidade e{" "}
          <span className="bg-gradient-to-r from-sky-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
            conversão real.
          </span>
        </motion.h1>

        {/* Subtítulo Curto e Elegante */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="mt-6 text-base sm:text-lg lg:text-xl text-slate-400 max-w-2xl font-normal leading-relaxed"
        >
          {SITE_CONFIG.description}
        </motion.p>

        {/* CTAs Duplos */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
          className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
        >
          <motion.a
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            href="#planos"
            className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-semibold bg-white text-slate-950 hover:bg-slate-100 transition-colors shadow-xl shadow-white/10"
          >
            <span>Ver planos e preços</span>
            <ArrowRight className="w-4 h-4 text-slate-900" />
          </motion.a>

          <motion.a
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            href={generateWhatsAppLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-semibold bg-white/[0.05] border border-white/15 text-slate-200 hover:text-white hover:bg-white/10 transition-colors backdrop-blur-sm"
          >
            <MessageCircle className="w-4 h-4 text-emerald-400" />
            <span>Chamar no WhatsApp</span>
          </motion.a>
        </motion.div>

        {/* Mockup Tecnológico Animado Estilo Programa (Visão de Produto / Painel) */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-16 w-full max-w-4xl relative"
        >
          {/* Brilho atrás do frame */}
          <div className="absolute inset-0 bg-gradient-to-b from-sky-500/20 via-indigo-500/10 to-transparent blur-2xl -z-10 rounded-2xl" />

          {/* Browser / App Frame */}
          <div className="glass-panel rounded-2xl p-2 sm:p-3 border border-white/15 shadow-2xl shadow-black/80">
            {/* Header do Mockup */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-white/[0.06] mb-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="text-[11px] font-mono text-slate-500 ml-2 hidden sm:inline">
                  miguel-openheimer.dev / studio-experience
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  Lighthouse 100/100
                </span>
              </div>
            </div>

            {/* Conteúdo do Mockup Interativo em 3 Colunas Inspirado no Programa */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-2 text-left">
              {/* Card 1: UI Engine */}
              <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-4 flex flex-col justify-between hover:border-sky-500/30 transition-colors">
                <div>
                  <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 mb-3">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h4 className="text-sm font-semibold text-white">Design Autoral</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Zero templates padronizados. Interfaces sob medida que elevam a percepção de valor da sua marca.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/[0.05] flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <span>FRAMEWORK</span>
                  <span className="text-sky-300">Next.js + Tailwind</span>
                </div>
              </div>

              {/* Card 2: Performance Real */}
              <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-4 flex flex-col justify-between hover:border-indigo-500/30 transition-colors">
                <div>
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-3">
                    <Zap className="w-4 h-4" />
                  </div>
                  <h4 className="text-sm font-semibold text-white">Velocidade Extrema</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Carregamento instantâneo abaixo de 1 segundo para garantir que você nunca perca um cliente.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/[0.05] flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <span>TEMPO DE RESPOSTA</span>
                  <span className="text-emerald-300">&lt; 280ms Edge</span>
                </div>
              </div>

              {/* Card 3: Experiência & Conversão */}
              <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-4 flex flex-col justify-between hover:border-purple-500/30 transition-colors">
                <div>
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-3">
                    <Layers className="w-4 h-4" />
                  </div>
                  <h4 className="text-sm font-semibold text-white">Framer Motion</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Micro-interações fluidas e físicas de mola que deixam a navegação suave e memorável.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/[0.05] flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <span>TAXA DE QUADROS</span>
                  <span className="text-purple-300">60 FPS Fluid</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Barra de Prova / Credenciais Estilo Programa */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-14 pt-8 border-t border-white/[0.06] w-full max-w-4xl flex flex-wrap items-center justify-center gap-8 sm:gap-12 text-slate-500 text-xs uppercase tracking-wider font-mono"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-sky-400" />
            <span>Código Limpo &amp; Escalável</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
            <span>Mobile-First Impecável</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
            <span>SEO &amp; Performance Otimizados</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
            <span>Suporte Humanizado</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
