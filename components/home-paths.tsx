"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LiquidGlassCard, AmbientBackground } from "@/components/glass";
import { useI18n } from "@/lib/i18n/context";

export function HomePaths() {
  const { locale, t } = useI18n();

  const cards = [
    {
      title: t.homePaths.services.title,
      copy: t.homePaths.services.desc,
      cta: t.homePaths.services.cta,
      url: `/${locale}/servicos`,
    },
    {
      title: t.homePaths.projects.title,
      copy: t.homePaths.projects.desc,
      cta: t.homePaths.projects.cta,
      url: `/${locale}/portfolio`,
    },
    {
      title: t.homePaths.plans.title,
      copy: t.homePaths.plans.desc,
      cta: t.homePaths.plans.cta,
      url: `/${locale}/planos`,
    },
  ];

  return (
    <section className="home-paths section atmospheric">
      <AmbientBackground />
      <div className="container">
        <h2>{t.homePaths.title}</h2>
        <div className="home-links">
          {cards.map(({ title, copy, cta, url }) => (
            <LiquidGlassCard key={url}>
              <h3>{title}</h3>
              <p>{copy}</p>
              <Link className="text-link" href={url}>
                {cta} <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </LiquidGlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}
