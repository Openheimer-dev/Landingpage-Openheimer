"use client";

import { Globe, ShieldCheck, BarChart3 } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";

const BADGES = {
  "pt-br": ["Domínio por 1 ano", "SSL e segurança diária", "Relatório mensal"],
  en: ["Domain for 1 year", "SSL and daily security", "Monthly report"],
  es: ["Dominio por 1 año", "SSL y seguridad diaria", "Informe mensual"],
  "fr-ca": ["Domaine pour 1 an", "SSL et sécurité quotidienne", "Rapport mensuel"],
} as const;

const ICONS = [Globe, ShieldCheck, BarChart3];

export function OhBrandCard() {
  const { locale, t } = useI18n();
  const badges = BADGES[locale as keyof typeof BADGES] ?? BADGES["pt-br"];

  return (
    <aside className="oh-brand-card" aria-label="Openheimer">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/openheimer-simbolo-areia.svg"
        alt=""
        aria-hidden="true"
        className="oh-brand-card-flame"
      />
      <p className="oh-brand-card-name">Openheimer</p>
      <p className="oh-brand-card-signature">{t.about.signature}</p>
      <ul className="oh-brand-card-badges">
        {badges.map((label, index) => {
          const Icon = ICONS[index];
          return (
            <li key={label}>
              <Icon size={15} aria-hidden="true" />
              {label}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
