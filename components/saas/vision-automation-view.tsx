"use client";
import { useState, useEffect, type FormEvent, type ReactNode } from "react";
import {
  customerRetention,
  operationalRules,
  serviceOpenings,
} from "@/lib/saas/automation/insights";
import { VisionPushControls } from "./vision-push-controls";
import { useRouter } from "next/navigation";
import type { SaasOperationalData } from "@/lib/saas/types";
import {
  formatSaasMoney,
  toIntlLocale,
  formatSaasDateTime,
  type SaasSupportedLocale,
} from "@/lib/saas/i18n";
import {
  automationCopy,
  type AutomationCopyKey,
} from "@/lib/saas/automation/copy";
import {
  availability,
  eligibleRescueCustomers,
  financialSummary,
  minuteOf,
} from "@/lib/saas/automation/engine";
import {
  saveAutomationSettings,
  saveBusinessHours,
  saveProfessionalShift,
  saveScheduleBlock,
  saveFinancialEntry,
  setFinancialEntryStatus,
  saveMarketingConsent,
  addToWaitlist,
  offerWaitlist,
  confirmWaitlist,
  cancelWaitlist,
  saveOperationalReport,
} from "@/lib/saas/automation/actions";
import s from "./vision-saas.module.css";

export function VisionAutomationView({
  data,
  locale,
  mode,
}: {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
  mode: "settings" | "diagnosis" | "rescue" | "billing" | "queue";
}) {
  const a = data.automation!,
    tenantId = data.tenant.id,
    zone = data.tenant.timezone,
    router = useRouter();
  const t = (key: AutomationCopyKey) => automationCopy(locale, key),
    money = (v: number) => formatSaasMoney(v, data.tenant.currency, locale);
  const [serviceId, setServiceId] = useState(data.services[0]?.id || "");
  const [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [date, setDate] = useState(a.day),
    [days, setDays] = useState(30),
    [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (mode !== "queue") return;
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, [mode]);
  async function run(task: () => Promise<unknown>) {
    setBusy(true);
    setNotice("");
    try {
      await task();
      setNotice(t("saved"));
      router.refresh();
      return true;
    } catch {
      setNotice(t("error"));
      return false;
    } finally {
      setBusy(false);
    }
  }
  const form =
    (handler: (f: FormData) => Promise<unknown>) =>
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      await run(() => handler(f));
    };
  const str = (f: FormData, k: string) => String(f.get(k) || ""),
    num = (f: FormData, k: string) => Number(f.get(k));
  const field = (key: AutomationCopyKey, node: ReactNode) => (
    <label>
      {t(key)}
      {node}
    </label>
  );
  const input = (
    name: string,
    type = "text",
    value?: string | number,
    required = true,
  ) => (
    <input
      name={name}
      type={type}
      defaultValue={value}
      required={required}
      maxLength={200}
    />
  );
  const customers = data.customers || [],
    staff = data.professionals;
  const select = (
    name: string,
    options: { id: string; name: string }[],
    optional = false,
  ) => (
    <select name={name} required={!optional}>
      {optional && <option value="">{t("all")}</option>}
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.name}
        </option>
      ))}
    </select>
  );
  const submit = (
    <button className={s.primaryButton} disabled={busy}>
      {t("save")}
    </button>
  );
  const weekdays = Array.from({ length: 7 }, (_, i) => ({
    id: String(i),
    name: new Intl.DateTimeFormat(toIntlLocale(locale), {
      weekday: "long",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(2026, 10, 8 + i))),
  }));
  const settings = a.settings;
  const capacities = staff
    .filter((p) => p.active)
    .map((p) => ({
      name: p.name,
      ...availability({
        day: date,
        zone,
        professionalId: p.id,
        shifts: a.shifts,
        blocks: a.blocks,
        hours: a.hours,
        bookings: a.bookings,
        now,
      }),
    }));
  const cap = capacities.reduce((n, p) => n + p.capacityMinutes, 0),
    occupied = capacities.reduce((n, p) => n + p.occupiedMinutes, 0),
    occupancy = cap ? Math.round((100 * occupied) / cap) : null;
  const totals = financialSummary(a.entries, data.tenant.currency);
  const todayFinance = financialSummary(
    a.entries.filter((e) => e.day === date),
    data.tenant.currency,
  );
  const insights = operationalRules({
    bookings: a.bookings,
    day: date,
    zone,
    capacityMinutes: cap,
    occupiedMinutes: occupied,
    incomeCents: todayFinance.income,
    goalCents: settings.dailyGoalCents,
    lowOccupancyPercent: settings.lowOccupancyPercent,
    now,
  });
  const selectedService = data.services.find(
    (service) => service.id === serviceId,
  );
  const openings = selectedService
    ? serviceOpenings({
        day: date,
        zone,
        professionals: staff,
        service: {
          id: selectedService.id,
          durationMinutes: selectedService.durationMinutes,
          bufferMinutes: selectedService.bufferMinutes,
        },
        shifts: a.shifts,
        blocks: a.blocks,
        hours: a.hours,
        bookings: a.bookings,
        now,
      })
    : [];
  function exportCsv() {
    const cell = (x: unknown) =>
      '"' +
      String(x ?? "")
        .replace(/^[=+@\-\t\r]/, "'$&")
        .replaceAll('"', '""') +
      '"';
    const csv =
      "\uFEFF" +
      [
        [
          "date",
          "description",
          "direction",
          "amount_cents",
          "currency",
          "status",
        ],
        ...a.entries.map((e) => [
          e.day,
          e.description,
          e.direction,
          e.amount_cents,
          e.currency,
          e.status,
        ]),
      ]
        .map((row) => row.map(cell).join(","))
        .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `ledger-${a.day}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }
  return (
    <section className={s.recordsView} aria-busy={busy}>
      <h2>
        {t(
          mode === "billing"
            ? "finance"
            : mode === "settings"
              ? "settings"
              : mode === "diagnosis"
                ? "occupancy"
                : mode,
        )}
      </h2>
      {notice && <p role="status">{notice}</p>}
      {mode === "billing" && (
        <>
          <p>{t("ledgerHint")}</p>
          <div className={s.recordCards}>
            {(["income", "expense", "balance", "pending"] as const).map((k) => (
              <article key={k} className={s.cardGlass}>
                <p>{t(k)}</p>
                <strong className={s.statValue}>{money(totals[k])}</strong>
              </article>
            ))}
          </div>
          <form
            className={s.recordForm}
            onSubmit={form(async (f) => {
              await saveFinancialEntry({
                tenantId,
                requestId,
                direction: str(f, "direction"),
                description: str(f, "description"),
                category: str(f, "category"),
                amountCents: Math.round(num(f, "amount") * 100),
                day: str(f, "day"),
                status: str(f, "status"),
                method: str(f, "method"),
                notes: str(f, "notes"),
                supplier: str(f, "supplier"),
              });
              setRequestId(crypto.randomUUID());
            })}
          >
            <h3>{t("manual")}</h3>
            {field(
              "type",
              <select name="direction">
                <option value="income">{t("credit")}</option>
                <option value="expense">{t("debit")}</option>
              </select>,
            )}
            {field("description", input("description"))}
            {field("category", input("category"))}
            {field(
              "amount",
              <input
                name="amount"
                type="number"
                min="0.01"
                max="999999.99"
                step="0.01"
                required
              />,
            )}
            {field("day", input("day", "date", a.day))}
            {field(
              "status",
              <select name="status">
                <option value="pending">{t("pending")}</option>
                <option value="settled">{t("settled")}</option>
              </select>,
            )}
            {field("method", input("method", "text", "manual"))}
            {field("supplier", input("supplier", "text", "", false))}
            {field("notes", input("notes", "text", "", false))}
            {submit}
          </form>
          <button className={s.primaryButton} onClick={exportCsv}>
            {t("download")}
          </button>
          <div className={s.tableScroll}>
            <table className={s.visionTable}>
              <thead>
                <tr>
                  <th>{t("day")}</th>
                  <th>{t("description")}</th>
                  <th>{t("amount")}</th>
                  <th>{t("pending")}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {a.entries.map((e) => (
                  <tr key={e.id}>
                    <td>{e.day}</td>
                    <td>{e.description}</td>
                    <td>
                      {e.direction === "expense" ? "−" : ""}
                      {formatSaasMoney(e.amount_cents, e.currency, locale)}
                    </td>
                    <td>{t(e.status as "pending" | "settled" | "void")}</td>
                    <td>
                      {e.status === "pending" && (
                        <>
                          <button
                            disabled={busy}
                            onClick={() =>
                              run(() =>
                                setFinancialEntryStatus({
                                  tenantId,
                                  entryId: e.id,
                                  status: "settled",
                                }),
                              )
                            }
                          >
                            {t("settle")}
                          </button>
                          <button
                            disabled={busy}
                            className={s.destructiveButton}
                            onClick={() =>
                              run(() =>
                                setFinancialEntryStatus({
                                  tenantId,
                                  entryId: e.id,
                                  status: "void",
                                }),
                              )
                            }
                          >
                            {t("cancel")}
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!a.entries.length && <p>{t("empty")}</p>}
          </div>
        </>
      )}
      {mode === "settings" && (
        <>
          <form
            className={s.recordForm}
            onSubmit={form((f) =>
              saveAutomationSettings({
                tenantId,
                dailyGoalCents: Math.round(num(f, "goal") * 100),
                lowOccupancyPercent: num(f, "threshold"),
                depositPercent: num(f, "deposit"),
                cancelHours: num(f, "cancelHours"),
                reportsEnabled: f.has("reports"),
                briefingTime: str(f, "briefing"),
                closingTime: str(f, "closing"),
              }),
            )}
          >
            {field(
              "goal",
              <input
                name="goal"
                type="number"
                min="0"
                max="1000000"
                step="0.01"
                defaultValue={settings.dailyGoalCents / 100}
              />,
            )}
            {field(
              "threshold",
              <input
                name="threshold"
                type="number"
                min="0"
                max="100"
                defaultValue={settings.lowOccupancyPercent}
              />,
            )}
            {field(
              "deposit",
              <input
                name="deposit"
                type="number"
                min="0"
                max="100"
                defaultValue={settings.depositPercent}
              />,
            )}
            {field(
              "cancelHours",
              <input
                name="cancelHours"
                type="number"
                min="0"
                max="720"
                defaultValue={settings.cancelHours}
              />,
            )}
            {field(
              "scheduled",
              <input
                type="checkbox"
                name="reports"
                defaultChecked={settings.reportsEnabled}
              />,
            )}
            {field(
              "briefing",
              input("briefing", "time", settings.briefingTime),
            )}
            {field("closing", input("closing", "time", settings.closingTime))}
            <p>{t("scheduledHint")}</p>
            {submit}
          </form>
          <VisionPushControls tenantId={tenantId} locale={locale} />
          <h3>{t("hours")}</h3>
          <div className={s.hoursGrid}>
            {a.hours.map((h) => (
              <div key={h.day_of_week}>
                {weekdays[h.day_of_week].name}
                <p>
                  {h.is_closed ? t("closed") : `${h.open_time}–${h.close_time}`}
                </p>
              </div>
            ))}
          </div>
          <form
            className={s.recordForm}
            onSubmit={form((f) =>
              saveBusinessHours({
                tenantId,
                weekday: num(f, "weekday"),
                open: str(f, "start"),
                close: str(f, "end"),
                closed: f.has("closed"),
              }),
            )}
          >
            {field("weekday", select("weekday", weekdays))}
            {field("start", input("start", "time", "09:00"))}
            {field("end", input("end", "time", "19:00"))}
            {field("closed", <input name="closed" type="checkbox" />)}
            {submit}
          </form>
          <h3>{t("shift")}</h3>
          <form
            className={s.recordForm}
            onSubmit={form((f) =>
              saveProfessionalShift({
                tenantId,
                professionalId: str(f, "professional"),
                weekday: num(f, "weekday"),
                start: minuteOf(str(f, "start")),
                end: minuteOf(str(f, "end")),
                lunchStart: str(f, "lunchStart")
                  ? minuteOf(str(f, "lunchStart"))
                  : null,
                lunchEnd: str(f, "lunchEnd")
                  ? minuteOf(str(f, "lunchEnd"))
                  : null,
                off: f.has("off"),
              }),
            )}
          >
            {field("professional", select("professional", staff))}
            {field("weekday", select("weekday", weekdays))}
            {field("start", input("start", "time", "09:00"))}
            {field("end", input("end", "time", "19:00"))}
            {field("lunchStart", input("lunchStart", "time", "", false))}
            {field("lunchEnd", input("lunchEnd", "time", "", false))}
            {field("closed", <input name="off" type="checkbox" />)}
            {submit}
          </form>
          <div className={s.hoursGrid}>
            {a.shifts.map((h) => (
              <div key={h.id}>
                {staff.find((p) => p.id === h.professional_id)?.name} ·{" "}
                {weekdays[h.weekday].name}
                <p>
                  {h.off
                    ? t("closed")
                    : `${Math.floor(h.start_minute / 60)}:${String(h.start_minute % 60).padStart(2, "0")}–${Math.floor(h.end_minute / 60)}:${String(h.end_minute % 60).padStart(2, "0")}`}
                </p>
              </div>
            ))}
          </div>
          <h3>{t("block")}</h3>
          <form
            className={s.recordForm}
            onSubmit={form((f) =>
              saveScheduleBlock({
                tenantId,
                professionalId: str(f, "professional") || undefined,
                day: str(f, "day"),
                start: minuteOf(str(f, "start")),
                end: minuteOf(str(f, "end")),
                reason: str(f, "reason"),
              }),
            )}
          >
            {field("professional", select("professional", staff, true))}
            {field("day", input("day", "date", a.day))}
            {field("start", input("start", "time", "09:00"))}
            {field("end", input("end", "time", "19:00"))}
            {field("notes", input("reason"))}
            {submit}
          </form>
          {a.blocks.map((b) => (
            <article className={s.cardGlass} key={b.id}>
              {b.day} · {b.reason}
              <button
                disabled={busy}
                className={s.destructiveButton}
                onClick={() =>
                  run(() =>
                    saveScheduleBlock({
                      tenantId,
                      day: b.day,
                      start: b.start_minute,
                      end: b.end_minute,
                      reason: b.reason,
                      removeId: b.id,
                    }),
                  )
                }
              >
                {t("remove")}
              </button>
            </article>
          ))}
        </>
      )}
      {mode === "diagnosis" && (
        <>
          <label>
            {t("day")}
            <input
              type="date"
              value={date}
              min={a.day}
              max={a.day}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <div className={s.recordCards}>
            {[
              [t("capacity"), cap],
              [t("free"), cap - occupied],
              [t("occupancy"), occupancy === null ? "—" : `${occupancy}%`],
              [t("goal"), money(settings.dailyGoalCents)],
            ].map(([label, value]) => (
              <article key={label} className={s.cardGlass}>
                <p>{label}</p>
                <strong className={s.statValue}>{value}</strong>
              </article>
            ))}
          </div>
          {occupancy !== null && occupancy < settings.lowOccupancyPercent && (
            <p>{t("low")}</p>
          )}
          {!a.hours.length && <p>{t("unconfigured")}</p>}
          <div className={s.hoursGrid}>
            {capacities.map((p) => (
              <article key={p.name} className={s.cardGlass}>
                <h3>{p.name}</h3>
                <p>
                  {t("capacity")}: {p.capacityMinutes}
                </p>
                <p>
                  {t("free")}: {p.capacityMinutes - p.occupiedMinutes}
                </p>
              </article>
            ))}
          </div>
          {insights.rules.map((rule) => (
            <p key={rule.code}>
              {t(rule.code)}: {rule.value}
            </p>
          ))}
          <h3>{t("openings")}</h3>
          <label>
            {t("service")}
            <select
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
            >
              {data.services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </select>
          </label>
          <div className={s.hoursGrid}>
            {openings.slice(0, 12).map((slot) => (
              <p key={slot.professionalId + slot.start}>
                {staff.find((p) => p.id === slot.professionalId)?.name} ·{" "}
                {formatSaasDateTime(slot.start, locale, zone)}
              </p>
            ))}
          </div>
          {!openings.length && <p>{t("empty")}</p>}
          <h3>{t("reports")}</h3>
          <p>{t("reportsHint")}</p>
          <div className={s.filterChips}>
            {(["briefing", "closing"] as const).map((kind) => (
              <button
                key={kind}
                disabled={busy}
                className={s.primaryButton}
                onClick={() =>
                  run(() =>
                    saveOperationalReport({ tenantId, day: date, kind }),
                  )
                }
              >
                {t(kind)}
              </button>
            ))}
          </div>
          {a.reports.map((r) => {
            const report = JSON.parse(r.payload);
            return (
              <details className={s.cardGlass} key={r.id}>
                <summary>
                  {r.day} · {t(r.kind as "briefing" | "closing")}
                </summary>
                <dl>
                  <dt>{t("capacity")}</dt>
                  <dd>{report.capacityMinutes}</dd>
                  <dt>{t("occupancy")}</dt>
                  <dd>
                    {report.occupancyPercent == null
                      ? "—"
                      : `${report.occupancyPercent}%`}
                  </dd>
                  <dt>{t("income")}</dt>
                  <dd>
                    {formatSaasMoney(
                      report.finances.income,
                      report.currency,
                      locale,
                    )}
                  </dd>
                  <dt>{t("balance")}</dt>
                  <dd>
                    {formatSaasMoney(
                      report.finances.balance,
                      report.currency,
                      locale,
                    )}
                  </dd>
                </dl>
              </details>
            );
          })}
        </>
      )}
      {mode === "rescue" && (
        <>
          <p>{t("rescueHint")}</p>
          <label>
            {t("days")}
            <input
              type="number"
              min="1"
              max="730"
              value={days}
              onChange={(e) =>
                setDays(
                  Math.min(730, Math.max(1, Number(e.target.value) || 30)),
                )
              }
            />
          </label>
          <div className={s.recordCards}>
            {eligibleRescueCustomers(
              customers,
              a.consents,
              [
                ...a.bookings,
                ...(a.orders || []).map((o) => ({
                  id: o.id,
                  professional_id: null,
                  scheduled_at: o.created_at,
                  duration_minutes: 0,
                  buffer_minutes: 0,
                  status: o.status,
                  hold_expires_at: null,
                  customer_phone: o.customer_phone,
                })),
              ],
              days,
              now,
            ).map((c) => {
              const person = customers.find((p) => p.id === c.customerId)!;
              const retention = customerRetention(a.bookings, zone, now).find(
                (r) => r.phone === person.phone?.replace(/\D/g, ""),
              );
              return (
                <article className={s.cardGlass} key={c.customerId}>
                  <h3>{person.name}</h3>
                  <p>{person.phone}</p>
                  <p>
                    {t("usualDays")}:{" "}
                    {retention?.usualDays ?? t("insufficient")}
                  </p>
                  <p>
                    {t("lastVisit")}:{" "}
                    {formatSaasDateTime(c.lastVisit, locale, zone)}
                  </p>
                </article>
              );
            })}
          </div>
          <h3>{t("consent")}</h3>
          <form
            className={s.recordForm}
            onSubmit={form((f) =>
              saveMarketingConsent({
                tenantId,
                customerId: str(f, "customer"),
                given: str(f, "given") === "yes",
                evidence: str(f, "evidence"),
              }),
            )}
          >
            {field("customer", select("customer", customers))}
            {field(
              "consent",
              <select name="given">
                <option value="no">{t("revoke")}</option>
                <option value="yes">{t("given")}</option>
              </select>,
            )}
            {field("evidence", input("evidence"))}
            {submit}
          </form>
          {a.consents.map((c) => (
            <p key={c.id}>
              {customers.find((p) => p.id === c.customer_id)?.name}:{" "}
              {t(c.given ? "given" : "revoke")}
            </p>
          ))}
        </>
      )}
      {mode === "queue" && (
        <>
          <p className={s.cardHeaderSubtitle}>{t("queueHint")}</p>
          <form
            className={s.recordForm}
            onSubmit={form((f) =>
              addToWaitlist({
                tenantId,
                customerId: str(f, "customer"),
                serviceId: str(f, "service"),
                professionalId: str(f, "professional") || undefined,
                day: str(f, "day"),
              }),
            )}
          >
            {field("customer", select("customer", customers))}
            {field("service", select("service", data.services))}
            {field("professional", select("professional", staff, true))}
            {field("day", input("day", "date", a.day))}
            {submit}
          </form>
          {!a.queue.length && <p className={`${s.emptyState} ${s.emptyPanel}`}>{t("empty")}</p>}
          {a.queue.map((q) => {
            const expired =
              q.status === "offered" &&
              q.expires_at &&
              Date.parse(q.expires_at) <= now;
            return (
              <article className={s.cardGlass} key={q.id}>
                <h3>{customers.find((c) => c.id === q.customer_id)?.name}</h3>
                <p>
                  {q.day} ·{" "}
                  {data.services.find((s) => s.id === q.service_id)?.name} ·{" "}
                  {t(expired ? "expired" : (q.status as "waiting"))}
                </p>
                {q.status === "offered" && !expired && (
                  <button
                    className={s.primaryButton}
                    disabled={busy}
                    onClick={() =>
                      run(() => confirmWaitlist({ tenantId, entryId: q.id }))
                    }
                  >
                    {t("confirm")}
                  </button>
                )}
                {(q.status === "waiting" ||
                  q.status === "expired" ||
                  expired) && (
                  <form
                    className={s.recordForm}
                    onSubmit={form((f) =>
                      offerWaitlist({
                        tenantId,
                        entryId: q.id,
                        professionalId: str(f, "professional"),
                        time: str(f, "time"),
                      }),
                    )}
                  >
                    {field(
                      "professional",
                      select(
                        "professional",
                        staff.filter(
                          (p) =>
                            !q.professional_id || p.id === q.professional_id,
                        ),
                      ),
                    )}
                    {field("start", input("time", "time", "09:00"))}
                    <button disabled={busy} className={s.primaryButton}>
                      {t("offer")}
                    </button>
                  </form>
                )}
                {!["confirmed", "cancelled"].includes(q.status) && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      run(() => cancelWaitlist({ tenantId, entryId: q.id }))
                    }
                  >
                    {t("cancel")}
                  </button>
                )}
              </article>
            );
          })}
        </>
      )}
    </section>
  );
}
