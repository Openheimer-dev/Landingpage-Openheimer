import type { Metadata } from "next";
import {
  supportedLocales,
  normalizeLocale,
  localeLabels,
} from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { siteConfig } from "@/lib/site-config";
import { I18nProvider } from "@/lib/i18n/context";

export function generateStaticParams() {
  return supportedLocales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const norm = normalizeLocale(locale);
  const dict = getDictionary(norm);
  const baseUrl = siteConfig.url;

  return {
    title: dict.meta.title,
    description: dict.meta.description,
    openGraph: {
      title: dict.meta.title,
      description: dict.meta.description,
      locale: dict.meta.ogLocale,
      type: "website",
      url: `${baseUrl}/${norm}`,
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
    },
    alternates: {
      canonical: `${baseUrl}/${norm}`,
      languages: Object.fromEntries(
        supportedLocales.map((loc) => [
          localeLabels[loc].langCode,
          `${baseUrl}/${loc}`,
        ]),
      ),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const norm = normalizeLocale(locale);
  const langCode = localeLabels[norm].langCode;

  return (
    <I18nProvider locale={norm}>
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.lang="${langCode}";`,
        }}
      />
      {children}
    </I18nProvider>
  );
}
