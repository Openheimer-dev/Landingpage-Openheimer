"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { Logo } from "@/components/ui";
import { useI18n } from "@/lib/i18n/context";
import { contactConfig, whatsappUrl } from "@/lib/site-config";

export function OhFooter() {
  const { locale, t } = useI18n();
  const links: Array<[string, string]> = [
    [t.nav.home, `/${locale}`],
    [t.nav.services, `/${locale}/servicos`],
    [t.nav.plans, `/${locale}/planos`],
    [t.nav.about, `/${locale}/sobre`],
    [t.nav.portfolio, `/${locale}/portfolio`],
    [t.nav.contact, `/${locale}/contato`],
    [t.nav.faq, `/${locale}/faq`],
    [t.footer.certificates, `/${locale}/portfolio?tab=certificados`],
  ];
  const wa = whatsappUrl(t.contact.whatsappMessage);

  return (
    <footer className="oh-footer">
      <div className="oh-footer-inner">
        <div className="oh-footer-brand">
          <Link href={`/${locale}`} aria-label={`${t.meta.title} — ${t.nav.home}`}>
            <Logo light />
          </Link>
          <p>{t.footer.tagline}</p>
          <span>{t.footer.bottomTagline}</span>
        </div>
        <div className="oh-footer-col">
          <p className="oh-footer-title">{t.homePaths.kicker}</p>
          <nav aria-label={t.nav.mainNavAria}>
            {links.map(([label, href]) => (
              <Link key={href} href={href}>
                {label}
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            ))}
          </nav>
        </div>
        <div className="oh-footer-col">
          <p className="oh-footer-title">{t.contact.eyebrow}</p>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer">
              {t.contact.whatsappLabel}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
          <a href={`mailto:${contactConfig.email}`}>
            <Mail size={14} aria-hidden="true" />
            {contactConfig.email}
          </a>
          <Link href="/cliente/entrar" className="oh-footer-client">
            {t.footer.alreadyClient} <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="oh-footer-bottom">
        <span>{t.footer.copyright}</span>
        <span>{t.footer.servicesList}</span>
      </div>
    </footer>
  );
}
