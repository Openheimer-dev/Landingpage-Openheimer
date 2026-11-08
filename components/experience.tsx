"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { GlassNavigation } from "./glass";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, X, ArrowDown, Pause, Play, Plus } from "lucide-react";
import { mediaConfig } from "@/lib/site-config";
import { Logo, ContactButton } from "./ui";
import { LanguageSwitcher } from "./language-switcher";
import { useI18n } from "@/lib/i18n/context";

gsap.registerPlugin(ScrollTrigger);

function GlobalScroll() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)",
      () => {
        const lenis = new Lenis({
          duration: 1.05,
          smoothWheel: true,
          syncTouch: false,
          anchors: { offset: -105 },
        });
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        const refresh = () => ScrollTrigger.refresh();
        document.fonts.ready.then(refresh);
        window.addEventListener("load", refresh);
        return () => {
          window.removeEventListener("load", refresh);
          gsap.ticker.remove(tick);
          lenis.destroy();
        };
      },
    );
    return () => mm.revert();
  }, []);
  return null;
}

function SectionMotion() {
  const pathname = usePathname();
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".section-heading").forEach((el) => {
        const title = el.querySelector(".section-title-mask > span");
        if (title)
          gsap.from(title, {
            yPercent: 105,
            duration: 0.95,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 94%", once: true },
          });
        const text = el.querySelectorAll("p");
        gsap.from(text, {
          y: 12,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: "top 94%", once: true },
        });
      });
      gsap.utils
        .toArray<HTMLElement>(
          "[data-reveal]:not(.section-heading):not(.service-card):not(.plan):not(.steps-grid article)",
        )
        .forEach((el) =>
          gsap.from(el, {
            y: 18,
            opacity: 0,
            duration: 0.8,
            scrollTrigger: { trigger: el, start: "top 94%", once: true },
          }),
        );
      gsap.utils
        .toArray<HTMLElement>(".services-grid,.plans-grid,.steps-grid")
        .forEach((el) =>
          gsap.from(el.children, {
            y: 24,
            opacity: 0,
            duration: 0.75,
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: "top 93%", once: true },
          }),
        );
      gsap.utils
        .toArray<HTMLElement>(".home-links,.page-cta")
        .forEach((el) =>
          gsap.from(el.children, {
            y: 12,
            opacity: 0,
            duration: 0.3,
            stagger: 0.06,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: el, start: "top 94%", once: true },
          }),
        );
    });
    return () => mm.revert();
  }, [pathname]);
  return null;
}

