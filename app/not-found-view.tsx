"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Compass } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import s from "./not-found.module.css";

const content: Record<Locale, { eyebrow: string; title: string; message: string; home: string; back: string; portal: string }> = {
  "pt-br": { eyebrow: "Rota fora do mapa", title: "Opa, esta página se perdeu.", message: "O endereço pode ter mudado. Vamos encontrar o caminho de volta?", home: "Voltar ao início", back: "Página anterior", portal: "Acessar minha área" },
  en: { eyebrow: "Off the map", title: "This page wandered off.", message: "The address may have changed. Let's find our way back.", home: "Back to home", back: "Previous page", portal: "My client area" },
  es: { eyebrow: "Fuera del mapa", title: "Esta página se perdió.", message: "La dirección puede haber cambiado. ¿Volvemos a encontrar el camino?", home: "Volver al inicio", back: "Página anterior", portal: "Mi área de cliente" },
  "fr-ca": { eyebrow: "Hors de la carte", title: "Cette page s'est égarée.", message: "L'adresse a peut-être changé. Retrouvons notre chemin.", home: "Retour à l'accueil", back: "Page précédente", portal: "Mon espace client" },
};

export function NotFoundView({ locale }: { locale: Locale }) {
  const t = content[locale];

  return (
    <main className={s.page} lang={locale}>
      <div className={s.layout}>
        <div className={s.art} aria-hidden="true">
          <span className={s.orbitOuter} />
          <span className={s.orbitInner} />
          <span className={s.planet}><Compass size={66} strokeWidth={1.25} /></span>
          <span className={s.dotA} />
          <span className={s.dotB} />
          <span className={s.dotC} />
          <strong className={s.number}>404</strong>
        </div>
        <div className={s.copy}>
          <p className={s.eyebrow}><span /> {t.eyebrow}</p>
          <h1>{t.title}</h1>
          <p className={s.message}>{t.message}</p>
          <div className={s.actions}>
            <Link href={`/${locale}`} className={s.primary}>{t.home}<ArrowUpRight size={18} /></Link>
            <button type="button" onClick={() => window.history.back()} className={s.secondary}><ArrowLeft size={18} />{t.back}</button>
          </div>
          <Link href="/cliente/entrar" className={s.portal}>{t.portal} <ArrowUpRight size={15} /></Link>
        </div>
      </div>
    </main>
  );
}
