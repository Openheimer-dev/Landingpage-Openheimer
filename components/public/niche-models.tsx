"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";

/**
 * Modelos ao vivo por nicho. URLs reais dos templates publicados —
 * não trocar por domínios de rascunho (ex.: *.vercel.app antigos).
 * As imagens em /public/niches são screenshots desses próprios sites.
 */
const nicheModels: Record<string, { url: string; image: string }> = {
  salao: {
    url: "https://template-salon-8f5.pages.dev/pt",
    image: "/niches/salao.webp",
  },
  barbearia: {
    url: "https://aura-barbershop.pages.dev/",
    image: "/niches/barbearia.webp",
  },
  dentista: {
    url: "https://puresmile-dentist.mi-c-openheimer.workers.dev/",
    image: "/niches/dentista.webp",
  },
  injetaveis: {
    url: "https://injetaveis-site-template.mi-c-openheimer.workers.dev/",
    image: "/niches/injetaveis.webp",
  },
  malharia: {
    url: "https://nove-fios-malharia.mi-c-openheimer.workers.dev/",
    image: "/niches/malharia.webp",
  },
};

export function NicheModelsSection({
  headingId = "oh-niches-title",
}: {
  headingId?: string;
}) {
  const { t } = useI18n();

  return (
    <section id="modelos" className="oh-niches" aria-labelledby={headingId}>
      <div className="oh-section-inner">
        <header className="oh-section-head" data-reveal>
          <p className="oh-eyebrow">{t.niches.eyebrow}</p>
          <h2 id={headingId}>{t.niches.title}</h2>
          <p className="oh-section-desc">{t.niches.description}</p>
        </header>
        <div className="oh-niche-grid" aria-label={t.niches.ariaLabel}>
          {t.niches.items.map((item, index) => {
            const model = nicheModels[item.id];
            if (!model) return null;
            return (
              <a
                key={item.id}
                href={model.url}
                target="_blank"
                rel="noopener noreferrer"
                className="oh-niche-card"
                data-reveal
                style={
                  { "--oh-reveal-delay": `${index * 70}ms` } as CSSProperties
                }
              >
                <span className="oh-niche-media">
                  <Image
                    src={model.image}
                    alt={item.imageAlt}
                    width={800}
                    height={500}
                    loading="lazy"
                    sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  />
                  <span className="oh-niche-live">
                    <span className="oh-status-dot" aria-hidden="true" />
                    {t.niches.liveLabel}
                  </span>
                </span>
                <span className="oh-niche-copy">
                  <span className="oh-niche-index" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <strong>{item.name}</strong>
                  <span className="oh-niche-tagline">{item.tagline}</span>
                  <span className="oh-niche-cta">
                    {t.niches.visitCta}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </span>
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
