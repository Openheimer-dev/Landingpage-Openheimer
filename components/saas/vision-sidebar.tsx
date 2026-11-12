"use client";

import { automationCopy } from "@/lib/saas/automation/copy";
import React, { useEffect, useRef } from "react";
import { visionCopy as copy, localizedNiche } from "@/lib/saas/vision-copy";
import Link from "next/link";
import {
  LayoutDashboard,
  Clock as ClockIcon,
  ShoppingBag,
  Calendar,
  Layers,
  Users,
  CreditCard,
  ArrowUpRight,
  X,
  Scissors,
  Coffee,
  Utensils,
  Stethoscope,
  Activity,
  Shirt,
  Building2,
  BarChart3,
  ScanLine,
  Target,
  Settings,
} from "lucide-react";
import { BusinessNiche } from "@/lib/saas/types";
import { SaasSupportedLocale } from "@/lib/saas/i18n";
import s from "./vision-saas.module.css";

export type VisionTab =
  | "dashboard"
  | "queue"
  | "operations"
  | "catalog"
  | "team"
  | "billing"
  | "customers"
  | "analytics"
  | "diagnosis"
  | "rescue"
  | "settings"
  | "support";

interface VisionSidebarProps {
  activeTab: VisionTab;
  onTabChange: (tab: VisionTab) => void;
  tradeName: string;
  nicheTitle: string;
  businessType: BusinessNiche;
  logoUrl?: string | null;
  locale: SaasSupportedLocale;
  isDrawerOpen: boolean;
  onCloseDrawer: () => void;
}

export function VisionSidebar({
  activeTab,
  onTabChange,
  tradeName,

  businessType,
  logoUrl,
  locale,
  isDrawerOpen,
  onCloseDrawer,
}: VisionSidebarProps) {
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!isDrawerOpen) return;
    const previous = document.activeElement as HTMLElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseDrawer();
      if (e.key === "Tab") {
        const nodes = Array.from(
          panel.current?.querySelectorAll<HTMLElement>("button,a") || [],
        );
        if (e.shiftKey && document.activeElement === nodes[0]) {
          e.preventDefault();
          nodes.at(-1)?.focus();
        } else if (!e.shiftKey && document.activeElement === nodes.at(-1)) {
          e.preventDefault();
          nodes[0]?.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = previousOverflow;
      previous?.focus();
    };
  }, [isDrawerOpen, onCloseDrawer]);
  const isScheduling = ["barbershop", "dentist", "clinic"].includes(
    businessType,
  );

  function getNicheIcon(type: BusinessNiche) {
    switch (type) {
      case "barbershop":
        return <Scissors size={20} />;
      case "coffee_shop":
        return <Coffee size={20} />;
      case "restaurant":
        return <Utensils size={20} />;
      case "dentist":
        return <Stethoscope size={20} />;
      case "clinic":
        return <Activity size={20} />;
      case "clothing_store":
        return <Shirt size={20} />;
      default:
        return <Building2 size={20} />;
    }
  }

  const navItems: { id: VisionTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "dashboard",
      label: copy(locale, "dashboard"),
      icon: <LayoutDashboard size={18} />,
    },
    {
      id: "operations",
      label: isScheduling ? copy(locale, "agenda") : copy(locale, "orders"),
      icon: isScheduling ? <Calendar size={18} /> : <ShoppingBag size={18} />,
    },
    {
      id: "catalog",
      label: copy(locale, isScheduling ? "services" : "catalog"),
      icon: <Layers size={18} />,
    },
    {
      id: "team",
      label: copy(locale, "team"),
      icon: <Users size={18} />,
    },
    {
      id: "billing",
      label: copy(locale, "billing"),
      icon: <CreditCard size={18} />,
    },
  ];

  navItems.splice(2, 0, {
    id: "customers",
    label: copy(locale, "customers"),
    icon: <Users size={18} />,
  });
  navItems.push(
    {
      id: "analytics",
      label: copy(locale, "analytics"),
      icon: <BarChart3 size={18} />,
    },
    {
      id: "diagnosis",
      label: copy(locale, "diagnosis"),
      icon: <ScanLine size={18} />,
    },
    { id: "rescue", label: copy(locale, "rescue"), icon: <Target size={18} /> },
    {
      id: "settings",
      label: copy(locale, "settings"),
      icon: <Settings size={18} />,
    },
    {
      id: "support",
      label: copy(locale, "support"),
      icon: <Building2 size={18} />,
    },
  );

  const order:VisionTab[]=['dashboard','operations','customers','team','catalog','analytics','diagnosis','rescue','billing','settings','support'];
  navItems.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
  if (isScheduling) navItems.splice(2, 0, {id:"queue",label:automationCopy(locale,"queue"),icon:<ClockIcon/>});

  return (
    <>
      {/* Backdrop overlay for mobile drawer */}
      {isDrawerOpen && (
        <div
          onClick={onCloseDrawer}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.7)",
            zIndex: 99,
          }}
          aria-hidden="true"
        />
      )}

      <aside
        className={`${s.visionSidebar} ${isDrawerOpen ? s.drawerOpen : ""}`}
        ref={panel}
        id="saas-navigation"
        aria-label={copy(locale, "menu")}
      >
        {/* Header with Logo and Brand Name */}
        <div className={s.sidebarHeader}>
          <div className={s.sidebarLogoWrapper}>
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt={tradeName} className={s.sidebarLogoImg} />
            ) : (
              getNicheIcon(businessType)
            )}
          </div>
          <div className={s.sidebarBrandInfo}>
            <span className={s.sidebarBrandName}>{tradeName}</span>
            <span className={s.sidebarNicheBadge}>
              {localizedNiche(locale, businessType)}
            </span>
          </div>

          {/* Close drawer button on mobile */}
          {isDrawerOpen && (
            <button
              onClick={onCloseDrawer}
              style={{
                marginLeft: "auto",
                background: "transparent",
                border: "none",
                color: "#FFFFFF",
                cursor: "pointer",
                padding: 4,
              }}
              aria-label={copy(locale, "close")}
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Navigation list */}
        <nav className={s.sidebarNav}>
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                data-tab={item.id}
                type="button"
                className={`${s.navItem} ${isActive ? s.navItemActive : ""}`}
                aria-current={isActive ? "page" : undefined}
                title={item.label}
                onClick={() => {
                  onTabChange(item.id);
                  if (isDrawerOpen) onCloseDrawer();
                }}
              >
                <div className={s.navIconBox}>{item.icon}</div>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer with discrete links */}
        <div className={s.sidebarFooter}>
          <Link href="/cliente" className={s.footerLink}>
            <span>← {copy(locale, "central")}</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className={s.footerLink}
          >
            <span>OpenPage</span>
            <ArrowUpRight size={13} />
          </Link>
        </div>
      </aside>
    </>
  );
}
