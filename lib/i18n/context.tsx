"use client";

import React, { createContext, useContext, useMemo } from "react";
import type { Dictionary, Locale } from "./types";
import { getDictionary } from "./index";
import { defaultLocale, normalizeLocale } from "./config";

interface I18nContextValue {
  locale: Locale;
  dict: Dictionary;
  t: Dictionary;
}

const I18nContext = createContext<I18nContextValue>({
  locale: defaultLocale,
  dict: getDictionary(defaultLocale),
  t: getDictionary(defaultLocale),
});

export function I18nProvider({
  locale,
  children,
}: {
  locale: string;
  children: React.ReactNode;
}) {
  const norm = useMemo(() => normalizeLocale(locale), [locale]);
  const dict = useMemo(() => getDictionary(norm), [norm]);

  const value = useMemo(
    () => ({
      locale: norm,
      dict,
      t: dict,
    }),
    [norm, dict],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}

export function useTranslation(): Dictionary {
  return useContext(I18nContext).t;
}

export function useLocale(): Locale {
  return useContext(I18nContext).locale;
}
