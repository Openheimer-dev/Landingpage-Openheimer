'use client';

import React from 'react';
import { DollarSign, CalendarCheck, CheckCircle2, TrendingUp } from 'lucide-react';
import { SaasKPIs, BusinessNiche } from '@/lib/saas/types';
import { formatSaasMoney, getSaasStrings, normalizeSaasLocale, SaasSupportedLocale } from '@/lib/saas/i18n';
import s from './saas.module.css';

interface SaasKPIsProps {
  kpis: SaasKPIs;
  currency: string;
  niche: BusinessNiche;
  locale?: string;
}

export function SaasKPIsView({ kpis, currency, niche, locale = 'pt-br' }: SaasKPIsProps) {
  const normLocale = normalizeSaasLocale(locale);
  const t = getSaasStrings(normLocale).kpis;
  const isScheduling = ['barbershop', 'dentist', 'clinic'].includes(niche);

  return (
    <div className={s.kpiGrid}>
      {/* CARD 1: FATURAMENTO TOTAL */}
      <div className={s.kpiCard}>
        <div className={s.kpiLabel}>
          <span>{t.totalRevenue}</span>
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 6,
              background: 'rgba(20, 38, 61, 0.06)',
              color: 'var(--saas-brand-primary, #14263D)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <DollarSign size={14} />
          </div>
        </div>
        <div className={s.kpiValue}>{formatSaasMoney(kpis.totalRevenueCents, currency, normLocale)}</div>
        <div className={s.kpiFoot}>
          <span>{t.accumulatedRevenue}</span>
        </div>
      </div>

      {/* CARD 2: ATENDIMENTOS / PEDIDOS HOJE */}
      <div className={s.kpiCard}>
        <div className={s.kpiLabel}>
          <span>{isScheduling ? t.appointmentsToday : t.ordersToday}</span>
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 6,
              background: 'rgba(2, 132, 199, 0.1)',
              color: '#0284C7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CalendarCheck size={14} />
          </div>
        </div>
        <div className={s.kpiValue}>{kpis.todayCount}</div>
        <div className={s.kpiFoot}>
          <span>
            {formatSaasMoney(kpis.todayRevenueCents, currency, normLocale)} {t.todaySuffix}
          </span>
        </div>
      </div>

      {/* CARD 3: TAXA DE CONCLUSÃO */}
      <div className={s.kpiCard}>
        <div className={s.kpiLabel}>
          <span>{t.completionRate}</span>
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 6,
              background: 'rgba(5, 150, 105, 0.1)',
              color: '#059669',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckCircle2 size={14} />
          </div>
        </div>
        <div className={s.kpiValue}>{kpis.completedRate}%</div>
        <div className={s.kpiFoot}>
          <span>{kpis.pendingCount} {t.pendingSuffix}</span>
        </div>
      </div>

      {/* CARD 4: TICKET MÉDIO */}
      <div className={s.kpiCard}>
        <div className={s.kpiLabel}>
          <span>{t.averageTicket}</span>
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 6,
              background: 'rgba(217, 119, 6, 0.1)',
              color: '#D97706',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <TrendingUp size={14} />
          </div>
        </div>
        <div className={s.kpiValue}>{formatSaasMoney(kpis.averageTicketCents, currency, normLocale)}</div>
        <div className={s.kpiFoot}>
          <span>{t.perUnit}</span>
        </div>
      </div>
    </div>
  );
}
