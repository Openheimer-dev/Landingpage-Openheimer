"use client";

import { useState } from "react";
import { SaaSInfo } from "./saas-info";
import { motion, useReducedMotion } from "motion/react";
import { Check, ArrowUpRight } from "lucide-react";
import { LiquidGlassCard } from "./glass";
import { ContactButton, Logo } from "./ui";
import {
  durations,
  type Duration,
  planPrices,
  premiumBilling,
  formatPrice,
} from "@/lib/pricing";
import { useI18n } from "@/lib/i18n/context";

export function Pricing() {
  const { t } = useI18n();
  const [duration, setDuration] = useState<Duration>(1);
  const reduced = useReducedMotion();

  const plansList = [
    {
      id: "essencial" as const,
      popular: false,
      data: t.pricing.plans.essencial,
    },
    {
      id: "premium" as const,
      popular: true,
      data: t.pricing.plans.premium,
    },
  ];

  return (
    <>
      <fieldset className="duration-selector">
        <legend>{t.pricing.durationLegend}</legend>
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
                {year}{" "}
                {year === 1
                  ? t.pricing.yearSingular
                  : t.pricing.yearPlural}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="plans-grid" data-duration={duration}>
        {plansList.map(({ id, popular, data }) => {
          const planMsg = t.pricing.planMessage(
            data.name,
            duration,
            duration === 1,
          );
          return (
            <LiquidGlassCard
              key={id}
              variant={popular ? "dark" : "interactive"}
              className={`plan ${popular ? "plan-featured" : ""}`}
              data-plan={id}
            >
              <div className="plan-header">
                <span className="plan-mark">
                  {popular ? (
                    <Logo light symbol />
                  ) : (
                    <ArrowUpRight size={28} strokeWidth={1.3} aria-hidden="true" />
                  )}
                </span>
                {popular && (
                  <span className="popular-label">
                    {t.pricing.featuredBadge}
                  </span>
                )}
              </div>
              <div className="plan-name">
                <h3>{data.name}</h3>
                {id === "premium" && <SaaSInfo />}
              </div>
              <p>{data.description}</p>
              <div className="price-block">
                <div
                  className="plan-price"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  <motion.strong
                    key={duration}
                    initial={reduced ? false : { opacity: 0.4, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduced ? 0 : 0.22 }}
                    data-price={
                      id === "premium"
                        ? premiumBilling.setup
                        : planPrices[id][duration]
                    }
                  >
                    {formatPrice(
                      id === "premium"
                        ? premiumBilling.setup
                        : planPrices[id][duration],
                    )}
                  </motion.strong>
                  {id === "premium" && (
                    <span className="monthly-price">
                      + {formatPrice(premiumBilling.monthly[duration])}
                      <small>{t.pricing.perMonth}</small>
                    </span>
                  )}
                </div>
                {id === "premium" && (
                  <span className="price-note">
                    {t.pricing.freeMonthBadge}
                  </span>
                )}
              </div>
              <ul className="plan-features">
                {data.items.map((item) => (
                  <li key={item}>
                    <Check size={18} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <ContactButton message={planMsg}>
                {data.cta}
              </ContactButton>
            </LiquidGlassCard>
          );
        })}
      </div>

      <div className="pricing-notice">
        <p className="pricing-currency-note">{t.pricing.currencyNotice}</p>
      </div>

      <div className="pricing-conditions" data-reveal>
        <ul>
          {t.pricing.conditions.map((condition) => (
            <li key={condition}>{condition}</li>
          ))}
        </ul>
      </div>
    </>
  );
}
