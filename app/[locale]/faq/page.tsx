import type { Metadata } from "next";
import { FaqView } from "@/components/public/faq-view";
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
    title: dict.pageTitles.faq.metaTitle,
    description: dict.pageTitles.faq.metaDesc,
    alternates: {
      canonical: `${baseUrl}/${norm}/faq`,
      languages: Object.fromEntries(
        supportedLocales.map((loc) => [
          localeLabels[loc].langCode,
          `${baseUrl}/${loc}/faq`,
        ]),
      ),
    },
  };
}

export default function FaqPage() {
  return <FaqView />;
}
