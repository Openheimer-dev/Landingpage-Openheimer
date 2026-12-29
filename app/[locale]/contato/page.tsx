import type { Metadata } from "next";
import { ContactView } from "@/components/public/contact-view";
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

export default function ContatoPage() {
  return <ContactView />;
}
