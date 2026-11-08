"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { HeroVideo } from "./experience";
import { ContactButton } from "./ui";
import { useI18n } from "@/lib/i18n/context";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Hero() {
  const { locale, t } = useI18n();
  const hero = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const subtitle = useRef<HTMLParagraphElement>(null);
  const ctas = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const transition = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!hero.current || !title.current) return;
        const entrance = gsap.timeline({ defaults: { ease: "power3.out" } });
        entrance
          .from(title.current.querySelectorAll(".hero-line > span"), {
            yPercent: 110,
            duration: 1.15,
            stagger: 0.12,
          })
          .from(
            document.querySelector(".navbar .nav-inner"),
            { autoAlpha: 0, y: -10, duration: 0.6 },
            0.2,
          )
          .from(subtitle.current, { autoAlpha: 0, y: 16, duration: 0.7 }, 0.5)
          .from(
            ctas.current?.children || [],
            { autoAlpha: 0, y: 14, stagger: 0.1, duration: 0.6 },
            0.8,
          );
        const scroll = gsap.timeline({
          scrollTrigger: {
            id: "home-hero",
            trigger: hero.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        });
        scroll
          .to(
            title.current,
            {
              scale: 0.84,
              yPercent: -10,
              opacity: 0.3,
              transformOrigin: "left center",
              ease: "none",
            },
            0,
          )
          .to(subtitle.current, { y: -25, opacity: 0.6, ease: "none" }, 0)
          .to(ctas.current, { y: -15, opacity: 0.7, ease: "none" }, 0)
          .to(video.current, { scale: 1.12, ease: "none" }, 0)
          .fromTo(
            overlay.current,
            { opacity: 0.7 },
            { opacity: 1, ease: "none" },
            0,
          )
          .to(transition.current, { opacity: 1, ease: "none" }, 0.1);
      });
      return () => mm.revert();
    },
    { scope: hero },
  );

  return (
    <section ref={hero} id="inicio" className="hero">
      <HeroVideo layerRef={video} overlayRef={overlay} />
      <div ref={transition} className="hero-transition" aria-hidden="true" />
      <div className="hero-content container">
        <div className="hero-intro">
          <span className="availability-dot" />
          <p className="eyebrow">{t.hero.eyebrow}</p>
        </div>
        <h1 ref={title}>
          {t.hero.titleLines.map((line, idx) => (
            <span key={idx} className="hero-line">
              <span>{line}</span>
            </span>
          ))}
        </h1>
        <div className="hero-lower">
          <p ref={subtitle} className="hero-description">
            {t.hero.description}
          </p>
          <div ref={ctas} className="hero-actions">
            <ContactButton>{t.hero.cta}</ContactButton>
            <Link className="text-link" href={`/${locale}/servicos`}>
              {t.hero.secondaryCta} <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <p className="hero-micro">{t.hero.microcopy}</p>
      </div>
      <div className="hero-bottom container">
        <a className="scroll-hint" href="#sobre">
          {t.hero.scrollHint} <ArrowDown size={16} aria-hidden="true" />
        </a>
        <span>{t.hero.tagline}</span>
      </div>
    </section>
  );
}
