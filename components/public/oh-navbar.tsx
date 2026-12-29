"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Menu, UserRound, X } from "lucide-react";
import { Logo } from "@/components/ui";
import { useI18n } from "@/lib/i18n/context";
import { OhLanguageSwitcher } from "./oh-language-switcher";

export function OhNavbar() {
  const pathname = usePathname() || "/";
  const { locale, t } = useI18n();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const navLinkRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [indicator, setIndicator] = useState({
    left: 0,
    width: 0,
    visible: false,
  });

  const navItems: Array<[string, string]> = [
    [t.nav.home, `/${locale}`],
    [t.nav.services, `/${locale}/servicos`],
    [t.nav.plans, `/${locale}/planos`],
    [t.nav.portfolio, `/${locale}/portfolio`],
    [t.nav.about, `/${locale}/sobre`],
    [t.nav.contact, `/${locale}/contato`],
    [t.nav.faq, `/${locale}/faq`],
  ];

  const isActive = useCallback(
    (href: string) => {
      if (href === `/${locale}`) return pathname === href;
      return pathname === href || pathname.startsWith(`${href}/`);
    },
    [locale, pathname],
  );

  const updateIndicator = useCallback(() => {
    const nav = navRef.current;
    const active = navLinkRefs.current.find((link) =>
      link?.classList.contains("is-active"),
    );
    if (!nav || !active) {
      setIndicator((current) =>
        current.visible ? { ...current, visible: false } : current,
      );
      return;
    }
    const navRect = nav.getBoundingClientRect();
    const linkRect = active.getBoundingClientRect();
    setIndicator({
      left: linkRect.left - navRect.left + nav.scrollLeft,
      width: linkRect.width,
      visible: linkRect.width > 0,
    });
  }, []);

  useEffect(() => {
    updateIndicator();
    const timer = window.setTimeout(updateIndicator, 180);
    window.addEventListener("resize", updateIndicator);
    const nav = navRef.current;
    let observer: ResizeObserver | undefined;
    if (nav && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateIndicator);
      observer.observe(nav);
    }
    document.fonts?.ready.then(updateIndicator).catch(() => {});
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", updateIndicator);
      observer?.disconnect();
    };
  }, [pathname, locale, updateIndicator]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const firstLink = panelRef.current?.querySelector<HTMLElement>("a");
    firstLink?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = [
        toggleRef.current,
        ...Array.from(
          panelRef.current?.querySelectorAll<HTMLElement>(
            "a, button:not([disabled])",
          ) || [],
        ),
      ].filter(Boolean) as HTMLElement[];
      if (!focusable.length) return;
      const currentIndex = focusable.indexOf(
        document.activeElement as HTMLElement,
      );
      if (event.shiftKey && currentIndex <= 0) {
        event.preventDefault();
        focusable.at(-1)?.focus();
      } else if (!event.shiftKey && currentIndex === focusable.length - 1) {
        event.preventDefault();
        focusable[0]?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1080) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <header className="oh-header">
      <div className="oh-nav-wrap">
        <div className="oh-nav">
          <Link
            href={`/${locale}`}
            className="oh-brand"
            aria-label={`${t.meta.title} — ${t.nav.home}`}
          >
            <Logo light />
          </Link>

          <nav
            ref={navRef}
            className="oh-nav-links"
            aria-label={t.nav.mainNavAria}
          >
            <span
              className={`oh-nav-indicator ${indicator.visible ? "is-visible" : ""}`}
              aria-hidden="true"
              style={{
                width: `${indicator.width}px`,
                transform: `translate3d(${indicator.left}px, 0, 0)`,
              }}
            />
            {navItems.map(([label, href], index) => (
              <Link
                key={href}
                href={href}
                ref={(node) => {
                  navLinkRefs.current[index] = node;
                }}
                className={isActive(href) ? "is-active" : ""}
                aria-current={isActive(href) ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="oh-nav-actions">
            <Link
              href="/cliente/entrar"
              className="oh-client-link"
              aria-label={t.nav.clientPortal}
            >
              <UserRound size={15} aria-hidden="true" />
              <span>{t.nav.clientPortal}</span>
            </Link>
            <OhLanguageSwitcher />
            <Link
              href={`/${locale}/contato`}
              className="oh-btn oh-btn--sand oh-nav-cta"
            >
              {t.nav.contactCta}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <button
              ref={toggleRef}
              type="button"
              className="oh-menu-toggle"
              aria-expanded={open}
              aria-controls="oh-mobile-menu"
              aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? (
                <X size={21} aria-hidden="true" />
              ) : (
                <Menu size={21} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="oh-mobile-menu"
            ref={panelRef}
            className="oh-mobile-menu"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: reduced ? 0.01 : 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <nav aria-label={t.nav.mobileNavAria}>
              {navItems.map(([label, href], index) => (
                <Link
                  key={href}
                  href={href}
                  className={isActive(href) ? "is-active" : ""}
                  aria-current={isActive(href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span>0{index + 1}</span>
                  {label}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              ))}
            </nav>
            <OhLanguageSwitcher
              variant="inline"
              onSelect={() => setOpen(false)}
            />
            <div className="oh-mobile-menu-actions">
              <Link
                href={`/${locale}/contato`}
                className="oh-btn oh-btn--sand"
                onClick={() => setOpen(false)}
              >
                {t.nav.contactCta}
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
              <Link
                href="/cliente/entrar"
                className="oh-btn oh-btn--ghost"
                onClick={() => setOpen(false)}
              >
                <UserRound size={16} aria-hidden="true" />
                {t.nav.clientPortal}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
