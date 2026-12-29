import type { Metadata } from "next";
import { AboutView } from "@/components/public/about-view";
import { getDictionary } from "@/lib/i18n";
import { siteConfig } from "@/lib/site-config";
import { normalizeLocale, localeLabels, supportedLocales } from "@/lib/i18n/config";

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
    title: dict.pageTitles.about.metaTitle,
    description: dict.pageTitles.about.metaDesc,
    alternates: {
      canonical: `${baseUrl}/${norm}/sobre`,
      languages: Object.fromEntries(
        supportedLocales.map((loc) => [
          localeLabels[loc].langCode,
          `${baseUrl}/${loc}/sobre`,
        ]),
      ),
    },
  };
}

export default function SobrePage() {
  return <AboutView />;
}
