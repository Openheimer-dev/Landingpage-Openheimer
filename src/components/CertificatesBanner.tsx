"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Award, ArrowRight, ShieldCheck, CheckCircle } from "lucide-react";
import { CERTIFICATES_DATA } from "@/data/certificates";

export function CertificatesBanner() {
  const count = CERTIFICATES_DATA.length;

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="relative rounded-3xl p-8 sm:p-14 glass-panel border border-sky-500/20 shadow-2xl overflow-hidden group">
          {/* Efeito de Luz & Gradientes de Fundo */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-sky-500/20 via-indigo-500/10 to-transparent blur-3xl pointer-events-none rounded-full" />
          <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-purple-600/15 blur-3xl pointer-events-none rounded-full" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-xs font-mono text-sky-300 mb-4">
                <Award className="w-3.5 h-3.5 text-sky-400" />
                FORMAÇÃO &amp; CREDIBILIDADE
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Mais de {count} certificações comprovando domínio técnico.
              </h2>

              <p className="mt-4 text-base text-slate-300 leading-relaxed">
                Não trabalho com palpites. Meu código e processos são respaldados por cursos avançados em React, Next.js, Design Systems, TypeScript e Performance Web.
              </p>

              {/* Badges de Destaque */}
              <div className="mt-6 flex flex-wrap gap-4 text-xs text-slate-300">
                <div className="flex items-center gap-1.5 bg-white/[0.04] px-3 py-1 rounded-full border border-white/10">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Galeria de Certificados Verificada</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/[0.04] px-3 py-1 rounded-full border border-white/10">
                  <CheckCircle className="w-4 h-4 text-sky-400" />
                  <span>Visualização em Alta Resolução</span>
                </div>
              </div>
            </div>

            {/* BOTÃO GRANDE E MUITO CLARO DE NAVEGAÇÃO PARA PÁGINA 2 */}
            <div className="shrink-0 flex flex-col sm:flex-row items-center gap-4">
              <motion.div
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <Link
                  href="/certificados"
                  className="relative group inline-flex items-center justify-center gap-3 px-8 py-5 rounded-2xl text-base sm:text-lg font-bold bg-gradient-to-r from-sky-400 via-indigo-400 to-sky-300 text-slate-950 shadow-2xl shadow-sky-400/30 hover:shadow-sky-400/50 transition-all duration-300 ring-2 ring-white/40"
                >
                  <span>Ver meus certificados</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
