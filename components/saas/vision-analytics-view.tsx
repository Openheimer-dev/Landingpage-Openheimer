"use client";

import React, { useState } from "react";
import {
  Wallet,
  Activity,
  CheckCircle2,
  TrendingUp,
  Download,
  Calendar,
  Layers,
  AlertCircle,
  Clock,
  Filter,
} from "lucide-react";
import type { SaasOperationalData } from "@/lib/saas/types";
import {
  formatSaasMoney,
  formatSaasDateTime,
  type SaasSupportedLocale,
} from "@/lib/saas/i18n";
import { visionCopy as copy, type VisionCopyKey } from "@/lib/saas/vision-copy";
import {
  calculateVisionAnalytics,
  type AnalyticsPeriod,
} from "@/lib/saas/vision-analytics";
import s from "./vision-saas.module.css";

interface VisionAnalyticsViewProps {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
  searchQuery?: string;
}

export function VisionAnalyticsView({
  data,
  locale,
  searchQuery = "",
}: VisionAnalyticsViewProps) {
  const [period, setPeriod] = useState<AnalyticsPeriod>("7d");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  const t = (key: VisionCopyKey) => copy(locale, key);
  const money = (cents: number) =>
    formatSaasMoney(cents, data.tenant.currency, locale);

  const report = calculateVisionAnalytics(data, period);
  const scheduling = ["barbershop", "dentist", "clinic"].includes(
    data.tenant.businessType,
  );

  // Filter items based on local search & category
  const filteredItems = report.items.filter((item) => {
    const matchesSearch =
      !searchQuery ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Export CSV handler (RFC-4180 with BOM for UTF-8 Excel support)
  const handleExportCsv = () => {
    const header = [
      t("date"),
      t("customer"),
      t("phone"),
      scheduling ? t("services") : t("item"),
      t("category"),
      t("status"),
      t("value"),
    ];

    const rows = report.filteredRecords.map((r) => [
      formatSaasDateTime(r.date, locale, data.tenant.timezone),
      `"${r.customerName.replace(/"/g, '""')}"`,
      `"${r.customerPhone}"`,
      `"${r.itemName.replace(/"/g, '""')}"`,
      `"${r.category.replace(/"/g, '""')}"`,
      t(r.status as VisionCopyKey),
      (r.valueCents / 100).toFixed(2),
    ]);

    const csvContent =
      "\uFEFF" +
      [header.join(";"), ...rows.map((row) => row.join(";"))].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `${data.tenant.slug}-analytics-${period}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Peak activity calculation
  const maxHourly = report.hourly.reduce(
    (max, h) => (h.count > max.count ? h : max),
    { hour: 0, count: 0 },
  );

  // Chart data helpers
  const maxRevenue = Math.max(1, ...report.series.map((p) => p.revenue));
  const maxCount = Math.max(1, ...report.series.map((p) => p.total));
  const chartHeight = 180;
  const chartWidth = 560;
  const pointSpacing =
    report.series.length > 1
      ? (chartWidth - 60) / (report.series.length - 1)
      : chartWidth - 60;

  const revenuePoints = report.series
    .map(
      (p, i) =>
        `${30 + i * pointSpacing},${
          chartHeight - 30 - (p.revenue / maxRevenue) * (chartHeight - 60)
        }`,
    )
    .join(" ");

  const countPoints = report.series
    .map(
      (p, i) =>
        `${30 + i * pointSpacing},${
          chartHeight - 30 - (p.total / maxCount) * (chartHeight - 60)
        }`,
    )
    .join(" ");

  return (
    <div className={s.recordsView}>
      {/* 1. Header with Title, Period Filter & Export Action */}
      <div className={s.recordsHeading} style={{ flexWrap: "wrap", gap: 16 }}>
        <div>
          <h2>{t("analytics")}</h2>
          <p className={s.cardHeaderSubtitle}>{t("analyticsSubtitle")}</p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          {/* Period Selector Pills */}
          <div
            className={s.localeSelector}
            role="group"
            aria-label="Filtro de período analítico"
          >
            {(["7d", "30d", "90d", "all"] as const).map((p) => (
              <button
                key={p}
                type="button"
                className={`${s.localeBtn} ${
                  period === p ? s.localeBtnActive : ""
                }`}
                onClick={() => setPeriod(p)}
              >
                {p === "7d" && t("period7d")}
                {p === "30d" && t("period30d")}
                {p === "90d" && t("period90d")}
                {p === "all" && t("periodAll")}
              </button>
            ))}
          </div>

          {/* Export CSV Button */}
          <button
            type="button"
            className={s.primaryButton}
            onClick={handleExportCsv}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 14px",
              fontSize: 12,
            }}
          >
            <Download size={14} />
            <span>{t("exportCsv")}</span>
          </button>
        </div>
      </div>

      {/* 2. Top Metric Cards (Calculated with Actual Tenant Data) */}
      <div className={s.recordCards}>
        <article className={s.statCard}>
          <div className={s.statInfo}>
            <p className={s.statSubtitle}>{t("effectiveRevenue")}</p>
            <div className={s.statValueRow}>
              <strong className={s.statValue}>
                {money(report.effectiveRevenue)}
              </strong>
            </div>
            <p className={s.cardHeaderSubtitle}>{t("completed")}</p>
          </div>
          <div className={s.statIconBox}>
            <Wallet size={20} />
          </div>
        </article>

        <article className={s.statCard}>
          <div className={s.statInfo}>
            <p className={s.statSubtitle}>{t("operationsCount")}</p>
            <div className={s.statValueRow}>
              <strong className={s.statValue}>{report.totalOperations}</strong>
            </div>
            <p className={s.cardHeaderSubtitle}>
              {report.completedOperations} {t("completed").toLowerCase()}
            </p>
          </div>
          <div className={s.statIconBox}>
            <Activity size={20} />
          </div>
        </article>

        <article className={s.statCard}>
          <div className={s.statInfo}>
            <p className={s.statSubtitle}>{t("completion")}</p>
            <div className={s.statValueRow}>
              <strong className={s.statValue}>
                {report.completionRate !== null
                  ? `${report.completionRate}%`
                  : "—"}
              </strong>
            </div>
            <p className={s.cardHeaderSubtitle}>
              {report.cancelledOperations > 0
                ? `${report.cancellationRate}% ${t("cancelled").toLowerCase()}`
                : t("records")}
            </p>
          </div>
          <div className={s.statIconBox}>
            <CheckCircle2 size={20} />
          </div>
        </article>

        <article className={s.statCard}>
          <div className={s.statInfo}>
            <p className={s.statSubtitle}>{t("ticket")}</p>
            <div className={s.statValueRow}>
              <strong className={s.statValue}>
                {report.averageTicket > 0
                  ? money(report.averageTicket)
                  : "—"}
              </strong>
            </div>
            <p className={s.cardHeaderSubtitle}>{t("effectiveRevenue")}</p>
          </div>
          <div className={s.statIconBox}>
            <TrendingUp size={20} />
          </div>
        </article>
      </div>

      {/* 3. Visual Analytics Charts Grid */}
      <div className={s.chartsGrid}>
        {/* Left: Temporal Operations & Revenue Evolution */}
        <article className={s.chartCard}>
          <div className={s.cardHeaderRow}>
            <div>
              <h3 className={s.cardHeaderTitle}>{t("temporalEvolution")}</h3>
              <p className={s.cardHeaderSubtitle}>
                {period === "7d" && t("period7d")}
                {period === "30d" && t("period30d")}
                {period === "90d" && t("period90d")}
                {period === "all" && t("periodAll")}
              </p>
            </div>
          </div>

          {!report.hasEnoughData ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: 200,
                textAlign: "center",
                padding: 24,
                gap: 8,
              }}
            >
              <AlertCircle size={28} style={{ opacity: 0.6 }} />
              <strong>{t("insufficientData")}</strong>
              <small style={{ color: "var(--vision-muted, #a0aec0)", maxWidth: 360 }}>
                {t("insufficientSampleHint")}
              </small>
            </div>
          ) : (
            <div className={s.chartCanvasWrapper}>
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                style={{ width: "100%", height: "auto", overflow: "visible" }}
                aria-label="Gráfico de evolução temporal de operações"
              >
                <defs>
                  <linearGradient id="analyticsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--vision-brand-primary, #0075ff)"
                      stopOpacity="0.4"
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--vision-brand-primary, #0075ff)"
                      stopOpacity="0.0"
                    />
                  </linearGradient>
                </defs>

                {/* Gridlines */}
                {[0.25, 0.5, 0.75, 1].map((pct) => (
                  <line
                    key={pct}
                    x1="30"
                    y1={chartHeight - 30 - pct * (chartHeight - 60)}
                    x2={chartWidth - 30}
                    y2={chartHeight - 30 - pct * (chartHeight - 60)}
                    stroke="rgba(255,255,255,0.08)"
                    strokeDasharray="4 4"
                  />
                ))}

                {/* Area under curve */}
                {report.series.length > 1 && (
                  <polygon
                    points={`30,${chartHeight - 30} ${revenuePoints} ${
                      chartWidth - 30
                    },${chartHeight - 30}`}
                    fill="url(#analyticsGrad)"
                  />
                )}

                {/* Revenue Polyline */}
                <polyline
                  points={revenuePoints}
                  fill="none"
                  stroke="var(--vision-brand-primary, #0075ff)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Operations Count Polyline */}
                <polyline
                  points={countPoints}
                  fill="none"
                  stroke="var(--vision-brand-secondary, #2cd9ff)"
                  strokeWidth="2"
                  strokeDasharray="2 3"
                  strokeLinecap="round"
                />

                {/* Points */}
                {report.series.map((p, i) => {
                  const x = 30 + i * pointSpacing;
                  const y =
                    chartHeight -
                    30 -
                    (p.revenue / maxRevenue) * (chartHeight - 60);
                  return (
                    <g key={p.date}>
                      <circle
                        cx={x}
                        cy={y}
                        r="3.5"
                        fill="#ffffff"
                        stroke="var(--vision-brand-primary, #0075ff)"
                        strokeWidth="2"
                      />
                      {/* X Axis Labels for sparse rendering */}
                      {(report.series.length <= 10 ||
                        i % Math.ceil(report.series.length / 7) === 0 ||
                        i === report.series.length - 1) && (
                        <text
                          x={x}
                          y={chartHeight - 10}
                          textAnchor="middle"
                          fontSize="9"
                          fill="rgba(255,255,255,0.6)"
                        >
                          {p.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Legend */}
              <div
                style={{
                  display: "flex",
                  gap: 16,
                  justifyContent: "flex-end",
                  marginTop: 8,
                  fontSize: 11,
                  color: "var(--vision-muted, #a0aec0)",
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <span
                    style={{
                      width: 12,
                      height: 3,
                      background: "var(--vision-brand-primary, #0075ff)",
                      borderRadius: 2,
                    }}
                  />
                  {t("revenue")}
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <span
                    style={{
                      width: 12,
                      height: 2,
                      borderTop: "2px dashed var(--vision-brand-secondary, #2cd9ff)",
                    }}
                  />
                  {t("operationsCount")}
                </span>
              </div>
            </div>
          )}
        </article>

        {/* Right: Distribution by Category & Status */}
        <article className={s.chartCard}>
          <div className={s.cardHeaderRow}>
            <div>
              <h3 className={s.cardHeaderTitle}>
                {t("distributionByCategory")}
              </h3>
              <p className={s.cardHeaderSubtitle}>
                {t("distributionByStatus")}
              </p>
            </div>
          </div>

          {!report.hasEnoughData ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: 200,
                textAlign: "center",
                padding: 24,
                gap: 8,
              }}
            >
              <AlertCircle size={28} style={{ opacity: 0.6 }} />
              <strong>{t("insufficientData")}</strong>
              <small style={{ color: "var(--vision-muted, #a0aec0)", maxWidth: 360 }}>
                {t("insufficientSampleHint")}
              </small>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 20, paddingTop: 8 }}>
              {/* Status Breakdown Pills */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {report.statuses.map((st) => (
                  <div
                    key={st.status}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 12px",
                      borderRadius: 10,
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      fontSize: 11,
                    }}
                  >
                    <span className={s.badgePill}>{t(st.status as VisionCopyKey)}</span>
                    <strong>{st.count}</strong>
                    <span style={{ color: "var(--vision-muted, #a0aec0)" }}>
                      ({st.percentage}%)
                    </span>
                  </div>
                ))}
              </div>

              {/* Category Progress Bars */}
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {report.categories.map((c) => (
                  <div key={c.category} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 12,
                      }}
                    >
                      <span>{c.category}</span>
                      <strong>
                        {money(c.revenue)} ({c.percentage}%)
                      </strong>
                    </div>
                    <div
                      style={{
                        width: "100%",
                        height: 6,
                        background: "rgba(255,255,255,0.08)",
                        borderRadius: 3,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.min(100, Math.max(0, c.percentage))}%`,
                          height: "100%",
                          background: "var(--vision-brand-gradient, linear-gradient(135deg, #868CFF 0%, #4318FF 100%))",
                          borderRadius: 3,
                          transition: "width 0.3s ease",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Peak Activity Callout */}
              {maxHourly.count > 0 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 14px",
                    borderRadius: 12,
                    background: "rgba(0, 117, 255, 0.1)",
                    border: "1px solid rgba(0, 117, 255, 0.25)",
                    fontSize: 11,
                  }}
                >
                  <Clock size={16} style={{ color: "var(--vision-brand-accent, #0075ff)" }} />
                  <span>
                    Maior concentração de operações na faixa das{" "}
                    <strong>{maxHourly.hour}:00h</strong> ({maxHourly.count}{" "}
                    {t("records").toLowerCase()}).
                  </span>
                </div>
              )}
            </div>
          )}
        </article>
      </div>

      {/* 4. Detailed Performance Table */}
      <article className={s.cardGlass}>
        <div className={s.recordsHeading} style={{ marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>
              {t("performanceByItem")}
            </h3>
            <p className={s.cardHeaderSubtitle}>
              {filteredItems.length} {t("records").toLowerCase()}
            </p>
          </div>

          {/* Category Filter Pills */}
          {report.categories.length > 1 && (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button
                type="button"
                className={`${s.localeBtn} ${
                  selectedCategory === "all" ? s.localeBtnActive : ""
                }`}
                onClick={() => setSelectedCategory("all")}
                style={{ fontSize: 11, padding: "4px 10px" }}
              >
                {t("filterAll")}
              </button>
              {report.categories.map((cat) => (
                <button
                  key={cat.category}
                  type="button"
                  className={`${s.localeBtn} ${
                    selectedCategory === cat.category ? s.localeBtnActive : ""
                  }`}
                  onClick={() => setSelectedCategory(cat.category)}
                  style={{ fontSize: 11, padding: "4px 10px" }}
                >
                  {cat.category}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={s.tableScroll}>
          <table className={s.visionTable}>
            <thead>
              <tr>
                <th>{scheduling ? t("services") : t("item")}</th>
                <th>{t("category")}</th>
                <th>{t("operationsCount")}</th>
                <th>{t("completed")}</th>
                <th>{t("revenue")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.name}>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td>
                    <span className={s.badgePill}>{item.category}</span>
                  </td>
                  <td>{item.count}</td>
                  <td>{item.completedCount}</td>
                  <td>{money(item.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredItems.length === 0 && (
            <p className={s.emptyState}>
              {t("empty")}
              <small>{t("emptyHint")}</small>
            </p>
          )}
        </div>
      </article>

      {/* 5. Honest Methodology & Dataset Insights */}
      <article
        className={s.cardGlass}
        style={{
          borderLeft: "4px solid var(--vision-brand-primary, #0075ff)",
          padding: "16px 20px",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
          <AlertCircle
            size={20}
            style={{
              color: "var(--vision-brand-accent, #0075ff)",
              flexShrink: 0,
              marginTop: 2,
            }}
          />
          <div>
            <strong style={{ display: "block", fontSize: 13, marginBottom: 4 }}>
              Integridade Analítica & Princípio de Realidade
            </strong>
            <p
              style={{
                fontSize: 12,
                color: "var(--vision-muted, #a0aec0)",
                lineHeight: 1.5,
                margin: 0,
              }}
            >
              Todas as métricas são calculadas estritamente a partir das operações
              registradas do estabelecimento ({data.tenant.trade_name}) no período{" "}
              <strong>
                {period === "7d" && t("period7d")}
                {period === "30d" && t("period30d")}
                {period === "90d" && t("period90d")}
                {period === "all" && t("periodAll")}
              </strong>
              , respeitando o fuso horário ({data.tenant.timezone}) e a moeda
              configurada ({data.tenant.currency}). Receita efetiva considera
              exclusivamente operações com status concluído.
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}
