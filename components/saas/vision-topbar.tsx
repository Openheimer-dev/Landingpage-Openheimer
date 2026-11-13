"use client";

import { automationCopy } from "@/lib/saas/automation/copy";
import React from "react";
import { visionCopy as copy } from "@/lib/saas/vision-copy";
import { Search, Menu } from "lucide-react";
import { VisionTab } from "./vision-sidebar";
import { SaasSupportedLocale, getSaasStrings } from "@/lib/saas/i18n";
import s from "./vision-saas.module.css";
import type { NotificationCenterData } from "@/lib/saas/notification-events";
import { VisionNotifications } from "./vision-notifications";

interface VisionTopbarProps {
  activeTab: VisionTab;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  locale: SaasSupportedLocale;
  notifications?: NotificationCenterData;
  countryCode: string;
  timezone: string;
  onNotificationNavigate?: (tab: VisionTab) => void;
  userTenants?: { id: string; trade_name: string; business_type: string }[];
  currentTenantId: string;
  onTenantChange: (id: string) => void;
  onToggleMobileMenu: () => void;
}

export function VisionTopbar({
  activeTab,
  searchQuery,
  onSearchChange,
  locale,
  notifications,
  countryCode,
  timezone,
  onNotificationNavigate,
  userTenants = [],
  currentTenantId,
  onTenantChange,
  onToggleMobileMenu,
}: VisionTopbarProps) {
  const t = getSaasStrings(locale);

  function getHeadingTitle(tab: VisionTab): string {
    switch (tab) {
      case "queue":
        return automationCopy(locale,"queue");
      case "dashboard":
        return t.vision?.dashboard || "Dashboard";
      case "operations":
        return t.vision?.operations || "Operações";
      case "catalog":
        return t.vision?.catalog || "Catálogo & Serviços";
      case "team":
        return t.vision?.team || "Equipe & Profissionais";
      case "billing":
        return t.vision?.billing || "Faturamento & Cobrança";
      case "customers":
      case "analytics":
      case "diagnosis":
      case "rescue":
      case "settings":
        return copy(locale, tab);
      case "support":
        return copy(locale, "support");
      default:
        return copy(locale, "dashboard");
    }
  }

  return (
    <header className={s.visionTopbar}>
      {/* Breadcrumb & Heading */}
      <div className={s.topbarBreadcrumbCol}>
        <span className={s.breadcrumbText}>
          {t.vision?.pages || "Páginas"} / {getHeadingTitle(activeTab)}
        </span>
        <h1 className={s.topbarHeading}>{getHeadingTitle(activeTab)}</h1>
      </div>

      {/* Actions */}
      <div className={s.topbarActions}>
        {notifications && onNotificationNavigate && <VisionNotifications data={notifications} tenantId={currentTenantId} locale={locale} countryCode={countryCode} timezone={timezone} onNavigate={onNotificationNavigate} />}
        {/* Search Bar */}
        <div className={s.searchBox}>
          <Search
            size={15}
            style={{ color: "var(--vision-muted, #A0AEC0)", flexShrink: 0 }}
          />
          <input
            type="text"
            className={s.searchInput}
            disabled={!['operations','catalog','team','customers','rescue'].includes(activeTab)}
            title={copy(locale, "noSearch")}
            aria-label={copy(locale, "search")}
            placeholder={
              t.vision?.searchPlaceholder || "Buscar pedidos, itens..."
            }
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {/* Multi-Tenant Switcher */}
        {userTenants.length > 1 && (
          <select className={s.tenantSelect}
            aria-label={copy(locale, "name")}
            value={currentTenantId}
            onChange={(e) => onTenantChange(e.target.value)}
          >
            {userTenants.map((tn) => (
              <option
                key={tn.id}
                value={tn.id}
              >
                {tn.trade_name}
              </option>
            ))}
          </select>
        )}

        {/* Status Badge */}
        <div className={s.statusBadge}>
          <span className={s.statusDot} />
          <span>{t.vision?.operational || "SaaS Operacional"}</span>
        </div>

        {/* Mobile Menu Toggle Button */}
        <button
          type="button"
          className={s.mobileToggleBtn}
          onClick={onToggleMobileMenu}
          aria-label={copy(locale, "menu")}
          aria-controls="saas-navigation"
        >
          <Menu size={20} />
        </button>
      </div>
    </header>
  );
}
