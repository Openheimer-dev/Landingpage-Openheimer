import type { Metadata } from "next";
import { ServicesView } from "@/components/public/services-view";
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
    title: dict.pageTitles.services.metaTitle,
    description: dict.pageTitles.services.metaDesc,
    alternates: {
      canonical: `${baseUrl}/${norm}/servicos`,
      languages: Object.fromEntries(
        supportedLocales.map((loc) => [
          localeLabels[loc].langCode,
          `${baseUrl}/${loc}/servicos`,
        ]),
      ),
    },
  };
}

export default function ServicosPage() {
  return <ServicesView />;
}
