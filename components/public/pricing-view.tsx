"use client";

import { ArrowUpRight, Check, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { whatsappUrl } from "@/lib/site-config";
import { PublicPage } from "./public-page";

export function PricingView() {
  const { t } = useI18n();

  return (
    <PublicPage className="oh-pricing-page">
      <div className="oh-page-pad">
        <header className="oh-page-head" data-enter>
          <div className="oh-page-head-copy">
            <p className="oh-eyebrow">{t.pricing.eyebrow}</p>
            <h1>{t.pricing.title}</h1>
          </div>
          <p className="oh-page-head-desc">{t.pricing.description}</p>
        </header>

        <div className="oh-plan-grid">
          {t.pricing.plans.map((plan, index) => {
            const featured = plan.id === "premium";
            const href = whatsappUrl(plan.message);
            return (
              <article
                key={plan.id}
                className={`oh-plan-card ${featured ? "is-featured" : ""}`}
                data-enter
              >
                <div className="oh-plan-head">
                  <span className="oh-plan-index" aria-hidden="true">
                    0{index + 1}
                  </span>
                  {featured && (
                    <span className="oh-plan-badge">
                      <Sparkles size={12} aria-hidden="true" />
                      {t.pricing.featuredBadge}
                    </span>
                  )}
                </div>
                <div className="oh-plan-copy">
                  <h2>{plan.name}</h2>
                  <p>{plan.description}</p>
                </div>
                <div className="oh-plan-price-block">
                  {plan.pricePrefix && (
                    <span className="oh-plan-prefix">{plan.pricePrefix}</span>
                  )}
                  <strong className="oh-plan-price">{plan.price}</strong>
                  {plan.priceSuffix && (
                    <span className="oh-plan-suffix">{plan.priceSuffix}</span>
                  )}
                  <p className="oh-plan-price-note">{plan.priceNote}</p>
                </div>
                <ul className="oh-plan-items">
                  {plan.items.map((item) => (
                    <li key={item}>
                      <Check size={15} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                {href && (
                  <a
                    className={`oh-btn ${featured ? "oh-btn--sand" : "oh-btn--ghost"} oh-plan-cta`}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {plan.cta}
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                )}
              </article>
            );
          })}
        </div>

        <div className="oh-plan-notes" data-enter>
          <p className="oh-plan-custom-note">{t.pricing.customNote}</p>
          <ul className="oh-plan-conditions">
            {t.pricing.conditions.map((condition) => (
              <li key={condition}>
                <span aria-hidden="true">—</span>
                {condition}
              </li>
            ))}
          </ul>
          <p className="oh-plan-currency">{t.pricing.currencyNotice}</p>
        </div>
      </div>
    </PublicPage>
  );
}
