"use client";
import { VisionVariants } from "./vision-variants";
import { VisionRecordsView } from "./vision-records-view";
import type { SaasOperationalData } from "@/lib/saas/types";
import type { SaasSupportedLocale } from "@/lib/saas/i18n";
export function VisionCatalogView(props: {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
  searchQuery?: string;
}) {
  return (
    <>
      <VisionRecordsView {...props} mode="catalog" />
      {props.data.tenant.businessType === "clothing_store" && (
        <div style={{ marginTop: 24 }}>
          <VisionVariants data={props.data} locale={props.locale} />
        </div>
      )}
    </>
  );
}
