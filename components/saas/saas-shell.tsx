'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Scissors,
  Coffee,
  Utensils,
  Stethoscope,
  Activity,
  Shirt,
} from 'lucide-react';
import { SaasOperationalData, BusinessNiche } from '@/lib/saas/types';
import { SaasKPIsView } from './saas-kpis';
import { SaasSchedulingView } from './saas-scheduling-view';
import { SaasOrdersView } from './saas-orders-view';
import s from './saas.module.css';

interface SaasShellProps {
  data: SaasOperationalData;
  userTenants?: { id: string; trade_name: string; business_type: string }[];
}

export function SaasShell({ data, userTenants = [] }: SaasShellProps) {
  const router = useRouter();
  const { tenant, nicheDef, appointments, services, professionals, products, orders, kpis } = data;

  const isSchedulingNiche = ['barbershop', 'dentist', 'clinic'].includes(tenant.businessType);

  const styleVariables = {
    '--saas-canvas': '#F8FAFC',
    '--saas-surface': '#FFFFFF',
    '--saas-border': 'rgba(20, 38, 61, 0.08)',
    '--saas-text-base': '#0F172A',
    '--saas-text-muted': '#64748B',
    '--saas-brand-primary': tenant.brandTheme?.primary || '#14263D',
    '--saas-brand-secondary': tenant.brandTheme?.secondary || '#0B1522',
    '--saas-brand-accent': tenant.brandTheme?.accent || '#D4A373',
    '--saas-primary': tenant.brandTheme?.primary || '#14263D',
    '--saas-secondary': tenant.brandTheme?.secondary || '#0B1522',
    '--saas-accent': tenant.brandTheme?.accent || '#D4A373',
  } as React.CSSProperties;

  function getNicheIcon(niche: BusinessNiche) {
    switch (niche) {
      case 'barbershop':
        return <Scissors size={18} />;
      case 'coffee_shop':
        return <Coffee size={18} />;
      case 'restaurant':
        return <Utensils size={18} />;
      case 'dentist':
        return <Stethoscope size={18} />;
      case 'clinic':
        return <Activity size={18} />;
      case 'clothing_store':
        return <Shirt size={18} />;
      default:
        return <Building2 size={18} />;
    }
  }

  return (
    <div className={s.saasRoot} style={styleVariables}>
      {/* Topbar */}
      <header className={s.saasTopbar}>
        <div className={s.topbarLeft}>
          <Link href="/cliente" className={s.backHubBtn}>
            <ArrowLeft size={14} />
            <span>Voltar à central OpenPage</span>
          </Link>

          <div className={s.brandIdentity}>
            <div className={s.brandLogo}>
              {tenant.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={tenant.logo_url}
                  alt={tenant.trade_name}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 2 }}
                />
              ) : (
                getNicheIcon(tenant.businessType)
              )}
            </div>
            <div className={s.brandInfo}>
              <span className={s.brandName}>{tenant.trade_name}</span>
              <span className={s.nicheBadge}>{nicheDef.title}</span>
            </div>
          </div>
        </div>

        <div className={s.topbarRight}>
          {userTenants.length > 1 && (
            <select
              className={s.tenantSelector}
              value={tenant.id}
              onChange={e => router.push(`/cliente/saas?tenant=${e.target.value}`)}
            >
              {userTenants.map(t => (
                <option key={t.id} value={t.id}>
                  {t.trade_name}
                </option>
              ))}
            </select>
          )}

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 9999,
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              color: '#059669',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <CheckCircle2 size={14} />
            <span>SaaS Operacional</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className={s.saasContent}>
        {/* Real-time KPIs */}
        <SaasKPIsView kpis={kpis} currency={tenant.currency || 'BRL'} niche={tenant.businessType} locale={tenant.locale} />

        {/* Niche Specialized View */}
        {isSchedulingNiche ? (
          <SaasSchedulingView
            tenantId={tenant.id}
            niche={tenant.businessType}
            currency={tenant.currency || 'BRL'}
            appointments={appointments}
            services={services}
            professionals={professionals}
          />
        ) : (
          <SaasOrdersView
            tenantId={tenant.id}
            niche={tenant.businessType}
            currency={tenant.currency || 'BRL'}
            orders={orders}
            products={products}
          />
        )}
      </main>
    </div>
  );
}
