"use client";
import { VisionAutomationView } from "./vision-automation-view";
import { VisionPeopleEditor } from "./vision-people-editor";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SaasOperationalData } from "@/lib/saas/types";
import {
  formatSaasDateTime,
  formatSaasMoney,
  type SaasSupportedLocale,
} from "@/lib/saas/i18n";
import { visionCopy as copy, type VisionCopyKey } from "@/lib/saas/vision-copy";
import { saveSaasSettingsAction } from "@/lib/saas/service";
import s from "./vision-saas.module.css";
export function VisionBusinessView({
  data,
  locale,
  mode,
  searchQuery,
}: {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
  mode: "customers" | "diagnosis" | "rescue" | "settings" | "support";
  searchQuery: string;
}) {
  const [now] = useState(() => Date.now());
  const t = (key: VisionCopyKey) => copy(locale, key),
    router = useRouter();
  const [days, setDays] = useState(30),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  const scheduling = ["barbershop", "dentist", "clinic"].includes(
    data.tenant.businessType,
  );
  const records = scheduling
    ? data.appointments.map((a) => ({
        name: a.customerName,
        phone: a.customerPhone,
        date: a.scheduledAt,
        status: a.status,
        value: a.totalPriceCents,
      }))
    : data.orders.map((o) => ({
        name: o.customerName,
        phone: o.customerPhone,
        date: o.createdAt,
        status: o.status,
        value: o.totalCents,
      }));
  const grouped = new Map<
    string,
    { name: string; phone: string; date: string; count: number; value: number }
  >();
  for (const r of records) {
    const key = r.phone || r.name;
    const previous = grouped.get(key);
    grouped.set(key, {
      name: r.name,
      phone: r.phone,
      date: previous && previous.date > r.date ? previous.date : r.date,
      count: (previous?.count || 0) + 1,
      value: (previous?.value || 0) + (r.status === "completed" ? r.value : 0),
    });
  }
  for (const person of data.customers || []) {
    const key = person.phone || person.name;
    if (!grouped.has(key))
      grouped.set(key, {
        name: person.name,
        phone: person.phone || "",
        date: "",
        count: 0,
        value: 0,
      });
  }
  const customers = Array.from(grouped.values())
    .filter((c) =>
      (c.name + " " + c.phone)
        .toLowerCase()
        .includes(searchQuery.toLowerCase()),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    const form = new FormData(event.currentTarget);
    try {
      await saveSaasSettingsAction({
        tenantId: data.tenant.id,
        tradeName: String(form.get("name")),
        timezone: String(form.get("timezone")),
        address: String(form.get("address")),
        phone: String(form.get("phone")),
      });
      setNotice(t("saved"));
      router.refresh();
    } catch {
      setNotice(t("error"));
    } finally {
      setBusy(false);
    }
  }
  if (data.automation && (mode === "diagnosis" || mode === "rescue")) return <VisionAutomationView data={data} locale={locale} mode={mode}/>;
  return (
    <div className={s.recordsView}>
      <div>
        <h2>{t(mode === "support" ? "support" : mode)}</h2>
        <p className={s.cardHeaderSubtitle}>{t("sample")}</p>
      </div>
      {mode === "customers" && (
        <VisionPeopleEditor data={data} locale={locale} kind="customer" />
      )}
      {mode === "settings" ? (
        <form className={s.recordForm} onSubmit={save}>
          <label>
            {t("business")}
            <input
              name="name"
              defaultValue={data.tenant.trade_name}
              required
              minLength={2}
              maxLength={160}
            />
          </label>
          <label>
            {t("timezone")}
            <input
              name="timezone"
              defaultValue={data.tenant.timezone}
              required
              maxLength={100}
            />
          </label>
          <label>
            {t("address")}
            <input
              name="address"
              defaultValue={data.tenant.address || ""}
              maxLength={300}
            />
          </label>
          <label>
            {t("phone")}
            <input
              name="phone"
              defaultValue={data.tenant.phone || ""}
              maxLength={35}
            />
          </label>
          {notice && <p role="status">{notice}</p>}
          <button className={s.primaryButton} disabled={busy}>
            {t("save")}
          </button>
        </form>
      ) : mode === "support" ? (
        <article className={s.cardGlass}>
          <h2>{t("contact")}</h2>
          <p className={s.cardHeaderSubtitle}>{t("helpHint")}</p>
          <Link className={s.welcomeCtaLink} href="/cliente/suporte">
            {t("support")} →
          </Link>
        </article>
      ) : mode === "diagnosis" ? (
        <>
          <div className={s.recordCards}>
            {["pending", "cancelled", "no_show", "completed"].map((status) => (
              <article className={s.cardGlass} key={status}>
                <p>{t(status as VisionCopyKey)}</p>
                <strong className={s.statValue}>
                  {records.filter((r) => r.status === status).length}
                </strong>
              </article>
            ))}
          </div>
          <article className={s.cardGlass}>
            <h2>{t("hours")}</h2>
            <div className={s.hoursGrid}>
              {data.operatingHours.map((h) => (
                <div key={h.dayOfWeek}>
                  {new Intl.DateTimeFormat(
                    locale === "pt-br"
                      ? "pt-BR"
                      : locale === "fr-ca"
                        ? "fr-CA"
                        : locale,
                    { weekday: "long", timeZone: "UTC" },
                  ).format(new Date(Date.UTC(2026, 10, 8 + h.dayOfWeek)))}
                  <p>
                    {h.isOpen ? `${h.openTime} – ${h.closeTime}` : t("closed")}
                  </p>
                </div>
              ))}
            </div>
            {!data.operatingHours.length && (
              <p className={s.emptyState}>{t("empty")}</p>
            )}
          </article>
        </>
      ) : (
        <>
          {mode === "rescue" && (
            <label>
              {t("days")}
              <input
                type="number"
                min={1}
                max={730}
                value={days}
                onChange={(e) =>
                  setDays(Math.max(1, Number(e.target.value) || 1))
                }
              />
            </label>
          )}
          <article className={s.cardGlass}>
            <div className={s.tableScroll}>
              <table className={s.visionTable}>
                <thead>
                  <tr>
                    <th>{t("customer")}</th>
                    <th>{t("phone")}</th>
                    <th>{t("lastVisit")}</th>
                    <th>{t("records")}</th>
                    <th>{t("revenue")}</th>
                  </tr>
                </thead>
                <tbody>
                  {customers
                    .filter(
                      (c) =>
                        mode !== "rescue" ||
                        new Date(c.date).getTime() < now - days * 86400000,
                    )
                    .map((c) => (
                      <tr key={c.phone || c.name}>
                        <td>{c.name}</td>
                        <td>{c.phone || "—"}</td>
                        <td>
                          {c.date
                            ? formatSaasDateTime(
                                c.date,
                                locale,
                                data.tenant.timezone,
                              )
                            : "—"}
                        </td>
                        <td>{c.count}</td>
                        <td>
                          {formatSaasMoney(
                            c.value,
                            data.tenant.currency,
                            locale,
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              {!customers.filter(
                (c) =>
                  mode !== "rescue" ||
                  new Date(c.date).getTime() < now - days * 86400000,
              ).length && <p className={s.emptyState}>{t("empty")}</p>}
            </div>
          </article>
        </>
      )}
      {mode === "settings" && data.automation && <VisionAutomationView data={data} locale={locale} mode="settings"/>}
    </div>
  );
}
