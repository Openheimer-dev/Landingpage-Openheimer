"use client";

import React, { useState, useId, useMemo } from "react";
import {
  Wallet,
  Activity,
  CheckCircle2,
  TrendingUp,
  Download,
  AlertCircle,
  Clock,
  Layers,
  BarChart2,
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

type MetricMode = "revenue" | "operations" | "both";

// Helper for generating smooth cubic Bézier curves
function getCubicBezierPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  }
  if (points.length === 2) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} L ${points[1].x.toFixed(1)} ${points[1].y.toFixed(1)}`;
  }
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = i > 0 ? points[i - 1] : points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = i < points.length - 2 ? points[i + 2] : p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function VisionAnalyticsView({
  data,
  locale,
  searchQuery = "",
}: VisionAnalyticsViewProps) {
  const chartId = useId();
  const [period, setPeriod] = useState<AnalyticsPeriod>("7d");
  const [metricMode, setMetricMode] = useState<MetricMode>("both");
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const t = (key: VisionCopyKey) => copy(locale, key);
  const money = (cents: number) =>
    formatSaasMoney(cents, data.tenant.currency, locale);

  const report = calculateVisionAnalytics(data, period);
  const scheduling = ["barbershop", "dentist", "clinic"].includes(
    data.tenant.businessType,
  );

  // Filter items based on local search & category
  const filteredItems = useMemo(() => {
    return report.items.filter((item) => {
      const matchesSearch =
        !searchQuery ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [report.items, searchQuery, selectedCategory]);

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

  // Chart dimensions & scaling (8px grid scale)
  const chartHeight = 220;
  const chartWidth = 720;
  const padLeft = metricMode === "operations" ? 48 : 72;
  const padRight = metricMode === "both" ? 48 : 24;
  const padTop = 24;
  const padBottom = 32;
  const usableWidth = chartWidth - padLeft - padRight;
  const usableHeight = chartHeight - padTop - padBottom;

  const maxRevenue = Math.max(1, ...report.series.map((p) => p.revenue));
  const maxCount = Math.max(1, ...report.series.map((p) => p.total));

  const pointSpacing =
    report.series.length > 1
      ? usableWidth / (report.series.length - 1)
      : usableWidth;

  const revenueCoordinates = useMemo(() => {
    return report.series.map((p, i) => ({
      x: padLeft + i * pointSpacing,
      y: padTop + usableHeight - (p.revenue / maxRevenue) * usableHeight,
      ...p,
    }));
  }, [report.series, padLeft, pointSpacing, padTop, usableHeight, maxRevenue]);

  const countCoordinates = useMemo(() => {
    return report.series.map((p, i) => ({
      x: padLeft + i * pointSpacing,
      y: padTop + usableHeight - (p.total / maxCount) * usableHeight,
      ...p,
    }));
  }, [report.series, padLeft, pointSpacing, padTop, usableHeight, maxCount]);

  const revenuePath = useMemo(
    () => getCubicBezierPath(revenueCoordinates),
    [revenueCoordinates],
  );

  const countPath = useMemo(
    () => getCubicBezierPath(countCoordinates),
    [countCoordinates],
  );

  const revenueAreaPath = useMemo(() => {
    if (revenueCoordinates.length < 2) return "";
    const first = revenueCoordinates[0];
    const last = revenueCoordinates[revenueCoordinates.length - 1];
    return `${revenuePath} L ${last.x.toFixed(1)} ${(padTop + usableHeight).toFixed(1)} L ${first.x.toFixed(1)} ${(padTop + usableHeight).toFixed(1)} Z`;
  }, [revenueCoordinates, revenuePath, padTop, usableHeight]);

  const countAreaPath = useMemo(() => {
    if (countCoordinates.length < 2) return "";
    const first = countCoordinates[0];
    const last = countCoordinates[countCoordinates.length - 1];
    return `${countPath} L ${last.x.toFixed(1)} ${(padTop + usableHeight).toFixed(1)} L ${first.x.toFixed(1)} ${(padTop + usableHeight).toFixed(1)} Z`;
  }, [countCoordinates, countPath, padTop, usableHeight]);

  // Selected or hovered point for interactive tooltip
  const activeIndex = hoveredIndex ?? (revenueCoordinates.length > 0 ? revenueCoordinates.length - 1 : null);
  const activeRevPoint = activeIndex !== null ? revenueCoordinates[activeIndex] : null;
  const activeCountPoint = activeIndex !== null ? countCoordinates[activeIndex] : null;

  // Smart X-axis label display rule (avoids label collisions)
  const shouldShowLabel = (i: number, total: number) => {
    if (total <= 7) return true;
    if (total <= 14) return i % 2 === 0 || i === total - 1;
    if (total <= 31) return i % 5 === 0 || i === total - 1;
    return i % Math.ceil(total / 6) === 0 || i === total - 1;
  };

  return (
    <div className={s.recordsView} style={{ gap: 24 }}>
      {/* 1. Header with Title, Period Filter & Export Action (Strict 8px grid) */}
      <div className={s.recordsHeading} style={{ flexWrap: "wrap", gap: 16 }}>
        <div>
          <h2>{t("analytics")}</h2>
          <p className={s.cardHeaderSubtitle}>{t("analyticsSubtitle")}</p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          {/* Period Selector Pills (8px gap & 40px min-height) */}
          <div
            className={s.localeSelector}
            role="group"
            aria-label="Filtro de período analítico"
            style={{ gap: 8, padding: 4 }}
          >
            {(["7d", "30d", "90d", "all"] as const).map((p) => {
              const isSelected = period === p;
              return (
                <button
                  key={p}
                  type="button"
                  aria-pressed={isSelected}
                  className={`${s.localeBtn} ${isSelected ? s.localeBtnActive : ""}`}
                  onClick={() => {
                    setPeriod(p);
                    setHoveredIndex(null);
                  }}
                  style={{
                    padding: "8px 16px",
                    minHeight: 40,
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {p === "7d" && t("period7d")}
                  {p === "30d" && t("period30d")}
                  {p === "90d" && t("period90d")}
                  {p === "all" && t("periodAll")}
                </button>
              );
            })}
          </div>

          {/* Export CSV Button (8px gap & 40px min-height) */}
          <button
            type="button"
            className={s.secondaryButton}
            onClick={handleExportCsv}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 16px",
              minHeight: 40,
              fontSize: 12,
              borderRadius: 8,
              background: "#161D2E",
              border: "1px solid #252F44",
              color: "#ffffff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <Download size={15} />
            <span>{t("exportCsv")}</span>
          </button>
        </div>
      </div>

      {/* 2. Top Metric Cards (Calculated strictly from Tenant Data, 24px grid gap) */}
      <div className={s.miniStatsGrid}>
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

      {/* 3. Visual Analytics Charts Grid (24px gap) */}
      <div className={s.chartsGrid} style={{ gap: 24 }}>
        {/* Left: Premium Temporal Evolution with Metric Switcher */}
        <article className={s.chartCard} style={{ display: "flex", flexDirection: "column" }}>
          <div
            className={s.cardHeaderRow}
            style={{
              flexWrap: "wrap",
              gap: 16,
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
          >
            <div>
              <h3 className={s.cardHeaderTitle}>{t("temporalEvolution")}</h3>
              <p className={s.cardHeaderSubtitle}>
                {period === "7d" && t("period7d")}
                {period === "30d" && t("period30d")}
                {period === "90d" && t("period90d")}
                {period === "all" && t("periodAll")}
              </p>
            </div>

            {/* Metric Mode Switcher (8px spacing & aria-pressed) */}
            <div
              role="group"
              aria-label="Alternar métrica do gráfico"
              style={{ display: "flex", gap: 8, alignItems: "center" }}
            >
              <button
                type="button"
                aria-pressed={metricMode === "revenue"}
                onClick={() => setMetricMode("revenue")}
                style={{
                  padding: "6px 14px",
                  minHeight: 32,
                  fontSize: 12,
                  fontWeight: 600,
                  borderRadius: 8,
                  cursor: "pointer",
                  transition: "all 0.18s ease",
                  background: metricMode === "revenue" ? "var(--vision-brand-primary, #cb3cff)" : "#161D2E",
                  color: metricMode === "revenue" ? "#ffffff" : "#94A3B8",
                  border: metricMode === "revenue" ? "1px solid var(--vision-brand-primary, #cb3cff)" : "1px solid #252F44",
                }}
              >
                {t("chartMetricRevenue")}
              </button>
              <button
                type="button"
                aria-pressed={metricMode === "operations"}
                onClick={() => setMetricMode("operations")}
                style={{
                  padding: "6px 14px",
                  minHeight: 32,
                  fontSize: 12,
                  fontWeight: 600,
                  borderRadius: 8,
                  cursor: "pointer",
                  transition: "all 0.18s ease",
                  background: metricMode === "operations" ? "var(--vision-brand-primary, #cb3cff)" : "#161D2E",
                  color: metricMode === "operations" ? "#ffffff" : "#94A3B8",
                  border: metricMode === "operations" ? "1px solid var(--vision-brand-primary, #cb3cff)" : "1px solid #252F44",
                }}
              >
                {t("chartMetricOperations")}
              </button>
              <button
                type="button"
                aria-pressed={metricMode === "both"}
                onClick={() => setMetricMode("both")}
                style={{
                  padding: "6px 14px",
                  minHeight: 32,
                  fontSize: 12,
                  fontWeight: 600,
                  borderRadius: 8,
                  cursor: "pointer",
                  transition: "all 0.18s ease",
                  background: metricMode === "both" ? "var(--vision-brand-primary, #cb3cff)" : "#161D2E",
                  color: metricMode === "both" ? "#ffffff" : "#94A3B8",
                  border: metricMode === "both" ? "1px solid var(--vision-brand-primary, #cb3cff)" : "1px solid #252F44",
                }}
              >
                {t("chartMetricCombined")}
              </button>
            </div>
          </div>

          {!report.hasEnoughData ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: 240,
                textAlign: "center",
                padding: 32,
                gap: 16,
              }}
            >
              <AlertCircle size={32} style={{ color: "var(--vision-brand-primary, #0075ff)", opacity: 0.8 }} />
              <strong style={{ fontSize: 15 }}>{t("insufficientData")}</strong>
              <small style={{ color: "var(--vision-muted, #a0aec0)", maxWidth: 380, lineHeight: 1.6 }}>
                {t("insufficientSampleHint")}
              </small>
            </div>
          ) : (
            <div className={s.chartCanvasWrapper} style={{ position: "relative" }}>
              {/* Responsive SVG Chart with Bézier smoothing */}
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                style={{ width: "100%", height: "auto", overflow: "visible", display: "block" }}
                aria-label="Gráfico analítico de evolução temporal com curvas Bézier"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft") {
                    setHoveredIndex((prev) => Math.max(0, (prev ?? revenueCoordinates.length - 1) - 1));
                  } else if (e.key === "ArrowRight") {
                    setHoveredIndex((prev) => Math.min(revenueCoordinates.length - 1, (prev ?? 0) + 1));
                  }
                }}
              >
                <defs>
                  {/* Revenue Curve Gradient */}
                  <linearGradient id={`${chartId}-revGrad`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--vision-brand-primary, #0075ff)" stopOpacity="0.45" />
                    <stop offset="60%" stopColor="var(--vision-brand-primary, #0075ff)" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="var(--vision-brand-primary, #0075ff)" stopOpacity="0.0" />
                  </linearGradient>

                  {/* Operations Curve Gradient */}
                  <linearGradient id={`${chartId}-opsGrad`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--vision-brand-secondary, #2cd9ff)" stopOpacity="0.35" />
                    <stop offset="60%" stopColor="var(--vision-brand-secondary, #2cd9ff)" stopOpacity="0.06" />
                    <stop offset="100%" stopColor="var(--vision-brand-secondary, #2cd9ff)" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Gridlines & Left/Right Unit Labels */}
                {[0, 0.25, 0.5, 0.75, 1].map((pct) => {
                  const y = padTop + usableHeight - pct * usableHeight;
                  const revVal = Math.round(pct * maxRevenue);
                  const countVal = Math.round(pct * maxCount);
                  return (
                    <g key={pct}>
                      <line
                        x1={padLeft}
                        y1={y}
                        x2={chartWidth - padRight}
                        y2={y}
                        stroke="var(--vision-card-border, rgba(226, 232, 240, 0.16))"
                        strokeDasharray="4 4"
                      />
                      {/* Left Y-axis label: Revenue or Operations */}
                      {metricMode !== "operations" && (
                        <text
                          x={padLeft - 10}
                          y={y + 4}
                          textAnchor="end"
                          fontSize="9.5"
                          fill="var(--vision-muted, #a0aec0)"
                          fontFamily="monospace"
                        >
                          {money(revVal)}
                        </text>
                      )}
                      {metricMode === "operations" && (
                        <text
                          x={padLeft - 10}
                          y={y + 4}
                          textAnchor="end"
                          fontSize="9.5"
                          fill="var(--vision-muted, #a0aec0)"
                          fontFamily="monospace"
                        >
                          {countVal} op
                        </text>
                      )}
                      {/* Right Y-axis label: Operations in combined mode */}
                      {metricMode === "both" && (
                        <text
                          x={chartWidth - padRight + 10}
                          y={y + 4}
                          textAnchor="start"
                          fontSize="9.5"
                          fill="var(--vision-brand-secondary, #2cd9ff)"
                          fontFamily="monospace"
                        >
                          {countVal}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Revenue Bézier Area & Curve */}
                {(metricMode === "revenue" || metricMode === "both") && revenueCoordinates.length > 1 && (
                  <>
                    <path d={revenueAreaPath} fill={`url(#${chartId}-revGrad)`} />
                    <path
                      d={revenuePath}
                      fill="none"
                      stroke="var(--vision-brand-primary, #0075ff)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </>
                )}

                {/* Operations Bézier Area & Curve */}
                {(metricMode === "operations" || metricMode === "both") && countCoordinates.length > 1 && (
                  <>
                    {metricMode === "operations" && (
                      <path d={countAreaPath} fill={`url(#${chartId}-opsGrad)`} />
                    )}
                    <path
                      d={countPath}
                      fill="none"
                      stroke="var(--vision-brand-secondary, #2cd9ff)"
                      strokeWidth={metricMode === "both" ? "2.5" : "3"}
                      strokeDasharray={metricMode === "both" ? "4 3" : undefined}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </>
                )}

                {/* Interactive Crosshair & Indicator for Active Hover */}
                {activeRevPoint && (
                  <g pointerEvents="none">
                    <line
                      x1={activeRevPoint.x}
                      y1={padTop}
                      x2={activeRevPoint.x}
                      y2={padTop + usableHeight}
                      stroke="rgba(255, 255, 255, 0.25)"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    {(metricMode === "revenue" || metricMode === "both") && (
                      <circle
                        cx={activeRevPoint.x}
                        cy={activeRevPoint.y}
                        r="6"
                        fill="#ffffff"
                        stroke="var(--vision-brand-primary, #0075ff)"
                        strokeWidth="3"
                      />
                    )}
                    {(metricMode === "operations" || metricMode === "both") && activeCountPoint && (
                      <circle
                        cx={activeCountPoint.x}
                        cy={activeCountPoint.y}
                        r="5"
                        fill="var(--vision-brand-secondary, #2cd9ff)"
                        stroke="#060b28"
                        strokeWidth="2"
                      />
                    )}
                  </g>
                )}

                {/* Invisible hover capture slices along X-axis */}
                {revenueCoordinates.map((p, i) => {
                  const sliceWidth = pointSpacing;
                  const sliceX = p.x - sliceWidth / 2;
                  return (
                    <rect
                      key={p.date}
                      x={sliceX}
                      y={padTop}
                      width={sliceWidth}
                      height={usableHeight}
                      fill="transparent"
                      style={{ cursor: "pointer" }}
                      onPointerEnter={() => setHoveredIndex(i)}
                      onClick={() => setHoveredIndex(i)}
                    />
                  );
                })}

                {/* X-Axis Date Labels with Smart Sampling */}
                {revenueCoordinates.map((p, i) => {
                  if (!shouldShowLabel(i, revenueCoordinates.length)) return null;
                  return (
                    <text
                      key={p.date}
                      x={p.x}
                      y={chartHeight - 8}
                      textAnchor="middle"
                      fontSize="10"
                      fill={hoveredIndex === i ? "var(--vision-text, #ffffff)" : "var(--vision-muted, #a0aec0)"}
                      fontWeight={hoveredIndex === i ? 700 : 500}
                    >
                      {p.label}
                    </text>
                  );
                })}
              </svg>

              {/* Floating Tooltip Card */}
              {activeRevPoint && (
                <div
                  style={{
                    position: "absolute",
                    top: Math.max(8, activeRevPoint.y - 70),
                    left: Math.min(
                      usableWidth - 80,
                      Math.max(padLeft, activeRevPoint.x - 70),
                    ),
                    padding: "8px 12px",
                    borderRadius: 10,
                    background: "rgba(10, 15, 36, 0.96)",
                    border: "1px solid rgba(226, 232, 240, 0.22)",
                    boxShadow: "0 12px 32px rgba(0, 0, 0, 0.6)",
                    color: "#ffffff",
                    backdropFilter: "blur(12px)",
                    pointerEvents: "none",
                    zIndex: 10,
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                    minWidth: 140,
                  }}
                >
                  <strong style={{ fontSize: 11, color: "#ffffff", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: 4 }}>
                    {activeRevPoint.label}
                  </strong>
                  {(metricMode === "revenue" || metricMode === "both") && (
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 11 }}>
                      <span style={{ color: "#93c5fd" }}>{t("effectiveRevenue")}:</span>
                      <strong style={{ color: "#ffffff" }}>{money(activeRevPoint.revenue)}</strong>
                    </div>
                  )}
                  {(metricMode === "operations" || metricMode === "both") && (
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 11 }}>
                      <span style={{ color: "#67e8f9" }}>{t("operationsCount")}:</span>
                      <strong style={{ color: "#ffffff" }}>{activeRevPoint.total} ({activeRevPoint.completed} {t("completed").toLowerCase()})</strong>
                    </div>
                  )}
                </div>
              )}

              {/* Legend with explicit units & 16px gap */}
              <div
                style={{
                  display: "flex",
                  gap: 24,
                  justifyContent: "flex-end",
                  alignItems: "center",
                  marginTop: 16,
                  fontSize: 11,
                  color: "var(--vision-muted, #a0aec0)",
                  flexWrap: "wrap",
                }}
              >
                {(metricMode === "revenue" || metricMode === "both") && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <span
                      style={{
                        width: 14,
                        height: 4,
                        background: "var(--vision-brand-primary, #0075ff)",
                        borderRadius: 2,
                      }}
                    />
                    <span>{t("chartYAxisRevenue")} ({data.tenant.currency})</span>
                  </span>
                )}
                {(metricMode === "operations" || metricMode === "both") && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <span
                      style={{
                        width: 14,
                        height: 2,
                        borderTop: "2px dashed var(--vision-brand-secondary, #2cd9ff)",
                      }}
                    />
                    <span>{t("chartYAxisOperations")} (unidades)</span>
                  </span>
                )}
              </div>
            </div>
          )}
        </article>

        {/* Right: Category Distribution & Status Proportions */}
        <article className={s.chartCard} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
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
                minHeight: 240,
                textAlign: "center",
                padding: 32,
                gap: 16,
              }}
            >
              <AlertCircle size={32} style={{ color: "var(--vision-brand-primary, #0075ff)", opacity: 0.8 }} />
              <strong style={{ fontSize: 15 }}>{t("insufficientData")}</strong>
              <small style={{ color: "var(--vision-muted, #a0aec0)", maxWidth: 360, lineHeight: 1.6 }}>
                {t("insufficientSampleHint")}
              </small>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 24, paddingTop: 8 }}>
              {/* Status Breakdown Pills (8px gap) */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {report.statuses.map((st) => (
                  <div
                    key={st.status}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "8px 16px",
                      borderRadius: 12,
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      fontSize: 12,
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

              {/* Category Progress Bars (16px gap) */}
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {report.categories.map((c) => (
                  <div key={c.category} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 12.5,
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>{c.category}</span>
                      <strong>
                        {money(c.revenue)} ({c.percentage}%)
                      </strong>
                    </div>
                    <div
                      style={{
                        width: "100%",
                        height: 8,
                        background: "rgba(255,255,255,0.08)",
                        borderRadius: 4,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.min(100, Math.max(0, c.percentage))}%`,
                          height: "100%",
                          background: "var(--vision-brand-gradient, linear-gradient(135deg, #868CFF 0%, #4318FF 100%))",
                          borderRadius: 4,
                          transition: "width 0.3s ease",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Peak Activity Callout (Strict 16px padding & 8px gap) */}
              {maxHourly.count > 0 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 16px",
                    borderRadius: 12,
                    background: "rgba(0, 117, 255, 0.1)",
                    border: "1px solid rgba(0, 117, 255, 0.25)",
                    fontSize: 12,
                  }}
                >
                  <Clock size={18} style={{ color: "var(--vision-brand-accent, #0075ff)", flexShrink: 0 }} />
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
        <div className={s.recordsHeading} style={{ marginBottom: 16, flexWrap: "wrap", gap: 16 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>
              {t("performanceByItem")}
            </h3>
            <p className={s.cardHeaderSubtitle}>
              {filteredItems.length} {t("records").toLowerCase()}
            </p>
          </div>

          {/* Category Filter Pills (Strict 8px gap) */}
          {report.categories.length > 1 && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className={`${s.localeBtn} ${
                  selectedCategory === "all" ? s.localeBtnActive : ""
                }`}
                onClick={() => setSelectedCategory("all")}
                style={{ fontSize: 11, padding: "6px 14px", minHeight: 32 }}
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
                  style={{ fontSize: 11, padding: "6px 14px", minHeight: 32 }}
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
                  <td>
                    <strong>{money(item.revenue)}</strong>
                  </td>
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

      {/* 5. Honest Methodology & Dataset Insights (Multiples of 8px padding) */}
      <article
        className={s.cardGlass}
        style={{
          borderLeft: "4px solid var(--vision-brand-primary, #0075ff)",
          padding: "16px 24px",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
          <AlertCircle
            size={22}
            style={{
              color: "var(--vision-brand-accent, #0075ff)",
              flexShrink: 0,
              marginTop: 2,
            }}
          />
          <div>
            <strong style={{ display: "block", fontSize: 13.5, marginBottom: 6 }}>
              Integridade Analítica & Princípio de Realidade
            </strong>
            <p
              style={{
                fontSize: 12,
                color: "var(--vision-muted, #a0aec0)",
                lineHeight: 1.6,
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
