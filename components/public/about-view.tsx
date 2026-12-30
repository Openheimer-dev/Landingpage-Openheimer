"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { PublicPage } from "./public-page";
import { OhBrandCard } from "./oh-brand-card";

export function AboutView() {
  const { locale, t } = useI18n();

  return (
    <PublicPage className="oh-about-page">
      <div className="oh-page-pad">
        <header className="oh-page-head" data-enter>
          <div className="oh-page-head-copy">
            <p className="oh-eyebrow">{t.pageTitles.about.eyebrow}</p>
            <h1>{t.pageTitles.about.title}</h1>
          </div>
          <p className="oh-page-head-desc">{t.about.signature}</p>
        </header>

        <div className="oh-about-layout" data-enter>
          <div className="oh-about-lead">
            <p className="oh-eyebrow">{t.about.eyebrow}</p>
            <p className="oh-lead">{t.about.lead}</p>
            <p>{t.about.p1}</p>
            <p>{t.about.p2}</p>
            <Link className="oh-text-link" href={`/${locale}/contato`}>
              {t.about.processLink}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <OhBrandCard />
          </div>
          <div className="oh-about-columns">
            <section className="oh-about-block">
              <p className="oh-eyebrow">{t.process.eyebrow}</p>
              <h3>{t.process.title}</h3>
              <ol className="oh-process-list">
                {t.process.steps.map((step, index) => (
                  <li key={step.title}>
                    <span>0{index + 1}</span>
                    <div>
                      <h4>{step.title}</h4>
                      <p>{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
            <section className="oh-about-block">
              <p className="oh-eyebrow">{t.differentials.eyebrow}</p>
              <h3>{t.differentials.title}</h3>
              <div className="oh-diff-grid">
                {t.differentials.items.map((item) => (
                  <article key={item.title}>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </PublicPage>
  );
}
