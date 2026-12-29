"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { LayoutGroup } from "motion/react";
import { I18nProvider } from "@/lib/i18n/context";
import { normalizeLocale, localeLabels } from "@/lib/i18n/config";
import { PublicShell } from "./public/public-shell";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const path = usePathname() || "/";
  const portal = path.startsWith("/cliente") || path.startsWith("/admin");

  const match = path.match(/^\/(pt-br|en|es|fr-ca)(\/|$)/i);
  const explicitLocale = Boolean(match);
  const locale = normalizeLocale(match ? match[1] : null);

  useEffect(() => {
    const meta = localeLabels[locale];
    if (explicitLocale && meta && typeof document !== "undefined") {
      document.documentElement.lang = meta.langCode;
    }
  }, [locale, explicitLocale]);

  if (portal) {
    return (
      <I18nProvider locale={locale}>
        <main id="conteudo">
          <LayoutGroup id="portal">{children}</LayoutGroup>
        </main>
      </I18nProvider>
    );
  }

  return (
    <I18nProvider locale={locale}>
      <PublicShell>{children}</PublicShell>
    </I18nProvider>
  );
}
