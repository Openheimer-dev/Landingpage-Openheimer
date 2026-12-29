import { redirect } from "next/navigation";
import { normalizeLocale } from "@/lib/i18n/config";

export default async function PlanosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect(`/${normalizeLocale(locale)}/servicos`);
}
