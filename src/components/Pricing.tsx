"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Sparkles, MessageCircle, ArrowRight, Box } from "lucide-react";
import { PLANS, Plan } from "@/config/site";
import { formatCurrency, generateWhatsAppLink } from "@/lib/utils";

export function Pricing() {
  const [selectedPlanId, setSelectedPlanId] = useState<"plus" | "pro">("pro");
  const [domainYears, setDomainYears] = useState<1 | 2 | 3>(1);

  const selectedPlan = PLANS.find((p) => p.id === selectedPlanId) || PLANS[1];
  const currentPrice = selectedPlan.pricing[domainYears];

  const handleSelectPlan = (id: "plus" | "pro") => {
    setSelectedPlanId(id);
  };

  return (
    <section id="planos" className="py-24 sm:py-32 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-b from-sky-500/10 via-purple-500/5 to-transparent blur-3xl pointer-events-none rounded-full" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative">
        {/* Cabeçalho */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs font-mono text-emerald-400 mb-4">
            TRANSPARÊNCIA E VALOR REAL
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            Planos claros, sem surpresas nem custos ocultos.
          </h2>
          <p className="mt-4 text-base text-slate-400">
            Escolha o modelo que melhor atende ao seu momento. Ambos incluem site completo, suporte e domínio pelo período contratado.
          </p>

          {/* Seletor de Período de Domínio com Tabs Interativas */}
          <div className="mt-10 inline-flex p-1.5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md">
            {[1, 2, 3].map((years) => (
              <button
                key={years}
                onClick={() => setDomainYears(years as 1 | 2 | 3)}
                className={`relative px-5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
                  domainYears === years ? "text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {domainYears === years && (
                  <motion.div
                    layoutId="domainYearIndicator"
                    className="absolute inset-0 bg-white/10 rounded-xl border border-white/20 shadow-sm"
                    transition={{ type: "spring", stiffness: 350, damping: 25 }}
                  />
                )}
                <span className="relative z-10">
                  {years === 1 ? "1 ano de domínio" : `${years} anos de domínio`}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Grade de Planos Lado a Lado */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {PLANS.map((plan: Plan) => {
            const isSelected = selectedPlanId === plan.id;
            const price = plan.pricing[domainYears];

            return (
              <motion.div
                key={plan.id}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                onClick={() => handleSelectPlan(plan.id)}
                className={`cursor-pointer relative rounded-3xl p-8 sm:p-10 flex flex-col justify-between transition-all duration-300 ${
                  isSelected
                    ? "glass-panel border-sky-400/50 shadow-2xl shadow-sky-950/40 ring-1 ring-sky-400/40"
                    : "bg-[#0E111B]/60 border border-white/[0.08] hover:border-white/20 opacity-90"
                }`}
              >
                {/* Badge de Destaque Superior */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                      <span>Plano {plan.name}</span>
                      {plan.isPopular && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono font-medium px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
                          <Sparkles className="w-3 h-3 text-sky-400" />
                          Recomendado
                        </span>
                      )}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 mt-1">{plan.tagline}</p>
                  </div>

                  {/* Radio Visual Indicator */}
                  <div
                    className={`w-6 h-6 rounded-full border flex items-center justify-center transition-all ${
                      isSelected
                        ? "border-sky-400 bg-sky-500 text-slate-950"
                        : "border-slate-600 bg-white/[0.02]"
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </div>

                {/* Exibição do Preço com Animação Fluida */}
                <div className="py-6 border-y border-white/[0.08] my-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-mono uppercase text-slate-400">Total:</span>
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={`${plan.id}-${domainYears}-${price}`}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white"
                      >
                        {formatCurrency(price)}
                      </motion.span>
                    </AnimatePresence>
                    <span className="text-xs text-slate-400 font-mono">
                      / com {domainYears === 1 ? "1 ano" : `${domainYears} anos`}
                    </span>
                  </div>
                  <p className="text-[12px] text-slate-500 mt-1 font-mono">
                    Hospedagem, suporte e domínio inclusos sem mensalidades surpresa.
                  </p>
                </div>

                {/* Destaque Exclusivo do Plano Pro (Plaquinha 3D) */}
                {plan.id === "pro" && (
                  <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-sky-500/10 via-purple-500/10 to-transparent border border-sky-400/20 flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-sky-500/20 text-sky-300 shrink-0 mt-0.5">
                      <Box className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-sky-200 block">
                        Diferencial Físico Exclusivo:
                      </span>
                      <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                        Plaquinha física com a logo da sua empresa em Impressão 3D, QR code integrado e acabamento na sua paleta de cores.
                      </p>
                    </div>
                  </div>
                )}

                {/* Lista de Recursos / Benefícios */}
                <div className="space-y-3 mb-8 flex-1">
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-400 block mb-2">
                    O que está incluso:
                  </span>
                  {plan.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                      <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Botão de Contratação Direto para WhatsApp */}
                <motion.a
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  href={generateWhatsAppLink({
                    planName: plan.name,
                    domainYears,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full py-4 px-6 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                    isSelected
                      ? "bg-gradient-to-r from-sky-400 to-indigo-400 text-slate-950 shadow-sky-500/20 hover:brightness-110"
                      : "bg-white/[0.06] hover:bg-white/[0.1] text-white border border-white/10"
                  }`}
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>Contratar no WhatsApp</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.a>
              </motion.div>
            );
          })}
        </div>

        {/* Caixa de Resumo Rápido da Escolha Atual */}
        <div className="mt-12 max-w-xl mx-auto text-center p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
          <p className="text-xs text-slate-400">
            Você está selecionando:{" "}
            <span className="text-white font-semibold">
              Plano {selectedPlan.name} ({domainYears === 1 ? "1 ano" : `${domainYears} anos`})
            </span>{" "}
            por <span className="text-emerald-400 font-bold">{formatCurrency(currentPrice)}</span>.
            Ao clicar, seu WhatsApp abrirá com tudo preenchido automaticamente.
          </p>
        </div>
      </div>
    </section>
  );
}
