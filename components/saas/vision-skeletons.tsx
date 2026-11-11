"use client";

import React from "react";
import s from "./vision-saas.module.css";

interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
}

export function SkeletonBox({
  className = "",
  style,
  width,
  height,
  borderRadius = 8,
}: SkeletonProps) {
  return (
    <div
      className={`${s.skeletonBox} ${className}`}
      style={{
        width,
        height,
        borderRadius,
        ...style,
      }}
      aria-hidden="true"
    />
  );
}

/**
 * Skeleton para o grid de 4 KPIs no topo do Dashboard e Análises (Dashdark X)
 */
export function VisionKpisSkeleton() {
  return (
    <div className={s.miniStatsGrid} role="status" aria-busy="true" aria-label="Carregando indicadores">
      {[1, 2, 3, 4].map((i) => (
        <article key={i} className={s.statCard} style={{ minHeight: 110 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
            <SkeletonBox width="60%" height={14} />
            <SkeletonBox width="80%" height={28} />
          </div>
          <SkeletonBox width={40} height={40} borderRadius={10} />
        </article>
      ))}
    </div>
  );
}

/**
 * Skeleton para a aba Dashboard (Visão Geral)
 */
export function VisionDashboardSkeleton() {
  return (
    <div className={s.dashboard} role="status" aria-busy="true" aria-label="Carregando visão geral">
      <div className={s.periodControls} style={{ marginBottom: 16 }}>
        <SkeletonBox width={220} height={40} borderRadius={8} />
      </div>
      <VisionKpisSkeleton />
      <div className={s.featuredGrid} style={{ marginTop: 24 }}>
        <div className={s.cardGlass} style={{ minHeight: 280, display: "flex", flexDirection: "column", gap: 16, padding: 24 }}>
          <SkeletonBox width="40%" height={24} />
          <SkeletonBox width="80%" height={16} />
          <SkeletonBox width="65%" height={16} />
          <SkeletonBox width={140} height={38} borderRadius={8} style={{ marginTop: "auto" }} />
        </div>
        <div className={s.cardGlass} style={{ minHeight: 280, display: "flex", flexDirection: "column", gap: 16, padding: 24 }}>
          <SkeletonBox width="50%" height={20} />
          <SkeletonBox width="100%" height={160} borderRadius={12} />
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton para a aba Análises (Dashdark X Chart & Distribution)
 */
export function VisionAnalyticsSkeleton() {
  return (
    <div className={s.analyticsView} role="status" aria-busy="true" aria-label="Carregando análises">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <SkeletonBox width={180} height={28} />
          <SkeletonBox width={260} height={14} />
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <SkeletonBox width={320} height={40} borderRadius={8} />
          <SkeletonBox width={120} height={40} borderRadius={8} />
        </div>
      </div>
      <VisionKpisSkeleton />
      <div className={s.chartsGrid} style={{ marginTop: 24, gap: 24 }}>
        <div className={s.chartCard} style={{ minHeight: 340, padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <SkeletonBox width={180} height={24} />
            <SkeletonBox width={200} height={32} borderRadius={8} />
          </div>
          <SkeletonBox width="100%" height={220} borderRadius={12} />
        </div>
        <div className={s.chartCard} style={{ minHeight: 340, padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
          <SkeletonBox width={160} height={24} />
          <SkeletonBox width="100%" height={14} />
          <SkeletonBox width="90%" height={14} />
          <SkeletonBox width="75%" height={14} />
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton para visualização de tabelas (Operações, Pedidos, Catálogo, Clientes, Equipe)
 */
export function VisionTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className={s.cardGlass} role="status" aria-busy="true" aria-label="Carregando dados">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <SkeletonBox width={200} height={24} />
        <SkeletonBox width={140} height={38} borderRadius={8} />
      </div>
      <div className={s.tableScroll}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: 12 }}>
          <SkeletonBox width="100%" height={44} borderRadius={6} />
          {Array.from({ length: rows }).map((_, i) => (
            <SkeletonBox key={i} width="100%" height={52} borderRadius={6} />
          ))}
        </div>
      </div>
    </div>
  );
}
