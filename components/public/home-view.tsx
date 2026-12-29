"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { whatsappUrl } from "@/lib/site-config";
import { PublicPage } from "./public-page";
import { ThreeHero } from "./three-hero";
import { NicheModelsSection } from "./niche-models";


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

        <NicheModelsSection />
      </div>
    </PublicPage>
  );
}