export function MotionSystem() {
  return (
    <>
      <GlobalScroll />
      <SectionMotion />
    </>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { locale, t } = useI18n();
  const isHome = pathname === "/" || pathname === `/${locale}`;
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  const navItems: Array<[string, string]> = [
    [t.nav.home, `/${locale}`],
    [t.nav.about, `/${locale}/sobre`],
    [t.nav.services, `/${locale}/servicos`],
    [t.nav.projects, `/${locale}/portfolio`],
    [t.nav.plans, `/${locale}/planos`],
    [t.nav.contact, `/${locale}/contato`],
  ];

  useEffect(() => {
    const hero = document.getElementById("inicio");
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setSolid(!e.isIntersecting), {
      rootMargin: "-85px 0px 0px 0px",
    });
    io.observe(hero);
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = panel.current?.querySelector<HTMLElement>("a");
    first?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
      if (e.key === "Tab") {
        const items = [
          toggle.current,
          ...Array.from(
            panel.current?.querySelectorAll<HTMLElement>("a,button") || [],
          ),
        ].filter(Boolean) as HTMLElement[];
        const i = items.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i === 0) {
          e.preventDefault();
          items.at(-1)?.focus();
        } else if (!e.shiftKey && i === items.length - 1) {
          e.preventDefault();
          items[0].focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    const resize = () => {
      if (window.innerWidth > 1080) setOpen(false);
    };
    window.addEventListener("resize", resize);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", key);
      window.removeEventListener("resize", resize);
    };
  }, [open]);

  return (
    <header
      className={`navbar ${!isHome || solid || open ? "navbar-solid" : ""}`}
    >
      <GlassNavigation className="nav-inner">
        <Link
          href={`/${locale}`}
          aria-label={`${t.meta.title} — ${t.nav.home}`}
          onClick={() => setOpen(false)}
        >
          <Logo light={isHome && !solid && !open} />
        </Link>
        <nav className="desktop-nav" aria-label={t.nav.mainNavAria}>
          {navItems.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="desktop-cta">
          <LanguageSwitcher variant="dropdown" />
          <ContactButton />
        </div>
        <button
          ref={toggle}
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
          onClick={() => setOpen(!open)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </GlassNavigation>
      {open && (
        <div className="mobile-menu" id="mobile-menu" ref={panel}>
          <nav aria-label={t.nav.mobileNavAria}>
            {navItems.map(([label, href]) => (
              <Link key={href} href={href} onClick={() => setOpen(false)}>
                {label}
              </Link>
            ))}
          </nav>
          <LanguageSwitcher
            variant="inline"
            onSelect={() => setOpen(false)}
          />
          <ContactButton />
        </div>
      )}
    </header>
  );
}

export function HeroVideo({
  layerRef,
  overlayRef,
}: {
  layerRef?: Ref<HTMLDivElement>;
  overlayRef?: Ref<HTMLDivElement>;
}) {
  const { locale } = useI18n();
  const refs = useRef<(HTMLVideoElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [failed, setFailed] = useState(false);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const videoList = refs.current.slice();
    if (paused || reduced || failed) {
      videoList.forEach((v) => v?.pause());
      return;
    }
    let visible = true;
    let fading = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let current = active;
    const play = () => {
      if (visible && !document.hidden)
        refs.current[current]?.play().catch(() => setPaused(true));
      else videoList.forEach((v) => v?.pause());
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      play();
    });
    if (host.current) observer.observe(host.current);
    document.addEventListener("visibilitychange", play);
    play();
    const tick = setInterval(() => {
      const v = refs.current[current];
      if (
        !v ||
        fading ||
        !visible ||
        document.hidden ||
        !Number.isFinite(v.duration) ||
        v.duration <= 1
      )
        return;
      if (v.duration - v.currentTime < 1.05) {
        const next = 1 - current;
        const nextVideo = refs.current[next];
        if (!nextVideo) return;
        fading = true;
        nextVideo.currentTime = 0;
        nextVideo
          .play()
          .then(() => {
            setActive(next);
            timer = setTimeout(() => {
              v.pause();
              v.currentTime = 0;
              current = next;
              fading = false;
            }, 900);
          })
          .catch(() => {
            v.currentTime = 0;
            fading = false;
          });
      }
    }, 120);
    return () => {
      clearInterval(tick);
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", play);
      videoList.forEach((v) => v?.pause());
    };
  }, [paused, reduced, failed, active]);

  const pauseLabel =
    locale === "en"
      ? "Pause background animation"
      : locale === "fr-ca"
        ? "Mettre l'animation en pause"
        : locale === "es"
          ? "Pausar animación de fondo"
          : "Pausar animação de fundo";

  const playLabel =
    locale === "en"
      ? "Play background animation"
      : locale === "fr-ca"
        ? "Reprendre l'animation d'arrière-plan"
        : locale === "es"
          ? "Reproducir animación de fondo"
          : "Reproduzir animação de fundo";

  return (
    <div className="hero-media" ref={host}>
      <div
        ref={layerRef}
        className="video-stack"
        aria-hidden="true"
        style={{ backgroundImage: `url("${mediaConfig.poster}")` }}
      >
        {[0, 1].map((i) => (
          <video
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className={i === active ? "is-active" : ""}
            muted
            playsInline
            preload={i === 0 ? "metadata" : "none"}
            poster={mediaConfig.poster}
            onError={() => setFailed(true)}
          >
            <source src={mediaConfig.video} type="video/mp4" />
          </video>
        ))}
      </div>
      <div ref={overlayRef} className="hero-overlay" />
      {!reduced && !failed && (
        <button
          className="video-control"
          aria-label={paused ? playLabel : pauseLabel}
          onClick={() => setPaused(!paused)}
        >
          {paused ? (
            <Play size={15} aria-hidden="true" />
          ) : (
            <Pause size={15} aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
}

export function ScrollHint() {
  const { t } = useI18n();
  return (
    <a className="scroll-hint" href="#sobre">
      {t.hero.scrollHint} <ArrowDown size={16} aria-hidden="true" />
    </a>
  );
}

export function FAQ() {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(null);
  const reduced = useReducedMotion();
  return (
    <div className="faq-list">
      {t.faq.items.map((item, i) => (
        <div
          className={`faq-item ${open === i ? "is-open" : ""}`}
          key={item.question}
        >
          <h3>
            <button
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
              aria-controls={`faq-answer-${i}`}
              id={`faq-question-${i}`}
            >
              {item.question}
              <Plus size={20} aria-hidden="true" />
            </button>
          </h3>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{
                  duration: reduced ? 0 : 0.35,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="faq-answer-motion"
                id={`faq-answer-${i}`}
                role="region"
                aria-labelledby={`faq-question-${i}`}
              >
                <p>{item.answer}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
