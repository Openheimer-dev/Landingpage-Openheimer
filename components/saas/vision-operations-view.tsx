"use client";
import { VisionRecordsView } from "./vision-records-view";
import type { SaasOperationalData } from "@/lib/saas/types";
import type { SaasSupportedLocale } from "@/lib/saas/i18n";
export function VisionOperationsView(props: {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
  searchQuery?: string;
}) {
  return <VisionRecordsView {...props} mode="operations" />;
}
