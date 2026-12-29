"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { whatsappUrl } from "@/lib/site-config";
import { PublicPage } from "./public-page";
import { ThreeHero } from "./three-hero";

const nicheModels: Record<string, { url: string; image: string }> = {
  salao: {
    url: "https://template-salon.vercel.app/",
    image: "/niches/salao.webp",
  },
  barbearia: {
    url: "https://aura-barbershop.vercel.app/",
    image: "/niches/barbearia.webp",
  },
  dentista: {
    url: "https://dentist.vercel.app/",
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

export function HomeView() {
  const { locale, t } = useI18n();
  const wa = whatsappUrl(t.contact.whatsappMessage);
  const homeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = homeRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reveals = Array.from(
      root.querySelectorAll<HTMLElement>("[data-reveal]"),
    );

    if (reduced.matches || typeof IntersectionObserver === "undefined") {
      reveals.forEach((item) => item.classList.add("is-revealed"));
    } else {
      root.classList.add("is-reveal-ready");
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
              entry.target.classList.add("is-revealed");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: "0px 0px -6% 0px" },
      );
      reveals.forEach((item) => observer.observe(item));
      return () => observer.disconnect();
    }
  }, []);

  useEffect(() => {
    const root = homeRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const hero = root.querySelector<HTMLElement>(".oh-hero");
    const visual = root.querySelector<HTMLElement>(".oh-hero-visual");
    const glow = root.querySelector<HTMLElement>(".oh-orb-glow");
    const scrollHost =
      root
        .closest(".oh-page")
        ?.querySelector<HTMLElement>(".oh-page-scroll") ?? null;
    let raf = 0;

    const update = () => {
      raf = 0;
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      const progress = Math.min(
        1,
        Math.max(0, -rect.top / Math.max(1, rect.height)),
      );
      if (visual) {
        visual.style.transform = `translate3d(0, ${progress * 28}px, 0)`;
      }
      if (glow) {
        glow.style.transform = `translate3d(0, ${progress * -42}px, 0)`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    scrollHost?.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      scrollHost?.removeEventListener("scroll", onScroll);
      if (visual) visual.style.transform = "";
      if (glow) glow.style.transform = "";
    };
  }, []);

  return (
    <PublicPage className="oh-home">
      <div ref={homeRef} className="oh-home-content">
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
                <span
                  className="oh-title-line"
                  key={`${line}-${index}`}
                  data-enter
                >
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
        </section>

        <section
          id="modelos"
          className="oh-niches"
          aria-labelledby="oh-niches-title"
        >
          <div className="oh-section-inner">
            <header className="oh-section-head" data-reveal>
              <p className="oh-eyebrow">{t.niches.eyebrow}</p>
              <h2 id="oh-niches-title">{t.niches.title}</h2>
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
      </div>
    </PublicPage>
  );
}
