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
 * Skeleton do grid de 4 KPIs: mesmo .statCard real (padding 24,
 * min-height 120, ícone 32×32, rótulo + valor grande).
 */
export function VisionKpisSkeleton() {
  return (
    <div className={s.miniStatsGrid} role="status" aria-busy="true" aria-label="Carregando indicadores">
      {[1, 2, 3, 4].map((i) => (
        <article key={i} className={s.statCard}>
          <div className={s.statInfo} style={{ flex: 1 }}>
            <SkeletonBox width="64%" height={16} />
            <SkeletonBox width="48%" height={32} />
          </div>
          <SkeletonBox width={32} height={32} borderRadius={12} />
        </article>
      ))}
    </div>
  );
}

/**
 * Skeleton da aba Dashboard na ordem visual real (CSS order):
 * controles de período → KPIs → gráficos → destaques → base
 * (tabela + linha do tempo), usando as mesmas classes de grid/card.
 */
export function VisionDashboardSkeleton() {
  return (
    <div className={s.dashboard} role="status" aria-busy="true" aria-label="Carregando visão geral">
      <div className={s.periodControls} aria-hidden="true">
        {[64, 80, 80].map((width, i) => (
          <SkeletonBox key={i} width={width} height={36} borderRadius={12} />
        ))}
      </div>

      <VisionKpisSkeleton />

      <div className={s.chartsGrid} aria-hidden="true">
        <article className={`${s.cardGlass} ${s.chartCard}`}>
          <div className={s.cardHeaderRow}>
            <div style={{ display: "grid", gap: 8 }}>
              <SkeletonBox width={160} height={24} />
              <SkeletonBox width={192} height={16} />
            </div>
            <SkeletonBox width={176} height={16} />
          </div>
          <SkeletonBox width="100%" height={224} borderRadius={12} style={{ marginTop: 16 }} />
        </article>
        <article className={`${s.cardGlass} ${s.chartCard}`}>
          <div style={{ display: "grid", gap: 8 }}>
            <SkeletonBox width={144} height={24} />
            <SkeletonBox width={176} height={16} />
          </div>
          <SkeletonBox width="100%" height={200} borderRadius={12} style={{ marginTop: 16 }} />
          <div className={s.microStatsRow}>
            {[1, 2, 3].map((i) => (
              <div key={i} style={{ display: "grid", gap: 8 }}>
                <SkeletonBox width="72%" height={16} />
                <SkeletonBox width="48%" height={16} />
              </div>
            ))}
          </div>
        </article>
      </div>

      <div className={s.featuredGrid} aria-hidden="true">
        <article className={`${s.cardGlass} ${s.welcomeCard}`}>
          <div style={{ display: "grid", gap: 8, flex: 1 }}>
            <SkeletonBox width={128} height={16} />
            <SkeletonBox width="56%" height={24} />
            <SkeletonBox width="88%" height={16} />
            <SkeletonBox width="64%" height={16} />
          </div>
          <SkeletonBox width={160} height={40} borderRadius={12} />
        </article>
        <article className={`${s.cardGlass} ${s.satisfactionCard}`}>
          <SkeletonBox width={160} height={24} />
          <SkeletonBox width={128} height={16} />
          <SkeletonBox width={180} height={128} borderRadius={999} />
          <div className={s.satisfactionFooterBox}>
            <SkeletonBox width={32} height={16} />
            <SkeletonBox width={56} height={16} />
            <SkeletonBox width={40} height={16} />
          </div>
        </article>
        <article className={`${s.cardGlass} ${s.referralCard}`}>
          <SkeletonBox width={144} height={24} style={{ marginBottom: 16 }} />
          <div className={s.referralBody}>
            <div style={{ display: "grid", gap: 8 }}>
              <div className={s.insetStat}>
                <SkeletonBox width={96} height={16} />
                <SkeletonBox width={32} height={16} />
              </div>
              <div className={s.insetStat}>
                <SkeletonBox width={96} height={16} />
                <SkeletonBox width={32} height={16} />
              </div>
            </div>
            <SkeletonBox width={120} height={120} borderRadius={999} />
          </div>
        </article>
      </div>

      <div className={s.bottomGrid} aria-hidden="true">
        <article className={s.cardGlass}>
          <div className={s.cardHeaderRow} style={{ marginBottom: 16 }}>
            <div style={{ display: "grid", gap: 8 }}>
              <SkeletonBox width={176} height={24} />
              <SkeletonBox width={208} height={16} />
            </div>
            <SkeletonBox width={128} height={40} borderRadius={12} />
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            <SkeletonBox width="100%" height={40} borderRadius={8} />
            {[1, 2, 3, 4].map((i) => (
              <SkeletonBox key={i} width="100%" height={48} borderRadius={8} />
            ))}
          </div>
        </article>
        <article className={s.cardGlass}>
          <SkeletonBox width={160} height={24} style={{ marginBottom: 8 }} />
          <SkeletonBox width={192} height={16} />
          <div className={s.timelineList}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className={s.timelineItem} style={{ display: "grid", gap: 8 }}>
                <SkeletonBox width={96} height={16} />
                <SkeletonBox width="72%" height={16} />
              </div>
            ))}
          </div>
          <SkeletonBox width={144} height={40} borderRadius={12} style={{ marginTop: 16 }} />
        </article>
      </div>
    </div>
  );
}

