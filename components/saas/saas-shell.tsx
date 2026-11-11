"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { SaasOperationalData } from "@/lib/saas/types";
import { normalizeSaasLocale, toIntlLocale } from "@/lib/saas/i18n";
import { getVisionTokens } from "./vision-theme";
import { VisionSidebar, VisionTab } from "./vision-sidebar";
import { VisionTopbar } from "./vision-topbar";
import { VisionDashboardView } from "./vision-dashboard-view";
import { VisionAnalyticsView } from "./vision-analytics-view";
import { VisionOperationsView } from "./vision-operations-view";
import { VisionCatalogView } from "./vision-catalog-view";
import { VisionTeamView } from "./vision-team-view";
import { VisionBusinessView } from "./vision-business-view";
import { VisionAutomationView } from "./vision-automation-view";
import { VisionBillingView } from "./vision-billing-view";
import s from "./vision-saas.module.css";

interface SaasShellProps {
  data: SaasOperationalData;
  userTenants?: { id: string; trade_name: string; business_type: string }[];
}

export function SaasShell({ data, userTenants = [] }: SaasShellProps) {
  const router = useRouter();
  const { tenant, nicheDef } = data;

  const [activeTab, setActiveTab] = useState<VisionTab>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const locale = normalizeSaasLocale(tenant.locale);
  // Deriva tokens oficiais Vision UI baseados na identidade do tenant
  const visionTokens = getVisionTokens(tenant.brandTheme);

  const styleVariables = {
    "--vision-art-tint": visionTokens.artTint,
    "--vision-bg": visionTokens.canvasBg,
    "--vision-card-bg": visionTokens.cardBg,
    "--vision-card-border": visionTokens.cardBorder,
    "--vision-text": visionTokens.textPrimary,
    "--vision-muted": visionTokens.textMuted,
    "--vision-on-brand": visionTokens.onBrand,
    "--vision-brand-primary": visionTokens.brandPrimary,
    "--vision-brand-secondary": visionTokens.brandSecondary,
    "--vision-brand-accent": visionTokens.brandAccent,
    "--vision-brand-gradient": visionTokens.brandGradient,
    "--vision-brand-glow": visionTokens.brandGlow,
    "--brand-rgb": visionTokens.brandRgb,
    "--saas-canvas": visionTokens.canvasBg,
    "--saas-surface": visionTokens.cardBg,
    "--saas-text-base": visionTokens.textPrimary,
    "--saas-text-muted": visionTokens.textMuted,
    "--saas-primary": visionTokens.brandPrimary,
    "--saas-secondary": visionTokens.brandSecondary,
    "--saas-accent": visionTokens.brandAccent,
  } as React.CSSProperties;

  return (
    <div
      className={s.visionRoot}
      style={styleVariables} lang={toIntlLocale(locale)}
      data-tone={visionTokens.tone}
    >
      {/* 1. Sidebar Vertical Oficial (Figma Vision UI) */}
      <VisionSidebar
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setSearchQuery("");
        }}
        tradeName={tenant.trade_name}
        nicheTitle={nicheDef.title}
        businessType={tenant.businessType}
        logoUrl={tenant.logo_url}
        locale={locale}
        isDrawerOpen={isDrawerOpen}
        onCloseDrawer={() => setIsDrawerOpen(false)}
      />

      {/* 2. Área de Conteúdo Principal */}
      <div className={s.visionMain}>
        {/* Topbar no topo da tela */}
        <VisionTopbar
          activeTab={activeTab}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          locale={locale}
          userTenants={userTenants}
          currentTenantId={tenant.id}
          onTenantChange={(tId) => router.push(`/cliente/saas?tenant=${tId}`)}
          onToggleMobileMenu={() => setIsDrawerOpen(!isDrawerOpen)}
        />

        {/* View da Aba Ativa com animação suave de transição */}
        <div className={s.saasViewWrapper} data-saas-view>
          {(
            ["customers", "diagnosis", "rescue", "settings", "support"] as const
          ).map((mode) =>
            activeTab === mode ? (
              <VisionBusinessView
                key={mode}
                mode={mode}
                data={data}
                locale={locale}
                searchQuery={searchQuery}
              />
            ) : null,
          )}
          {activeTab === "dashboard" && (
            <VisionDashboardView
              data={data}
              locale={locale}
              onOpenOperations={() => setActiveTab("operations")}
              onOpenCatalog={() => setActiveTab("catalog")}
            />
          )}

          {activeTab === "analytics" && (
            <VisionAnalyticsView
              data={data}
              locale={locale}
              searchQuery={searchQuery}
            />
          )}

          {activeTab === "operations" && (
            <VisionOperationsView
              data={data}
              locale={locale}
              searchQuery={searchQuery}
            />
          )}

          {activeTab === "catalog" && (
            <VisionCatalogView
              data={data}
              locale={locale}
              searchQuery={searchQuery}
            />
          )}

          {activeTab === "team" && (
            <VisionTeamView
              data={data}
              locale={locale}
              searchQuery={searchQuery}
            />
          )}

          {activeTab === "queue" && data.automation && <VisionAutomationView data={data} locale={locale} mode="queue"/>}
          {activeTab === "billing" && (
            <VisionBillingView data={data} locale={locale} />
          )}
        </div>
      </div>
    </div>
  );
}
