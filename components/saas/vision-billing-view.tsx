'use client';

import React from 'react';
import {
  FileText,
  Download,
  CreditCard,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  QrCode,
  Banknote,
} from 'lucide-react';
import { SaasOperationalData } from '@/lib/saas/types';
import { SaasSupportedLocale, formatSaasMoney } from '@/lib/saas/i18n';
import s from './vision-saas.module.css';

interface VisionBillingViewProps {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
}

export function VisionBillingView({ data, locale }: VisionBillingViewProps) {
  const { tenant, kpis } = data;

  const invoices = [
    { code: '#MS-415646', date: '01 de Novembro, 2026', amountCents: 18000 },
    { code: '#RV-126749', date: '01 de Outubro, 2026', amountCents: 18000 },
    { code: '#FB-212562', date: '01 de Setembro, 2026', amountCents: 18000 },
    { code: '#QW-103578', date: '01 de Agosto, 2026', amountCents: 18000 },
  ];

  const transactions = [
    { title: 'Recebimento de Pedidos do Dia', time: 'Hoje, 14:20', amountCents: kpis.todayRevenueCents || 45000, isInflow: true },
    { title: 'Taxa de Gateway & Processamento', time: 'Hoje, 11:45', amountCents: 1250, isInflow: false },
    { title: 'Fechamento de Caixa Semanal', time: 'Ontem, 20:00', amountCents: 320000, isInflow: true },
    { title: 'Assinatura Plataforma OpenPage', time: '01 Nov, 08:30', amountCents: 18000, isInflow: false },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: '#FFFFFF' }}>
          Faturamento & Gestão Financeira
        </h2>
        <p style={{ fontSize: 13, color: 'var(--vision-muted, #A0AEC0)' }}>
          Visão consolidada de recebimentos, métodos de pagamento aceitos e faturas no padrão Vision UI Billing.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24 }}>
        {/* Left Column: Corporate Card & Payment Methods */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Corporate Credit Card Widget (Figma Node 580:3007) */}
          <div className={s.creditCardWidget}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className={s.cardChip} />
              <CreditCard size={24} color="#FFFFFF" opacity={0.8} />
            </div>

            <div className={s.cardNumberText}>
              7852 &nbsp;•••• &nbsp;•••• &nbsp;2201
            </div>

            <div className={s.cardDetailsRow}>
              <div>
                <div style={{ fontSize: 9, opacity: 0.7 }}>Titular da Conta</div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{tenant.trade_name}</div>
              </div>
              <div>
                <div style={{ fontSize: 9, opacity: 0.7 }}>Expiração</div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>05/29</div>
              </div>
            </div>
          </div>

          {/* Payment Methods Card */}
          <div className={s.cardGlass}>
            <div className={s.cardHeaderRow}>
              <h3 className={s.cardHeaderTitle}>Métodos de Pagamento Aceitos</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: 14,
                  background: 'rgba(15, 20, 53, 0.6)',
                  border: '1px solid rgba(226, 232, 240, 0.08)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <QrCode size={20} color="#01B574" />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>PIX Instantâneo</div>
                    <div style={{ fontSize: 11, color: 'var(--vision-muted, #A0AEC0)' }}>Sem taxa de intermediação</div>
                  </div>
                </div>
                <span className={`${s.badgePill} ${s.badgeSuccess}`}>Ativo</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: 14,
                  background: 'rgba(15, 20, 53, 0.6)',
                  border: '1px solid rgba(226, 232, 240, 0.08)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <CreditCard size={20} color="var(--vision-brand-primary, #0075FF)" />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>Cartão de Crédito & Débito</div>
                    <div style={{ fontSize: 11, color: 'var(--vision-muted, #A0AEC0)' }}>Visa, Master, Elo, Amex</div>
                  </div>
                </div>
                <span className={`${s.badgePill} ${s.badgeSuccess}`}>Ativo</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: 14,
                  background: 'rgba(15, 20, 53, 0.6)',
                  border: '1px solid rgba(226, 232, 240, 0.08)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Banknote size={20} color="#FFB547" />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>Dinheiro em Espécie</div>
                    <div style={{ fontSize: 11, color: 'var(--vision-muted, #A0AEC0)' }}>Recebimento presencial no balcão</div>
                  </div>
                </div>
                <span className={`${s.badgePill} ${s.badgeSuccess}`}>Ativo</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Invoices & Transactions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Invoices List */}
          <div className={s.cardGlass}>
            <div className={s.cardHeaderRow}>
              <h3 className={s.cardHeaderTitle}>Faturas & Recibos</h3>
              <button
                type="button"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--vision-brand-primary, #0075FF)',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Ver Todas
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
              {invoices.map(inv => (
                <div
                  key={inv.code}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: 'rgba(15, 20, 53, 0.5)',
                    border: '1px solid rgba(226, 232, 240, 0.06)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <FileText size={18} color="var(--vision-muted, #A0AEC0)" />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>{inv.code}</div>
                      <div style={{ fontSize: 11, color: 'var(--vision-muted, #A0AEC0)' }}>{inv.date}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>
                      {formatSaasMoney(inv.amountCents, tenant.currency, locale)}
                    </span>
                    <button
                      type="button"
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#FFFFFF',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                      title="Download do Recibo"
                    >
                      <Download size={14} />
                      <span>PDF</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Transactions List */}
          <div className={s.cardGlass}>
            <div className={s.cardHeaderRow}>
              <h3 className={s.cardHeaderTitle}>Histórico de Transações</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 12 }}>
              {transactions.map((tr, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: tr.isInflow ? 'rgba(1, 181, 116, 0.15)' : 'rgba(227, 26, 26, 0.15)',
                        color: tr.isInflow ? '#01B574' : '#E31A1A',
                      }}
                    >
                      {tr.isInflow ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>{tr.title}</div>
                      <div style={{ fontSize: 11, color: 'var(--vision-muted, #A0AEC0)' }}>{tr.time}</div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: tr.isInflow ? '#01B574' : '#E31A1A',
                    }}
                  >
                    {tr.isInflow ? '+' : '-'} {formatSaasMoney(tr.amountCents, tenant.currency, locale)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
