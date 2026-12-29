"use client";

import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { whatsappUrl } from "@/lib/site-config";
import { PublicPage } from "./public-page";
import { ThreeHero } from "./three-hero";

export function HomeView() {
  const { locale, t } = useI18n();
  const wa = whatsappUrl(t.contact.whatsappMessage);

  const paths = [
    {
      href: `/${locale}/servicos`,
      title: t.homePaths.services.title,
      desc: t.homePaths.services.desc,
      cta: t.homePaths.services.cta,
    },
    {
      href: `/${locale}/portfolio`,
      title: t.homePaths.portfolio.title,
      desc: t.homePaths.portfolio.desc,
      cta: t.homePaths.portfolio.cta,
    },
    {
      href: `/${locale}/faq`,
      title: t.homePaths.faq.title,
      desc: t.homePaths.faq.desc,
      cta: t.homePaths.faq.cta,
    },
  ];

  return (
    <PublicPage scroll={false} className="oh-home">
      <section className="oh-hero" aria-labelledby="oh-home-title">
        <div className="oh-hero-bg" aria-hidden="true">
          <span className="oh-orb-glow" />
          <span className="oh-grid-lines" />
        </div>

        <div className="oh-hero-copy">
          <div className="oh-hero-eyebrow" data-enter>
            <span className="oh-status-dot" aria-hidden="true" />
            <span>{t.hero.eyebrow}</span>
          </div>
          <h1 id="oh-home-title">
            {t.hero.titleLines.map((line, index) => (
              <span className="oh-title-line" key={`${line}-${index}`} data-enter>
                <span>{line}</span>
              </span>
            ))}
          </h1>
          <p className="oh-hero-desc" data-enter>
            {t.hero.description}
          </p>
          <div className="oh-hero-actions" data-enter>
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="oh-btn oh-btn--sand"
              >
                {t.hero.cta}
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            )}
            <Link
              href={`/${locale}/servicos`}
              className="oh-btn oh-btn--ghost"
            >
              {t.hero.secondaryCta}
              <ArrowDown size={16} aria-hidden="true" />
            </Link>
          </div>
          <p className="oh-hero-micro" data-enter>
            {t.hero.microcopy}
          </p>
        </div>

        <div className="oh-hero-visual" data-enter>
          <ThreeHero label={t.hero.sceneLabel} />
          <div className="oh-hero-badge">
            <span className="oh-status-dot" aria-hidden="true" />
            <span>{t.hero.availability}</span>
          </div>
          <span className="oh-hero-tagline">{t.hero.tagline}</span>
        </div>

        <div className="oh-hero-paths" data-enter>
          {paths.map((path, index) => (
            <Link key={path.href} href={path.href} className="oh-path-card">
              <span className="oh-path-index" aria-hidden="true">
                0{index + 1}
              </span>
              <span className="oh-path-copy">
                <strong>{path.title}</strong>
                <span>{path.desc}</span>
              </span>
              <span className="oh-path-cta">
                {path.cta}
                <ArrowUpRight size={15} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </PublicPage>
  );
}