/**
 * Skeleton do shell inteiro do SaaS (/cliente/saas): sidebar fixa,
 * topbar e dashboard — mesmo layout do SaasShell, sem pulo quando
 * os dados operacionais chegam.
 */
export function VisionShellSkeleton() {
  return (
    <div className={s.visionRoot} role="status" aria-busy="true" aria-label="Carregando seu painel">
      <aside className={s.visionSidebar} aria-hidden="true">
        <div className={s.sidebarHeader}>
          <SkeletonBox width={40} height={40} borderRadius={12} />
          <div style={{ display: "grid", gap: 8, flex: 1 }}>
            <SkeletonBox width="72%" height={16} />
            <SkeletonBox width="48%" height={16} />
          </div>
        </div>
        <nav className={s.sidebarNav}>
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className={s.navItem}
              style={i === 0 ? { background: "var(--vision-surface-raised)" } : undefined}
            >
              <SkeletonBox width={32} height={32} borderRadius={12} />
              <SkeletonBox width={`${56 + (i % 3) * 12}%`} height={16} />
            </div>
          ))}
        </nav>
        <div className={s.sidebarFooter}>
          <div className={s.footerLink}>
            <SkeletonBox width={24} height={24} borderRadius={8} />
            <SkeletonBox width={128} height={16} />
          </div>
          <div className={s.footerLink}>
            <SkeletonBox width={24} height={24} borderRadius={8} />
            <SkeletonBox width={96} height={16} />
          </div>
        </div>
      </aside>
      <div className={s.visionMain}>
        <header className={s.visionTopbar} aria-hidden="true">
          <div className={s.topbarBreadcrumbCol}>
            <SkeletonBox width={112} height={16} />
            <SkeletonBox width={192} height={24} />
          </div>
          <div className={s.topbarActions}>
            <SkeletonBox width={256} height={44} borderRadius={12} />
            <SkeletonBox width={44} height={44} borderRadius={12} />
            <SkeletonBox width={112} height={32} borderRadius={999} />
          </div>
        </header>
        <VisionDashboardSkeleton />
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
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }} aria-hidden="true">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <SkeletonBox width={176} height={24} />
          <SkeletonBox width={256} height={16} />
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          <SkeletonBox width={320} height={40} borderRadius={12} />
          <SkeletonBox width={128} height={40} borderRadius={12} />
        </div>
      </div>
      <VisionKpisSkeleton />
      <div className={s.chartsGrid} aria-hidden="true">
        <div className={s.chartCard} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <SkeletonBox width={176} height={24} />
            <SkeletonBox width={192} height={32} borderRadius={12} />
          </div>
          <SkeletonBox width="100%" height={224} borderRadius={12} />
        </div>
        <div className={s.chartCard} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <SkeletonBox width={160} height={24} />
          <SkeletonBox width="100%" height={16} />
          <SkeletonBox width="88%" height={16} />
          <SkeletonBox width="72%" height={16} />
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
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }} aria-hidden="true">
        <SkeletonBox width={192} height={24} />
        <SkeletonBox width={144} height={40} borderRadius={12} />
      </div>
      <div className={s.tableScroll} aria-hidden="true">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <SkeletonBox width="100%" height={40} borderRadius={8} />
          {Array.from({ length: rows }).map((_, i) => (
            <SkeletonBox key={i} width="100%" height={48} borderRadius={8} />
          ))}
        </div>
      </div>
    </div>
  );
}
