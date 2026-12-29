"use client";

import { ArrowUpRight, Check, Code2, Palette, ShieldCheck, Workflow } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { whatsappUrl } from "@/lib/site-config";
import { GlowCard } from "./glow-card";
import { PublicPage } from "./public-page";

const icons = [Palette, Code2, Workflow, ShieldCheck];

export function ServicesView() {
  const { t } = useI18n();

  return (
    <PublicPage className="oh-services-page">
      <div className="oh-page-pad">
        <header className="oh-page-head" data-enter>
          <div className="oh-page-head-copy">
            <p className="oh-eyebrow">{t.services.eyebrow}</p>
            <h1>{t.services.title}</h1>
          </div>
          <p className="oh-page-head-desc">{t.services.description}</p>
        </header>

        <div className="oh-service-grid">
          {t.services.items.map((service, index) => {
            const Icon = icons[index] || Code2;
            const href = whatsappUrl(service.message);
            return (
              <div className="oh-service-item" key={service.title} data-enter>
                <GlowCard className="oh-service-card">
                  <div className="oh-service-top">
                    <span className="oh-service-icon">
                      <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span className="oh-service-index" aria-hidden="true">
                      0{index + 1}
                    </span>
                  </div>
                  <div className="oh-service-copy">
                    <h2>{service.title}</h2>
                    <p className="oh-service-tagline">{service.tagline}</p>
                    <p className="oh-service-desc">{service.description}</p>
                  </div>
                  <div className="oh-service-deliverables">
                    <span className="oh-deliverables-label">
                      {t.services.deliverablesLabel}
                    </span>
                    <ul>
                      {service.deliverables.map((item) => (
                        <li key={item}>
                          <Check size={14} aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="oh-btn oh-btn--ghost oh-service-cta"
                    >
                      {service.cta}
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  )}
                </GlowCard>
              </div>
            );
          })}
        </div>
      </div>
    </PublicPage>
  );
}
