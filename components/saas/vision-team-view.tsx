"use client";
import { VisionPeopleEditor } from "./vision-people-editor";
import { VisionRecordsView } from "./vision-records-view";
import type { SaasOperationalData } from "@/lib/saas/types";
import type { SaasSupportedLocale } from "@/lib/saas/i18n";
export function VisionTeamView(props: {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
  searchQuery?: string;
}) {
  return (
    <div style={{ display: "grid", gap: 24 }}>
      <VisionPeopleEditor
        data={props.data}
        locale={props.locale}
        kind="professional"
      />
      <VisionRecordsView {...props} mode="team" />
    </div>
  );
}
