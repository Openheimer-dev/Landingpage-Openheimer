'use client';

import React from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  ShoppingBag,
  Calendar,
  Layers,
  Users,
  CreditCard,
  HelpCircle,
  ArrowUpRight,
  X,
  Scissors,
  Coffee,
  Utensils,
  Stethoscope,
  Activity,
  Shirt,
  Building2,
} from 'lucide-react';
import { BusinessNiche } from '@/lib/saas/types';
import { SaasSupportedLocale, getSaasStrings } from '@/lib/saas/i18n';
import s from './vision-saas.module.css';

export type VisionTab = 'dashboard' | 'operations' | 'catalog' | 'team' | 'billing';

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
  nicheTitle,
  businessType,
  logoUrl,
  locale,
  isDrawerOpen,
  onCloseDrawer,
}: VisionSidebarProps) {
  const t = getSaasStrings(locale);
  const isScheduling = ['barbershop', 'dentist', 'clinic'].includes(businessType);

  function getNicheIcon(type: BusinessNiche) {
    switch (type) {
      case 'barbershop':
        return <Scissors size={20} />;
      case 'coffee_shop':
        return <Coffee size={20} />;
      case 'restaurant':
        return <Utensils size={20} />;
      case 'dentist':
        return <Stethoscope size={20} />;
      case 'clinic':
        return <Activity size={20} />;
      case 'clothing_store':
        return <Shirt size={20} />;
      default:
        return <Building2 size={20} />;
    }
  }

  const navItems: { id: VisionTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'dashboard',
      label: t.vision?.dashboard || 'Dashboard',
      icon: <LayoutDashboard size={18} />,
    },
    {
      id: 'operations',
      label: isScheduling
        ? t.vision?.scheduling || 'Agenda & Horários'
        : t.vision?.orders || 'Pedidos & Comandas',
      icon: isScheduling ? <Calendar size={18} /> : <ShoppingBag size={18} />,
    },
    {
      id: 'catalog',
      label: isScheduling ? 'Serviços & Procedimentos' : t.vision?.catalog || 'Catálogo & Cardápio',
      icon: <Layers size={18} />,
    },
    {
      id: 'team',
      label: t.vision?.team || 'Equipe & Profissionais',
      icon: <Users size={18} />,
    },
    {
      id: 'billing',
      label: t.vision?.billing || 'Faturamento & Cobrança',
      icon: <CreditCard size={18} />,
    },
  ];

  return (
    <>
      {/* Backdrop overlay for mobile drawer */}
      {isDrawerOpen && (
        <div
          onClick={onCloseDrawer}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            zIndex: 99,
          }}
          aria-hidden="true"
        />
      )}

      <aside
        className={`${s.visionSidebar} ${isDrawerOpen ? s.drawerOpen : ''}`}
        aria-label="Menu Principal"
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
            <span className={s.sidebarNicheBadge}>{nicheTitle}</span>
          </div>

          {/* Close drawer button on mobile */}
          {isDrawerOpen && (
            <button
              onClick={onCloseDrawer}
              style={{
                marginLeft: 'auto',
                background: 'transparent',
                border: 'none',
                color: '#FFFFFF',
                cursor: 'pointer',
                padding: 4,
              }}
              aria-label="Fechar menu"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Navigation list */}
        <nav className={s.sidebarNav}>
          {navItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`${s.navItem} ${isActive ? s.navItemActive : ''}`}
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

        {/* Bottom Help Card (Figma Vision UI) */}
        <div className={s.sidebarHelpCard}>
          <div className={s.helpIconBox}>
            <HelpCircle size={16} />
          </div>
          <h4 className={s.helpTitle}>{t.vision?.needHelp || 'Precisa de ajuda?'}</h4>
          <p className={s.helpSubtitle}>
            {t.vision?.helpSubtitle || 'Consulte a documentação ou acione o suporte 24h'}
          </p>
          <a
            href="https://wa.me/5511999999999"
            target="_blank"
            rel="noopener noreferrer"
            className={s.helpBtn}
          >
            {t.vision?.helpCta || 'Falar com suporte'}
          </a>
        </div>

        {/* Sidebar Footer with discrete links */}
        <div className={s.sidebarFooter}>
          <Link href="/cliente" className={s.footerLink}>
            <span>← {t.vision?.backToHub || 'Central OpenPage'}</span>
          </Link>
          <Link href="/" target="_blank" rel="noopener noreferrer" className={s.footerLink}>
            <span>{t.vision?.openPageSite || 'Site da OpenPage ↗'}</span>
            <ArrowUpRight size={13} />
          </Link>
        </div>
      </aside>
    </>
  );
}
