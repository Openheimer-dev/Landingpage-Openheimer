'use client';

import React from 'react';
import {
  Wallet,
  ShoppingBag,
  CalendarCheck,
  TrendingUp,
  CheckCircle2,
} from 'lucide-react';
import { SaasKPIs, BusinessNiche } from '@/lib/saas/types';
import { SaasSupportedLocale, formatSaasMoney, getSaasStrings } from '@/lib/saas/i18n';
import s from './vision-saas.module.css';

interface VisionKPIsProps {
  kpis: SaasKPIs;
  currency: string;
  niche: BusinessNiche;
  locale: SaasSupportedLocale;
}

export function VisionKPIs({ kpis, currency, niche, locale }: VisionKPIsProps) {
  const t = getSaasStrings(locale);
  const isScheduling = ['barbershop', 'dentist', 'clinic'].includes(niche);

  const cards = [
    {
      title: isScheduling ? 'Faturamento do Dia' : 'Vendas de Hoje',
      value: formatSaasMoney(kpis.todayRevenueCents, currency, locale),
      trend: '+55%',
      trendLabel: 'desde ontem',
      icon: <Wallet size={22} />,
    },
    {
      title: isScheduling
        ? t.kpis?.appointmentsToday || 'Atendimentos Hoje'
        : t.kpis?.ordersToday || 'Pedidos Hoje',
      value: String(kpis.todayCount),
      trend: '+12%',
      trendLabel: 'vs média',
      icon: isScheduling ? <CalendarCheck size={22} /> : <ShoppingBag size={22} />,
    },
    {
      title: t.kpis?.averageTicket || 'Ticket Médio',
      value: formatSaasMoney(kpis.averageTicketCents, currency, locale),
      trend: '+8%',
      trendLabel: 'este mês',
      icon: <TrendingUp size={22} />,
    },
    {
      title: t.kpis?.completionRate || 'Taxa de Conclusão',
      value: `${kpis.completedRate}%`,
      trend: `${kpis.pendingCount} pendentes`,
      trendLabel: '',
      isNeutral: true,
      icon: <CheckCircle2 size={22} />,
    },
  ];

  return (
    <div className={s.miniStatsGrid}>
      {cards.map((c, idx) => (
        <div key={idx} className={s.statCard}>
          <div className={s.statInfo}>
            <span className={s.statSubtitle}>{c.title}</span>
            <div className={s.statValueRow}>
              <span className={s.statValue}>{c.value}</span>
              <span className={c.isNeutral ? s.statBadgeNeutral : s.statBadgePositive}>
                {c.trend}
              </span>
            </div>
            {c.trendLabel && (
              <span style={{ fontSize: 11, color: 'var(--vision-muted, #A0AEC0)', marginTop: 2 }}>
                {c.trendLabel}
              </span>
            )}
          </div>
          <div className={s.statIconBox}>{c.icon}</div>
        </div>
      ))}
    </div>
  );
}
