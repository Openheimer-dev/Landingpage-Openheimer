"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { NextPageNav } from "@/components/NextPageNav";
import { PageTransition } from "@/components/PageTransition";
import { PLANS, Plan } from "@/config/site";
import { formatCurrency, generateWhatsAppLink } from "@/lib/utils";
import { Check, Sparkles, MessageCircle, ArrowRight, Box } from "lucide-react";

export default function PlansPage() {
  const [selectedPlanId, setSelectedPlanId] = useState<"plus" | "pro">("pro");
  const [domainYears, setDomainYears] = useState<1 | 2 | 3>(1);

  const selectedPlan = PLANS.find((p) => p.id === selectedPlanId) || PLANS[1];
  const currentPrice = selectedPlan.pricing[domainYears];

  return (
    <main className="min-h-screen relative bg-[#08090E] text-slate-100 overflow-x-hidden">
      <Header />

      <PageTransition>
        <section className="pt-32 pb-20 sm:pt-40 sm:pb-24 relative">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            {/* Header */}
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 block mb-2">
                MEUS PLANOS E PREÇOS
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Preços justos, transparentes e sem custos escondidos.
              </h1>
              <p className="mt-4 text-base text-slate-400">
                Selecione o plano ideal e o período de domínio desejado. O valor atualiza na hora e você já me chama no WhatsApp com a mensagem pronta.
              </p>

              {/* Seletor de Período de Domínio com layoutId animado */}
              <div className="mt-8 inline-flex p-1.5 rounded-xl bg-white/[0.04] border border-white/10 relative">
                {[1, 2, 3].map((years) => (
                  <button
                    key={years}
                    onClick={() => setDomainYears(years as 1 | 2 | 3)}
                    className={`relative px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                      domainYears === years
                        ? "text-white font-semibold"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {domainYears === years && (
                      <motion.div
                        layoutId="domainTab"
                        className="absolute inset-0 bg-white/10 rounded-lg border border-white/20"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">
                      {years === 1 ? "1 ano de domínio" : `${years} anos de domínio`}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Grid dos Planos Plus e Pro */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              {PLANS.map((plan: Plan) => {
                const isSelected = selectedPlanId === plan.id;
                const price = plan.pricing[domainYears];

                return (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`cursor-pointer rounded-2xl p-7 sm:p-8 flex flex-col justify-between transition-colors ${
                      isSelected
                        ? "glass-panel border-sky-400/50 ring-1 ring-sky-400/40"
                        : "bg-[#0E111B]/60 border border-white/[0.08] hover:border-white/20"
                    }`}
                  >
                    <div>
                      {/* Topo do Card */}
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                            <span>Plano {plan.name}</span>
                            {plan.isPopular && (
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
                                Mais Completo
                              </span>
                            )}
                          </h2>
                          <p className="text-xs text-slate-400 mt-1">{plan.tagline}</p>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                            isSelected
                              ? "border-sky-400 bg-sky-500 text-slate-950"
                              : "border-slate-600 bg-white/[0.02]"
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </div>

                      {/* Preço do Card com Animação de Roleta 3D Fluida */}
                      <div className="py-4 border-y border-white/[0.08] my-4 overflow-hidden">
                        <div className="flex items-baseline gap-2">
                          <div className="h-11 sm:h-12 flex items-center overflow-hidden">
                            <AnimatePresence mode="popLayout" initial={false}>
                              <motion.span
                                key={`${plan.id}-${domainYears}-${price}`}
                                initial={{ y: 24, opacity: 0, rotateX: -60 }}
                                animate={{ y: 0, opacity: 1, rotateX: 0 }}
                                exit={{ y: -24, opacity: 0, rotateX: 60 }}
                                transition={{
                                  type: "spring",
                                  stiffness: 350,
                                  damping: 24,
                                }}
                                className="text-3xl sm:text-4xl font-extrabold text-white block origin-center"
                              >
                                {formatCurrency(price)}
                              </motion.span>
                            </AnimatePresence>
                          </div>
                          <span className="text-xs text-slate-400 font-mono">
                            / por {domainYears === 1 ? "1 ano" : `${domainYears} anos`}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 font-mono">
                          Hospedagem, meu suporte e domínio inclusos no valor.
                        </p>
                      </div>

                      {/* Diferencial 3D do Plano Pro */}
                      {plan.id === "pro" && (
                        <div className="mb-5 p-3.5 rounded-xl bg-sky-500/10 border border-sky-400/20 flex items-start gap-2.5">
                          <Box className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="text-xs font-semibold text-sky-200 block">
                              Diferencial Físico:
                            </span>
                            <p className="text-xs text-slate-300 mt-0.5">
                              Plaquinha com a logo da sua empresa em Impressão 3D, QR code direto para o site e sua paleta de cores.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Lista de Recursos */}
                      <div className="space-y-2.5 mb-6">
                        <span className="text-xs font-mono uppercase text-slate-400 block mb-1">
                          O que você recebe:
                        </span>
                        {plan.features.map((feature, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Botão de Ação Direta para WhatsApp */}
                    <a
                      href={generateWhatsAppLink({
                        planName: plan.name,
                        domainYears,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full py-3.5 px-5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-transform active:scale-[0.98] ${
                        isSelected
                          ? "bg-white text-slate-950 hover:bg-slate-100"
                          : "bg-white/[0.06] text-white hover:bg-white/[0.1] border border-white/10"
                      }`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{plan.ctaText} no WhatsApp</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                );
              })}
            </div>

            {/* Resumo da Escolha */}
            <div className="mt-8 text-center p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] max-w-lg mx-auto">
              <p className="text-xs text-slate-400">
                Selecionado: <span className="text-white font-semibold">Plano {selectedPlan.name} ({domainYears === 1 ? "1 ano" : `${domainYears} anos`})</span> por <span className="text-emerald-400 font-bold">{formatCurrency(currentPrice)}</span>.
              </p>
            </div>
          </div>
        </section>

        {/* PRÓXIMA ETAPA: SOBRE MIM */}
        <NextPageNav
          subtitle="PASSO 3 DE 5"
          label="Conhecer minha trajetória e o projeto GStudy →"
          href="/sobre"
        />
      </PageTransition>

      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
