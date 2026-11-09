"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SaasOperationalData } from "@/lib/saas/types";
import { SaasSupportedLocale, normalizeSaasLocale } from "@/lib/saas/i18n";
import { getVisionTokens } from "./vision-theme";
import { VisionSidebar, VisionTab } from "./vision-sidebar";
import { VisionTopbar } from "./vision-topbar";
import { VisionDashboardView } from "./vision-dashboard-view";
import { VisionOperationsView } from "./vision-operations-view";
import { VisionCatalogView } from "./vision-catalog-view";
import { VisionTeamView } from "./vision-team-view";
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
  const [locale, setLocale] = useState<SaasSupportedLocale>(() =>
    normalizeSaasLocale(tenant.locale || "pt-br"),
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem("openpage:saas:locale:" + tenant.id);
        setLocale(normalizeSaasLocale(saved || tenant.locale));
      } catch {
        /* Storage may be disabled. */
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [tenant.id, tenant.locale]);
  function changeLocale(value: SaasSupportedLocale) {
    setLocale(value);
    try {
      localStorage.setItem("openpage:saas:locale:" + tenant.id, value);
    } catch {
      /* Selection remains usable without storage. */
    }
  }
  // Deriva tokens oficiais Vision UI baseados na identidade do tenant
  const visionTokens = getVisionTokens(tenant.brandTheme);

  const styleVariables = {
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
    "--saas-canvas": visionTokens.canvasBg,
    "--saas-surface": "#10153B",
    "--saas-text-base": "#FFFFFF",
    "--saas-text-muted": "#A0AEC0",
    "--saas-primary": visionTokens.brandPrimary,
    "--saas-secondary": visionTokens.brandSecondary,
    "--saas-accent": visionTokens.brandAccent,
  } as React.CSSProperties;

  return (
    <div className={s.visionRoot} style={styleVariables}>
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
          onLocaleChange={changeLocale}
          userTenants={userTenants}
          currentTenantId={tenant.id}
          onTenantChange={(tId) => router.push(`/cliente/saas?tenant=${tId}`)}
          onToggleMobileMenu={() => setIsDrawerOpen(!isDrawerOpen)}
        />

        {/* View da Aba Ativa */}
        <div data-saas-view>
          {activeTab === "dashboard" && (
            <VisionDashboardView
              data={data}
              locale={locale}
              onOpenOperations={() => setActiveTab("operations")}
              onOpenCatalog={() => setActiveTab("catalog")}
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

          {activeTab === "billing" && (
            <VisionBillingView data={data} locale={locale} />
          )}
        </div>
      </div>
    </div>
  );
}
