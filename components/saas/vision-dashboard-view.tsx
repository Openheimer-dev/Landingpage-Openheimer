'use client';

import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  MoreVertical,
  ArrowRight,
} from 'lucide-react';
import { SaasOperationalData } from '@/lib/saas/types';
import { SaasSupportedLocale, formatSaasMoney, formatSaasDateTime, getSaasStrings } from '@/lib/saas/i18n';
import { VisionKPIs } from './vision-kpis';
import {
  VisionWelcomeCard,
  VisionSatisfactionGauge,
  VisionActiveUsersChart,
  VisionSalesOverviewChart,
} from './vision-charts';
import s from './vision-saas.module.css';

interface VisionDashboardViewProps {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
  onOpenOperations: () => void;
  onOpenCatalog: () => void;
}

export function VisionDashboardView({
  data,
  locale,
  onOpenOperations,
}: VisionDashboardViewProps) {
  const { tenant, nicheDef, orders, appointments, kpis } = data;
  const t = getSaasStrings(locale);
  const isScheduling = ['barbershop', 'dentist', 'clinic'].includes(tenant.businessType);

  // Status badge helper
  function renderStatusBadge(status: string) {
    switch (status) {
      case 'completed':
      case 'ready':
      case 'confirmed':
        return (
          <span className={`${s.badgePill} ${s.badgeSuccess}`}>
            <CheckCircle2 size={12} />
            <span>{status === 'ready' ? 'Pronto' : 'Concluído'}</span>
          </span>
        );
      case 'preparing':
      case 'pending':
        return (
          <span className={`${s.badgePill} ${s.badgeInfo}`}>
            <Clock size={12} />
            <span>{status === 'preparing' ? 'Preparando' : 'Pendente'}</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className={`${s.badgePill} ${s.badgeDanger}`}>
            <AlertCircle size={12} />
            <span>Cancelado</span>
          </span>
        );
      default:
        return (
          <span className={`${s.badgePill} ${s.badgeWarning}`}>
            <span>Recebido</span>
          </span>
        );
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* ROW 1: MINI STATS (4 CARDS) */}
      <VisionKPIs
        kpis={kpis}
        currency={tenant.currency || 'BRL'}
        niche={tenant.businessType}
        locale={locale}
      />

      {/* ROW 2: FEATURED CARDS (WELCOME + SATISFACTION RATE) */}
      <div className={s.featuredGrid}>
        <VisionWelcomeCard
          tradeName={tenant.trade_name}
          nicheTitle={nicheDef.title}
          locale={locale}
          onOpenOperations={onOpenOperations}
        />
        <VisionSatisfactionGauge rate={kpis.completedRate || 95} locale={locale} />
      </div>

      {/* ROW 3: CHARTS (ACTIVE USERS / BAR CHART + SALES OVERVIEW AREA CHART) */}
      <div className={s.chartsGrid}>
        <VisionActiveUsersChart locale={locale} />
        <VisionSalesOverviewChart locale={locale} />
      </div>

      {/* ROW 4: RECENT ACTIVITY TABLE + TIMELINE */}
      <div className={s.bottomGrid}>
        {/* Recent Items Table (Figma Node 580:3399 Tables style) */}
        <div className={s.cardGlass}>
          <div className={s.cardHeaderRow}>
            <div>
              <h3 className={s.cardHeaderTitle}>
                {isScheduling ? 'Atendimentos Recentes' : 'Pedidos Recentes'}
              </h3>
              <span className={s.cardHeaderSubtitle}>
                {isScheduling
                  ? `${appointments.length} agendamentos registrados`
                  : `${orders.length} pedidos no fluxo`}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenOperations}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--vision-brand-primary, #0075FF)',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span>Ver todos</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className={s.visionTable}>
              <thead>
                <tr>
                  <th>{isScheduling ? 'Cliente & Horário' : 'Pedido & Cliente'}</th>
                  <th>{isScheduling ? 'Serviço & Profissional' : 'Itens'}</th>
                  <th>Valor</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {isScheduling ? (
                  appointments.slice(0, 5).map(apt => (
                    <tr key={apt.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: '#FFFFFF' }}>{apt.customerName}</div>
                        <div style={{ fontSize: 11, color: 'var(--vision-muted, #A0AEC0)' }}>
                          {formatSaasDateTime(apt.scheduledAt, locale, tenant.timezone)}
                        </div>
                      </td>
                      <td>
                        <div style={{ color: '#FFFFFF' }}>{apt.serviceName || 'Serviço'}</div>
                        <div style={{ fontSize: 11, color: 'var(--vision-muted, #A0AEC0)' }}>
                          {apt.professionalName || 'Profissional'}
                        </div>
                      </td>
                      <td style={{ fontWeight: 700, color: '#FFFFFF' }}>
                        {formatSaasMoney(apt.totalPriceCents, tenant.currency, locale)}
                      </td>
                      <td>{renderStatusBadge(apt.status)}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={onOpenOperations}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--vision-muted, #A0AEC0)',
                            cursor: 'pointer',
                          }}
                        >
                          <MoreVertical size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  orders.slice(0, 5).map(ord => (
                    <tr key={ord.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: '#FFFFFF' }}>
                          #{ord.orderNumber} - {ord.customerName}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--vision-muted, #A0AEC0)' }}>
                          {formatSaasDateTime(ord.createdAt, locale, tenant.timezone)}
                        </div>
                      </td>
                      <td>
                        <div style={{ color: '#FFFFFF', maxWidth: 180, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {ord.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--vision-muted, #A0AEC0)' }}>
                          {ord.orderType}
                        </div>
                      </td>
                      <td style={{ fontWeight: 700, color: '#FFFFFF' }}>
                        {formatSaasMoney(ord.totalCents, tenant.currency, locale)}
                      </td>
                      <td>{renderStatusBadge(ord.status)}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={onOpenOperations}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--vision-muted, #A0AEC0)',
                            cursor: 'pointer',
                          }}
                        >
                          <MoreVertical size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Timeline Card (Figma Node 580:3777 style) */}
        <div className={s.cardGlass}>
          <div className={s.cardHeaderRow}>
            <div>
              <h3 className={s.cardHeaderTitle}>
                {t.vision?.ordersTimeline || 'Linha do Tempo Operacional'}
              </h3>
              <span className={s.cardHeaderSubtitle}>Atividades de hoje</span>
            </div>
          </div>

          <div className={s.timelineList}>
            <div className={s.timelineItem}>
              <div className={s.timelineDot} style={{ borderColor: '#01B574' }}>
                <CheckCircle2 size={12} color="#01B574" />
              </div>
              <span className={s.timelineTitle}>Abertura do caixa e expediente</span>
              <span className={s.timelineTime}>08:00 - Sistema pronto</span>
            </div>

            <div className={s.timelineItem}>
              <div className={s.timelineDot} style={{ borderColor: 'var(--vision-brand-primary, #0075FF)' }}>
                <Clock size={12} color="var(--vision-brand-primary, #0075FF)" />
              </div>
              <span className={s.timelineTitle}>
                {isScheduling ? 'Primeiro cliente atendido' : 'Pedido matinal despachado'}
              </span>
              <span className={s.timelineTime}>09:30 - Sucesso</span>
            </div>

            <div className={s.timelineItem}>
              <div className={s.timelineDot} style={{ borderColor: '#FFB547' }}>
                <Clock size={12} color="#FFB547" />
              </div>
              <span className={s.timelineTitle}>Atualização de estoque / insumos</span>
              <span className={s.timelineTime}>11:45 - Verificado</span>
            </div>

            <div className={s.timelineItem}>
              <div className={s.timelineDot} style={{ borderColor: '#01B574' }}>
                <CheckCircle2 size={12} color="#01B574" />
              </div>
              <span className={s.timelineTitle}>Pico operacional gerenciado</span>
              <span className={s.timelineTime}>14:00 - 100% de pontualidade</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
