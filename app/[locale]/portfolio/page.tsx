import type { Metadata } from "next";
import { PortfolioSection, CertificatesSection } from "@/components/sections";
import { PageFrame, PageCTA } from "@/components/page-frame";
import { getDictionary } from "@/lib/i18n";
import { normalizeLocale, localeLabels, supportedLocales } from "@/lib/i18n/config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const norm = normalizeLocale(locale);
  const dict = getDictionary(norm);
  const baseUrl = "https://openpage-blush.vercel.app";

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
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const norm = normalizeLocale(locale);
  const dict = getDictionary(norm);

  return (
    <PageFrame
      title={dict.pageTitles.portfolio.title}
      eyebrow={dict.pageTitles.portfolio.eyebrow}
    >
      <PortfolioSection />
      <CertificatesSection />
      <PageCTA />
    </PageFrame>
  );
}
