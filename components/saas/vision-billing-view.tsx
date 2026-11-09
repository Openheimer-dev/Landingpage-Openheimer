"use client";
import { VisionAutomationView } from "./vision-automation-view";
import { VisionRecordsView } from "./vision-records-view";
import type { SaasOperationalData } from "@/lib/saas/types";
import { formatSaasMoney, type SaasSupportedLocale } from "@/lib/saas/i18n";
import { operationalSeries } from "@/lib/saas/vision-analytics";
import { visionCopy as copy } from "@/lib/saas/vision-copy";
import { Wallet, Check, Clock } from "lucide-react";
import s from "./vision-saas.module.css";
export function VisionBillingView(props: {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
  searchQuery?: string;
}) {
  const a = operationalSeries(props.data);
  if(props.data.automation) return <VisionAutomationView data={props.data} locale={props.locale} mode="billing"/>;
  return (
    <div className={s.recordsView}>
      <div className={s.recordCards}>
        {[
          {
            label: copy(props.locale, "revenue"),
            value: formatSaasMoney(
              a.revenue,
              props.data.tenant.currency,
              props.locale,
            ),
            Icon: Wallet,
          },
          {
            label: copy(props.locale, "completed"),
            value: a.done,
            Icon: Check,
          },
          {
            label: copy(props.locale, "pending"),
            value: props.data.kpis.pendingCount,
            Icon: Clock,
          },
        ].map(({ label, value, Icon }) => (
          <article className={s.cardGlass} key={label}>
            <span className={s.recordAvatar}>
              <Icon size={22} />
            </span>
            <p className={s.statSubtitle}>{label}</p>
            <strong className={s.statValue}>{value}</strong>
            <p className={s.cardHeaderSubtitle}>
              {copy(props.locale, "records")}
            </p>
          </article>
        ))}
      </div>
      <VisionRecordsView {...props} mode="billing" />
    </div>
  );
}
