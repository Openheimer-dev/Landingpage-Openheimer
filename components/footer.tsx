"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "./ui";
import { useI18n } from "@/lib/i18n/context";

export function Footer() {
  const { locale, t } = useI18n();

  const navLinks: Array<[string, string]> = [
    [t.nav.home, `/${locale}`],
    [t.nav.about, `/${locale}/sobre`],
    [t.nav.services, `/${locale}/servicos`],
    [t.nav.projects, `/${locale}/portfolio`],
    [t.nav.plans, `/${locale}/planos`],
    [t.nav.contact, `/${locale}/contato`],
    [t.footer.certificates, `/${locale}/portfolio#certificados`],
  ];

  return (
    <footer className="footer dark">
      <div className="container">
        <div className="footer-top">
          <div>
            <Link
              href={`/${locale}`}
              aria-label={`${t.meta.title} — ${t.nav.home}`}
            >
              <Logo light />
            </Link>
            <p>{t.footer.tagline}</p>
          </div>
          <nav aria-label={t.nav.mainNavAria}>
            <Link
              href="/cliente/entrar"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              {t.footer.alreadyClient} <ArrowRight size={14} aria-hidden="true" />
            </Link>
            {navLinks.map(([label, href]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="footer-services">
          {t.footer.servicesList}{" "}
          <Link href={`/${locale}`} aria-label={t.nav.home}>
            <ArrowRight size={20} aria-hidden="true" />
          </Link>
        </div>
        <div className="footer-bottom">
          <span>{t.footer.copyright}</span>
          <span>{t.footer.bottomTagline}</span>
        </div>
      </div>
    </footer>
  );
}
