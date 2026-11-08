"use client";

import { SaaSInfo } from "./saas-info";
import { Check, ArrowUpRight } from "lucide-react";
import { LiquidGlassCard } from "./glass";
import { ContactButton, Logo } from "./ui";
import { useI18n } from "@/lib/i18n/context";

export function Pricing() {
  const { t } = useI18n();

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
      <div className="plans-grid">
        {plansList.map(({ id, popular, data }) => {
          const planMsg = t.pricing.planMessage(data.name);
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
              <p className="plan-description">{data.description}</p>

              <div className="quote-block">
                <span className="quote-badge">{t.pricing.quoteBadge}</span>
                <p className="quote-note">{t.pricing.quoteDescription}</p>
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
