"use client";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, ArrowUpRight } from "lucide-react";
import { LiquidGlassCard } from "./glass";
import { ContactButton, Logo } from "./ui";
import {
  durations,
  type Duration,
  commercialPlans,
  planPrices,
  premiumBilling,
  pricingConditions,
  formatPrice,
  planMessage,
} from "@/lib/pricing";
export function Pricing() {
  const [duration, setDuration] = useState<Duration>(1);
  const reduced = useReducedMotion();
  return (
    <>
      <fieldset className="duration-selector">
        <legend>Escolha a duração do seu plano</legend>
        <div className="duration-options">
          {durations.map((year) => (
            <label key={year} className={year === duration ? "selected" : ""}>
              <input
                type="radio"
                name="plan-duration"
                value={year}
                checked={year === duration}
                onChange={() => setDuration(year)}
              />
              {year === duration && (
                <motion.span
                  className="duration-indicator"
                  layoutId="plan-duration-indicator"
                  transition={{
                    duration: reduced ? 0 : 0.3,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                />
              )}
              <span>
                {year} {year === 1 ? "ano" : "anos"}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="plans-grid" data-duration={duration}>
        {commercialPlans.map((plan) => (
          <LiquidGlassCard
            key={plan.id}
            className={`plan ${plan.popular ? "plan-featured" : ""}`}
            data-plan={plan.id}
          >
            <div className="plan-header">
              <span className="plan-mark">
                {plan.popular ? (
                  <Logo light symbol />
                ) : (
                  <ArrowUpRight size={28} strokeWidth={1.3} />
                )}
              </span>
              {plan.popular && (
                <span className="popular-label">Mais Popular</span>
              )}
            </div>
            <h3>{plan.name}</h3>
            <p>{plan.description}</p>
            <div className="price-block">
              <div className="plan-price" aria-live="polite" aria-atomic="true">
                <motion.strong
                  key={duration}
                  initial={reduced ? false : { opacity: 0.4, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduced ? 0 : 0.22 }}
                  data-price={planPrices[plan.id][duration]}
                >
                  {formatPrice(planPrices[plan.id][duration])}
                </motion.strong>
                <span>
                  no período contratado de {duration}{" "}
                  {duration === 1 ? "ano" : "anos"}
                </span>
              </div>
              <p className="billing-composition">
                {plan.id === "premium"
                  ? `${formatPrice(premiumBilling.setup)} de implantação + ${duration * 12} × ${formatPrice(premiumBilling.monthly[duration])}`
                  : "Domínio, hospedagem e manutenção incluídos."}
              </p>
              {plan.id === "premium" && (
                <span className="recurring-label">
                  Implantação + cobrança mensal recorrente
                </span>
              )}
            </div>
            <ul>
              {plan.items.map((item) => (
                <li key={item}>
                  <Check size={16} />
                  {item}
                </li>
              ))}
            </ul>
            <ContactButton
              message={planMessage(plan.id, duration)}
              outline={!plan.popular}
            >
              {plan.cta}
            </ContactButton>
          </LiquidGlassCard>
        ))}
      </div>
      <aside className="pricing-conditions">
        <h3>Antes de começar, é bom saber.</h3>
        <ul>
          {pricingConditions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </aside>
    </>
  );
}
