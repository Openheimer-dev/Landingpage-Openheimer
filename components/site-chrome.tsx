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
  const auth = [
    "/cliente/entrar",
    "/cliente/confirmar",
    "/cliente/recuperar",
    "/cliente/redefinir",
  ];
  const portal =
    (path.startsWith("/cliente") && !auth.includes(path)) ||
    path.startsWith("/admin");

  const match = path.match(/^\/(pt-br|en|es|fr-ca)(\/|$)/i);
  const locale = normalizeLocale(match ? match[1] : null);

  useEffect(() => {
    const meta = localeLabels[locale];
    if (meta && typeof document !== "undefined") {
      document.documentElement.lang = meta.langCode;
    }
  }, [locale]);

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
