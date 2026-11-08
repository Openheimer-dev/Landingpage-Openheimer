import type { Metadata } from "next";
import { ContactSection, FAQSection } from "@/components/sections";
import { PageFrame } from "@/components/page-frame";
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
    title: dict.pageTitles.contact.metaTitle,
    description: dict.pageTitles.contact.metaDesc,
    alternates: {
      canonical: `${baseUrl}/${norm}/contato`,
      languages: Object.fromEntries(
        supportedLocales.map((loc) => [
          localeLabels[loc].langCode,
          `${baseUrl}/${loc}/contato`,
        ]),
      ),
    },
  };
}

export default async function ContatoPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const norm = normalizeLocale(locale);
  const dict = getDictionary(norm);

  return (
    <PageFrame
      title={dict.pageTitles.contact.title}
      eyebrow={dict.pageTitles.contact.eyebrow}
    >
      <ContactSection />
      <FAQSection />
    </PageFrame>
  );
}
