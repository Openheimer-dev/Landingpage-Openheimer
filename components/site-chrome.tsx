"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Navbar, MotionSystem } from "./experience";
import { Footer } from "./footer";
import { LayoutGroup } from "motion/react";
import { I18nProvider } from "@/lib/i18n/context";
import { normalizeLocale, localeLabels } from "@/lib/i18n/config";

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

  return (
    <I18nProvider locale={locale}>
      {!portal && (
        <>
          <Navbar />
          <MotionSystem />
        </>
      )}
      <main id="conteudo">
        <LayoutGroup id="portal">{children}</LayoutGroup>
      </main>
      {!portal && <Footer />}
    </I18nProvider>
  );
}
