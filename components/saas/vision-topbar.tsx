"use client";

import React from "react";
import { visionCopy as copy } from "@/lib/saas/vision-copy";
import { Search, Menu } from "lucide-react";
import { VisionTab } from "./vision-sidebar";
import { SaasSupportedLocale, getSaasStrings } from "@/lib/saas/i18n";
import s from "./vision-saas.module.css";

interface VisionTopbarProps {
  activeTab: VisionTab;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  locale: SaasSupportedLocale;
  onLocaleChange: (loc: SaasSupportedLocale) => void;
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
  onLocaleChange,
  userTenants = [],
  currentTenantId,
  onTenantChange,
  onToggleMobileMenu,
}: VisionTopbarProps) {
  const t = getSaasStrings(locale);

  function getHeadingTitle(tab: VisionTab): string {
    switch (tab) {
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
      default:
        return "Dashboard";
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
        {/* Search Bar */}
        <div className={s.searchBox}>
          <Search
            size={15}
            style={{ color: "var(--vision-muted, #A0AEC0)", flexShrink: 0 }}
          />
          <input
            type="text"
            className={s.searchInput}
            disabled={activeTab === "dashboard" || activeTab === "billing"}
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
          <select
            aria-label={copy(locale, "name")}
            value={currentTenantId}
            onChange={(e) => onTenantChange(e.target.value)}
            style={{
              background: "rgba(15, 20, 53, 0.7)",
              border: "1px solid rgba(226, 232, 240, 0.15)",
              borderRadius: "12px",
              padding: "6px 12px",
              color: "#FFFFFF",
              fontSize: "12px",
              fontWeight: 600,
              outline: "none",
              cursor: "pointer",
            }}
          >
            {userTenants.map((tn) => (
              <option
                key={tn.id}
                value={tn.id}
                style={{ background: "#0F1535", color: "#FFFFFF" }}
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

        {/* Locale Selector */}
        <div className={s.localeSelector} title={copy(locale, "locale")}>
          <button
            type="button"
            className={`${s.localeBtn} ${locale === "pt-br" ? s.localeBtnActive : ""}`}
            onClick={() => onLocaleChange("pt-br")}
          >
            PT
          </button>
          <button
            type="button"
            className={`${s.localeBtn} ${locale === "en" ? s.localeBtnActive : ""}`}
            onClick={() => onLocaleChange("en")}
          >
            EN
          </button>
          <button
            type="button"
            className={`${s.localeBtn} ${locale === "es" ? s.localeBtnActive : ""}`}
            onClick={() => onLocaleChange("es")}
          >
            ES
          </button>
          <button
            type="button"
            className={`${s.localeBtn} ${locale === "fr-ca" ? s.localeBtnActive : ""}`}
            onClick={() => onLocaleChange("fr-ca")}
          >
            FR
          </button>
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
