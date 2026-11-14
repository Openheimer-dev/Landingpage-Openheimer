"use client";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  Wallet,
  ShoppingBag,
  Layers,
  Clock,
} from "lucide-react";
import type { SaasOperationalData } from "@/lib/saas/types";
import {
  formatSaasMoney,
  formatSaasDateTime,
  toIntlLocale,
  type SaasSupportedLocale,
} from "@/lib/saas/i18n";
import { visionCopy as copy, type VisionCopyKey } from "@/lib/saas/vision-copy";
import { operationalSeries } from "@/lib/saas/vision-analytics";
import { getLinePath } from "@/lib/saas/chart-path";
import s from "./vision-saas.module.css";
export function VisionDashboardView({
  data: incomingData,
  locale,
  onOpenOperations,
  onOpenCatalog,
}: {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
  onOpenOperations: () => void;
  onOpenCatalog: () => void;
}) {
  const [period, setPeriod] = useState<1 | 7 | 30>(7);
  const [reference] = useState(() => new Date());
  const cutoff = new Date(reference);
  cutoff.setUTCDate(cutoff.getUTCDate() - (period - 1));
  const localDay = (value: string | Date) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: incomingData.tenant.timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(value));
  const from = localDay(cutoff),
    to = localDay(reference);
  const inPeriod = (value: string) =>
    localDay(value) >= from && localDay(value) <= to;
  const data = {
    ...incomingData,
    orders: incomingData.orders.filter((r) => inPeriod(r.createdAt)),
    appointments: incomingData.appointments.filter((r) =>
      inPeriod(r.scheduledAt),
    ),
  };
  const t = (key: VisionCopyKey) => copy(locale, key),
    a = operationalSeries(data, reference, period),
    money = (n: number) => formatSaasMoney(n, data.tenant.currency, locale, data.tenant.country_code),
    scheduling = ["barbershop", "dentist", "clinic"].includes(
      data.tenant.businessType,
    );
  const events = (
    scheduling
      ? data.appointments.map((r) => ({
          id: r.id,
          name: r.customerName,
          date: r.scheduledAt,
          status: r.status,
          value: r.totalPriceCents,
          detail: r.serviceName,
        }))
      : data.orders.map((r) => ({
          id: r.id,
          name: r.customerName,
          date: r.createdAt,
          status: r.status,
          value: r.totalCents,
          detail: "#" + r.orderNumber,
        }))
  ).sort((x, y) => y.date.localeCompare(x.date));
  const maxCount = Math.max(1, ...a.series.map((r) => r.count)),
    maxRevenue = Math.max(0, ...a.series.map((r) => r.revenue)),
    hasRevenue = maxRevenue > 0;
  const revenueCoordinates = a.series.map((r, i) => ({
    x: 90 + (i * 490) / Math.max(1, a.series.length - 1),
    y: 220 - (hasRevenue ? (r.revenue / maxRevenue) * 170 : 0),
  }));
  const countCoordinates = a.series.map((r, i) => ({
    x: 90 + (i * 490) / Math.max(1, a.series.length - 1),
    y: 220 - (r.count / maxCount) * 170,
  }));
  const revenuePath = getLinePath(revenueCoordinates);
  const countPath = getLinePath(countCoordinates);
  const revenueAreaPath = revenueCoordinates.length > 1
    ? `${revenuePath} L ${revenueCoordinates.at(-1)!.x.toFixed(1)} 220 L ${revenueCoordinates[0].x.toFixed(1)} 220 Z`
    : "";
  const cards = [
    { label: t("revenue"), value: money(a.revenue), Icon: Wallet },
    {
      label: t(scheduling ? "agenda" : "orders"),
      value: String(a.total),
      Icon: ShoppingBag,
    },
    {
      label: t("ticket"),
      value: money(a.done ? a.revenue / a.done : 0),
      Icon: Layers,
    },
    {
      label: t("completion"),
      value: a.rate === null ? "—" : a.rate + "%",
      Icon: Check,
    },
  ];
  return (
    <div className={s.dashboard} data-testid="dashboard">
      <div className={s.periodControls}>
        {([1, 7, 30] as const).map((value) => (
          <button
            key={value}
            aria-pressed={period === value}
            onClick={() => setPeriod(value)}
          >
            {t(value === 1 ? "today" : value === 7 ? "week" : "month")}
          </button>
        ))}
      </div>
      <div className={s.miniStatsGrid}>
        {cards.map(({ label, value, Icon }) => (
          <article className={s.statCard} key={label}>
            <div>
              <p className={s.statSubtitle}>{label}</p>
              <strong className={s.statValue}>{value}</strong>
            </div>
            <span className={s.statIconBox}>
              <Icon size={21} />
            </span>
          </article>
        ))}
      </div>
      <div className={s.featuredGrid}>
        <article className={`${s.cardGlass} ${s.welcomeCard}`}>
          <div className={s.welcomeGlowArt} />
          <div>
            <p className={s.welcomeEyebrow}>{t("welcome")}</p>
            <h2 className={s.welcomeTitle}>{data.tenant.trade_name}</h2>
            <p className={s.welcomeDesc}>{t("intro")}</p>
          </div>
          <button className={s.welcomeCtaLink} onClick={onOpenOperations}>
            {t("manage")}
            <ArrowRight size={15} />
          </button>
        </article>
        <article className={`${s.cardGlass} ${s.satisfactionCard}`}>
          <h2>{t("completion")}</h2>
          <p className={s.cardHeaderSubtitle}>{t("records")}</p>
          <div
            className={s.gaugeContainer}
            role="img"
            aria-label={`${t("completion")}: ${a.rate ?? "—"}`}
          >
            <svg viewBox="0 0 220 160" aria-hidden="true">
              <path
                d="M25 130 A85 85 0 1 1 195 130"
                pathLength="100"
                fill="none"
                stroke="var(--vision-muted)" strokeOpacity=".15"
                strokeWidth="12"
              />
              <path
                d="M25 130 A85 85 0 1 1 195 130"
                pathLength="100"
                fill="none"
                stroke="var(--vision-brand-accent)"
                strokeWidth="12"
                strokeDasharray={`${a.rate ?? 0} 100`}
                strokeLinecap="round"
              />
            </svg>
            <span className={s.gaugeCenterText}>
              <Check size={22} />
            </span>
          </div>
          <div className={s.satisfactionFooterBox}>
            <span>0%</span>
            <strong>{a.rate === null ? "—" : a.rate + "%"}</strong>
            <span>100%</span>
          </div>
        </article>
        <article className={`${s.cardGlass} ${s.referralCard}`}>
          <h2>{t("overview")}</h2>
          <div className={s.referralBody}>
            <div>
              <div className={s.insetStat}>
                <p>{t("completed")}</p>
                <strong>{a.done}</strong>
              </div>
              <div className={s.insetStat}>
                <p>{t("pending")}</p>
                <strong>
                  {
                    events.filter((r) =>
                      [
                        "pending",
                        "confirmed",
                        "received",
                        "preparing",
                        "ready",
                      ].includes(r.status),
                    ).length
                  }
                </strong>
              </div>
            </div>
            <div className={s.score}>
              <small>{t("revenue")}</small>
              <strong>{money(a.revenue)}</strong>
              <small>{t("records")}</small>
            </div>
          </div>
        </article>
      </div>
      <div className={s.chartsGrid}>
        <article className={`${s.cardGlass} ${s.chartCard}`}>
          <div className={s.cardHeaderRow}>
            <div>
              <h2>{t("overview")}</h2>
              <p className={s.cardHeaderSubtitle}>{t("period")}</p>
            </div>
            <div className={s.chartLegend} aria-hidden="true">
              <span><i />{t("revenue")}</span>
              <span><i />{t(scheduling ? "agenda" : "orders")}</span>
            </div>
          </div>
          {a.series.some((r) => r.revenue > 0 || r.count > 0) ? (
            <svg
              key={period}
              className={s.areaChart}
              viewBox="0 0 620 260"
              role="img"
              aria-label={t("overview")}
            >
              {[0, 1 / 3, 2 / 3, 1].map((fraction) => {
                const y = 220 - fraction * 170;
                return (
                  <g key={fraction}>
                    <line x1="90" x2="580" y1={y} y2={y} stroke="var(--vision-muted)" strokeOpacity=".28" strokeDasharray="4 4" />
                    {hasRevenue && <text x="82" y={y + 4} textAnchor="end" fill="var(--vision-muted)" fontSize="10">{money(maxRevenue * fraction)}</text>}
                    <text x={hasRevenue ? "588" : "82"} y={y + 4} textAnchor={hasRevenue ? "start" : "end"} fill="var(--vision-chart-secondary)" fontSize="10">{Math.round(maxCount * fraction)}</text>
                  </g>
                );
              })}
              {hasRevenue && revenueAreaPath && <path
                d={revenueAreaPath}
                fill="var(--vision-brand-primary)"
                opacity=".25"
              />}
              {hasRevenue && <path
                className={s.chartLine}
                pathLength="100"
                d={revenuePath}
                fill="none"
                stroke="var(--vision-brand-accent)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />}
              {hasRevenue && revenueCoordinates.length === 1 && <circle cx={revenueCoordinates[0].x} cy={revenueCoordinates[0].y} r="4" fill="var(--vision-brand-accent)" />}
              <path
                className={s.chartLine}
                pathLength="100"
                d={countPath}
                fill="none"
                stroke="var(--vision-chart-secondary)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {countCoordinates.length === 1 && <circle cx={countCoordinates[0].x} cy={countCoordinates[0].y} r="4" fill="var(--vision-chart-secondary)" />}
              {a.series.map((r, i) => (
                <text
                  key={r.date}
                  x={90 + (i * 490) / Math.max(1, a.series.length - 1)}
                  y="250"
                  textAnchor="middle"
                  fill="var(--vision-muted)"
                  fontSize="11"
                >
                  {new Intl.DateTimeFormat(toIntlLocale(locale, data.tenant.country_code), {
                    weekday: "short",
                    timeZone: data.tenant.timezone,
                  }).format(new Date(r.date))}
                </text>
              ))}
            </svg>
          ) : (
            <div className={s.chartEmpty}>
              <Wallet size={30} />
              <p>{t("empty")}</p>
              <small>{t("emptyHint")}</small>
            </div>
          )}
        </article>
        <article className={`${s.cardGlass} ${s.chartCard}`}>
          <h2>{t("weekly")}</h2>
          <p className={s.cardHeaderSubtitle}>{t("period")}</p>
          {a.series.some((r) => r.count > 0) ? (
            <div className={s.barChart} key={period} role="img" aria-label={t("weekly")}>
              {a.series.map((r) => (
                <div key={r.date}>
                  <span>{r.count}</span>
                  <i
                    style={{ height: r.count > 0 ? Math.max(3, (r.count / maxCount) * 150) : 0 }}
                  />
                  <small>
                    {new Intl.DateTimeFormat(toIntlLocale(locale, data.tenant.country_code), {
                      weekday: "short",
                      timeZone: data.tenant.timezone,
                    }).format(new Date(r.date))}
                  </small>
                </div>
              ))}
            </div>
          ) : (
            <div className={s.chartEmpty}>
              <ShoppingBag size={30} />
              <p>{t("empty")}</p>
              <small>{t("emptyHint")}</small>
            </div>
          )}
          <div className={s.microStatsRow}>
            {[
              [t("completed"), a.done],
              [
                t("pending"),
                events.filter((r) =>
                  [
                    "pending",
                    "confirmed",
                    "received",
                    "preparing",
                    "ready",
                  ].includes(r.status),
                ).length,
              ],
              [t("catalog"), data.products.length + data.services.length],
            ].map(([label, value]) => (
              <div key={label}>
                <small>{label}</small>
                <strong>{value}</strong>
                <span className={s.microProgressBar} />
              </div>
            ))}
          </div>
        </article>
      </div>
      <div className={s.bottomGrid}>
        <article className={s.cardGlass}>
          <div className={s.cardHeaderRow}>
            <div>
              <h2>{t(scheduling ? "agenda" : "orders")}</h2>
              <p className={s.cardHeaderSubtitle}>
                {t("records")} · {a.total}
              </p>
            </div>
            <button className={s.welcomeCtaLink} onClick={onOpenOperations}>
              {t("viewAll")}
              <ArrowRight size={14} />
            </button>
          </div>
          <div className={s.tableScroll}>
            <table className={s.visionTable}>
              <thead>
                <tr>
                  <th>{t("customer")}</th>
                  <th>{t("item")}</th>
                  <th>{t("value")}</th>
                  <th>{t("status")}</th>
                </tr>
              </thead>
              <tbody>
                {events.slice(0, 6).map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong>{r.name}</strong>
                      <small>
                        {formatSaasDateTime(
                          r.date,
                          locale,
                          data.tenant.timezone,
                        )}
                      </small>
                    </td>
                    <td>{r.detail}</td>
                    <td>{money(r.value)}</td>
                    <td>
                      <span className={s.badgePill}>
                        {t(r.status as VisionCopyKey)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!events.length && (
              <div className={s.emptyState}>
                {t("empty")}
                <button onClick={onOpenOperations}>{t("new")}</button>
              </div>
            )}
          </div>
        </article>
        <article className={s.cardGlass}>
          <h2>{t("activity")}</h2>
          <p className={s.cardHeaderSubtitle}>{t("records")}</p>
          <div className={s.timelineList}>
            {events.slice(0, 6).map((r) => (
              <div className={s.timelineItem} key={r.id}>
                <Clock size={15} />
                <div>
                  <strong>
                    {r.detail} · {t(r.status as VisionCopyKey)}
                  </strong>
                  <time>
                    {formatSaasDateTime(r.date, locale, data.tenant.timezone)}
                  </time>
                </div>
              </div>
            ))}
            {!events.length && <p className={s.emptyState}>{t("emptyHint")}</p>}
          </div>
          <button className={s.welcomeCtaLink} onClick={onOpenCatalog}>
            {t("catalog")}
            <ArrowRight size={14} />
          </button>
        </article>
      </div>
    </div>
  );
}
