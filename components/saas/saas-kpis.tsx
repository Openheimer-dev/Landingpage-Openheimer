'use client';

import React from 'react';
import { DollarSign, CalendarCheck, CheckCircle2, TrendingUp } from 'lucide-react';
import { SaasKPIs, BusinessNiche } from '@/lib/saas/types';
import s from './saas.module.css';

interface SaasKPIsProps {
  kpis: SaasKPIs;
  currency: string;
  niche: BusinessNiche;
}

function formatMoney(cents: number, currency: string = 'BRL'): string {
  const value = cents / 100;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: currency,
  }).format(value);
}

export function SaasKPIsView({ kpis, currency, niche }: SaasKPIsProps) {
  const isScheduling = ['barbershop', 'dentist', 'clinic'].includes(niche);

  return (
    <div className={s.kpiGrid}>
      <div className={s.kpiCard}>
        <div className={s.kpiLabel}>
          <span>Faturamento Total</span>
          <DollarSign size={15} color="#E8D8BE" />
        </div>
        <div className={s.kpiValue}>{formatMoney(kpis.totalRevenueCents, currency)}</div>
        <div className={s.kpiFoot}>
          <span>Faturamento acumulado</span>
        </div>
      </div>

      <div className={s.kpiCard}>
        <div className={s.kpiLabel}>
          <span>{isScheduling ? 'Atendimentos Hoje' : 'Pedidos Hoje'}</span>
          <CalendarCheck size={15} color="#38BDF8" />
        </div>
        <div className={s.kpiValue}>{kpis.todayCount}</div>
        <div className={s.kpiFoot}>
          <span>{formatMoney(kpis.todayRevenueCents, currency)} hoje</span>
        </div>
      </div>

      <div className={s.kpiCard}>
        <div className={s.kpiLabel}>
          <span>Taxa de Conclusão</span>
          <CheckCircle2 size={15} color="#34D399" />
        </div>
        <div className={s.kpiValue}>{kpis.completedRate}%</div>
        <div className={s.kpiFoot}>
          <span>{kpis.pendingCount} pendentes</span>
        </div>
      </div>

      <div className={s.kpiCard}>
        <div className={s.kpiLabel}>
          <span>Ticket Médio</span>
          <TrendingUp size={15} color="#FBBF24" />
        </div>
        <div className={s.kpiValue}>{formatMoney(kpis.averageTicketCents, currency)}</div>
        <div className={s.kpiFoot}>
          <span>Por atendimento/pedido</span>
        </div>
      </div>
    </div>
  );
}
