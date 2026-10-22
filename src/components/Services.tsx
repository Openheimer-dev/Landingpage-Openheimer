"use client";

import { motion } from "framer-motion";
import { Globe, Wrench, Rocket, Palette, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { SERVICES } from "@/config/site";

const serviceIcons = {
  criacao: Globe,
  manutencao: Wrench,
  upgrades: Rocket,
  design: Palette,
};

const serviceDetails = {
  criacao: [
    "Estrutura otimizada para vendas e captação",
    "Carregamento ultra-rápido no celular e desktop",
    "Integração nativa de formulários e WhatsApp",
  ],
  manutencao: [
    "Backups regulares e prevenção de falhas",
    "Atualizações de segurança e monitoramento 24/7",
    "Suporte ágil para modificações e ajustes",
  ],
  upgrades: [
    "Modernização visual completa de sites antigos",
    "Aceleração extrema de tempo de carregamento",
    "Adaptação para novas resoluções e telas",
  ],
  design: [
    "Protótipos funcionais e estética exclusiva",
    "Tipografia refinada e equilíbrio cromático",
    "Micro-interações que guiam o olhar do cliente",
  ],
};

const containerVariants: any = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const cardVariants: any = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

export function Services() {
  return (
    <section id="servicos" className="py-24 sm:py-32 relative">
      {/* Detalhe de iluminação sutil */}
      <div className="absolute top-1/2 left-0 w-72 h-72 bg-sky-500/5 blur-3xl pointer-events-none rounded-full" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Cabeçalho da Seção */}
        <div className="max-w-2xl mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs font-mono text-sky-300 mb-4">
            SERVIÇOS DE ENGENHARIA &amp; DESIGN
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
            Tudo o que sua presença digital precisa para se destacar da concorrência.
          </h2>
          <p className="mt-4 text-base text-slate-400">
            Cada etapa é executada com rigor estético e excelência técnica, eliminando gambiarras e construindo bases duradouras.
          </p>
        </div>

        {/* Grid de Cards no Estilo Programa */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {SERVICES.map((service) => {
            const Icon = serviceIcons[service.id as keyof typeof serviceIcons] || Globe;
            const details = serviceDetails[service.id as keyof typeof serviceDetails] || [];

            return (
              <motion.div
                key={service.id}
                variants={cardVariants}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="group relative rounded-2xl glass-panel p-8 border border-white/[0.08] hover:border-sky-500/30 transition-all duration-300 flex flex-col justify-between"
              >
                {/* Linha superior: Tag + Métrica */}
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-[11px] font-mono tracking-wider uppercase px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.06] text-slate-300">
                      {service.tag}
                    </span>
                    <span className="text-xs font-mono text-slate-500 group-hover:text-sky-400 transition-colors">
                      {service.metric}
                    </span>
                  </div>

                  {/* Ícone e Título */}
                  <div className="w-12 h-12 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-sky-400 mb-5 group-hover:bg-sky-500/10 group-hover:border-sky-500/30 transition-all">
                    <Icon className="w-6 h-6" />
                  </div>

                  <h3 className="text-xl font-bold text-white tracking-tight group-hover:text-sky-300 transition-colors flex items-center justify-between">
                    <span>{service.title}</span>
                    <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-sky-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </h3>

                  <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">
                    {service.description}
                  </p>

                  {/* Bullet points de acabamento */}
                  <div className="mt-6 pt-5 border-t border-white/[0.06] space-y-2">
                    {details.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 text-xs text-slate-400">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400/80 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Barra decorativa sutil inferior */}
                <div className="mt-6 pt-2">
                  <div className="h-0.5 w-full bg-white/[0.03] rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-sky-400 to-indigo-500 w-0 group-hover:w-full transition-all duration-500 ease-out" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
