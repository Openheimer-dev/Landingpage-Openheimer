import type { Metadata } from "next";
import { PortfolioView } from "@/components/public/portfolio-view";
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
    title: dict.pageTitles.portfolio.metaTitle,
    description: dict.pageTitles.portfolio.metaDesc,
    alternates: {
      canonical: `${baseUrl}/${norm}/portfolio`,
      languages: Object.fromEntries(
        supportedLocales.map((loc) => [
          localeLabels[loc].langCode,
          `${baseUrl}/${loc}/portfolio`,
        ]),
      ),
    },
  };
}

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const tabKey =
    tab === "modelos" || tab === "sobre" || tab === "certificados"
      ? tab
      : "projetos";
  return <PortfolioView key={tabKey} initialTab={tabKey} />;
}
