"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AmbientBackground } from "./glass";
import { useI18n } from "@/lib/i18n/context";

export function PageFrame({
  title,
  eyebrow,
  children,
  dark = false,
}: {
  title: string;
  eyebrow: string;
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <div className={`route-page atmospheric ${dark ? "route-dark" : ""}`}>
      <AmbientBackground />
      <header className="page-intro container">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
      </header>
      {children}
    </div>
  );
}

export function PageCTA() {
  const { locale, t } = useI18n();
  return (
    <aside className="page-cta container">
      <h2>{t.pageFrame.ctaTitle}</h2>
      <Link href={`/${locale}/contato`} className="button">
        {t.pageFrame.ctaButton} <ArrowUpRight size={18} aria-hidden="true" />
      </Link>
    </aside>
  );
}
