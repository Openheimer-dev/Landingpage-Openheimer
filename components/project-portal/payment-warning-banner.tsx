'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Clock, ArrowRight, MessageSquare, X } from 'lucide-react';

export interface PendingPaymentInfo {
  id: string;
  description: string;
  amountCents: number;
  dueDate: string | null;
  status: string;
}

interface PaymentWarningBannerProps {
  payments: PendingPaymentInfo[];
  timezone?: string;
  storageKey?: string;
}

export function getTodayDateParts(timezone = 'America/Sao_Paulo'): { year: number; month: number; day: number } {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = formatter.format(new Date()); // Formato YYYY-MM-DD
    const [year, month, day] = parts.split('-').map(Number);
    return { year, month, day };
  } catch {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  }
}

export function calculateDueStatus(dueDateStr: string | null, timezone = 'America/Sao_Paulo'): {
  status: 'overdue' | 'due_today' | 'upcoming' | 'no_date';
  days: number;
  label: string;
} {
  if (!dueDateStr) {
    return { status: 'no_date', days: 0, label: 'sem data de vencimento informada' };
  }

  try {
    const [dueYear, dueMonth, dueDay] = dueDateStr.split('-').map(Number);
    if (!dueYear || !dueMonth || !dueDay) {
      return { status: 'no_date', days: 0, label: 'data não reconhecida' };
    }

    const todayParts = getTodayDateParts(timezone);

    const todayUtc = Date.UTC(todayParts.year, todayParts.month - 1, todayParts.day);
    const dueUtc = Date.UTC(dueYear, dueMonth - 1, dueDay);

    const diffMs = todayUtc - dueUtc;
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
      return {
        status: 'overdue',
        days: diffDays,
        label: `há ${diffDays} ${diffDays === 1 ? 'dia' : 'dias'}`,
      };
    } else if (diffDays === 0) {
      return {
        status: 'due_today',
        days: 0,
        label: 'com vencimento hoje',
      };
    } else {
      const remaining = Math.abs(diffDays);
      return {
        status: 'upcoming',
        days: remaining,
        label: `a vencer em ${remaining} ${remaining === 1 ? 'dia' : 'dias'}`,
      };
    }
  } catch {
    return { status: 'no_date', days: 0, label: '' };
  }
}

export function PaymentWarningBanner({
  payments,
  timezone = 'America/Sao_Paulo',
  storageKey = 'openpage_payment_warning_dismissed',
}: PaymentWarningBannerProps) {
  const [isDismissed, setIsDismissed] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      const dismissedUntil = sessionStorage.getItem(storageKey);
      return Boolean(dismissedUntil && Number(dismissedUntil) > Date.now());
    } catch {
      return false;
    }
  });

  // Filtra pendências reais (não confirmadas)
  const pendingList = payments.filter(
    p => p.status === 'pending' || p.status === 'awaiting_review'
  );

  if (pendingList.length === 0 || isDismissed) {
    return null;
  }

  // Prioriza o pagamento mais crítico (mais dias em atraso ou vencimento mais próximo)
  const sorted = [...pendingList].sort((a, b) => {
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return a.dueDate.localeCompare(b.dueDate);
  });

  const priorityPayment = sorted[0];
  const { status, days, label } = calculateDueStatus(priorityPayment.dueDate, timezone);

  const handleDismiss = () => {
    setIsDismissed(true);
    try {
      // Oculta nesta sessão de navegação por 4 horas
      sessionStorage.setItem(storageKey, (Date.now() + 4 * 60 * 60 * 1000).toString());
    } catch {
      // Ignora erro
    }
  };

  const isOverdue = status === 'overdue';
  const isSuspensionRisk = isOverdue && days >= 15;

  return (
    <aside
      role="alert"
      aria-label="Aviso de pagamento pendente"
      style={{
        margin: '0 0 24px 0',
        padding: '16px 20px',
        borderRadius: 16,
        background: isOverdue ? '#FFFBEB' : '#F8FAFC',
        border: `1px solid ${isOverdue ? '#FDE68A' : '#E2E8F0'}`,
        color: '#0F172A',
        boxShadow: '0 2px 10px rgba(20, 38, 61, 0.04)',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 14,
        position: 'relative',
        transition: 'all 0.2s ease',
      }}
    >
      <div
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          background: isOverdue ? '#FEE2E2' : '#EFF6FF',
          color: isOverdue ? '#DC2626' : '#2563EB',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {isOverdue ? <AlertTriangle size={20} /> : <Clock size={20} />}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
          <strong style={{ fontSize: 14, color: isOverdue ? '#92400E' : '#1E3A8A' }}>
            {isOverdue ? 'Pagamento Pendente' : 'Cobrança Programada'}
          </strong>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: 6,
              background: isOverdue ? '#FEF3C7' : '#DBEAFE',
              color: isOverdue ? '#B45309' : '#1E40AF',
            }}
          >
            {label}
          </span>
        </div>

        <p style={{ fontSize: 13, color: '#334155', lineHeight: 1.5, margin: '0 0 10px 0' }}>
          Identificamos uma cobrança em aberto ({priorityPayment.description}){' '}
          {isOverdue ? `há ${days} ${days === 1 ? 'dia' : 'dias'}` : label}. Regularize pelo seu painel ou
          entre em contato com o suporte caso já tenha efetuado o pagamento.{' '}
          {isSuspensionRisk && (
            <span style={{ fontWeight: 600, color: '#B45309' }}>
              Caso a pendência continue, o acesso ao serviço poderá ser temporariamente suspenso nos
              termos do contrato.
            </span>
          )}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Link
            href="/cliente/dashboard"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              borderRadius: 8,
              background: '#14263D',
              color: '#FFFFFF',
              fontSize: 12,
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            <span>Ver pagamento</span>
            <ArrowRight size={13} />
          </Link>

          <Link
            href="/cliente/suporte"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              borderRadius: 8,
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              color: '#334155',
              fontSize: 12,
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <MessageSquare size={13} />
            <span>Falar com suporte</span>
          </Link>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dispensar aviso de pagamento"
        style={{
          background: 'transparent',
          border: 'none',
          color: '#64748B',
          cursor: 'pointer',
          padding: 4,
          borderRadius: 6,
          display: 'flex',
          flexShrink: 0,
        }}
      >
        <X size={18} />
      </button>
    </aside>
  );
}
