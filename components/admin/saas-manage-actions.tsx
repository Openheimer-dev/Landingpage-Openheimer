'use client';

import React, { useTransition } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  PauseCircle,
  Clock,
  ExternalLink,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { TenantStatus } from '@/lib/saas/types';
import { activateSaaSAction, updateTenantStatusAction } from '@/lib/saas/service';

interface SaasManageActionsProps {
  tenantId: string;
  currentStatus: TenantStatus;
  tradeName: string;
}

export function SaasManageActions({
  tenantId,
  currentStatus,
  tradeName,
}: SaasManageActionsProps) {
  const [isPending, startTransition] = useTransition();

  const isActive = currentStatus === 'active';
  const isBuilding = currentStatus === 'building' || currentStatus === 'draft';
  const isPaused = currentStatus === 'paused';

  function handleActivate() {
    startTransition(async () => {
      try {
        const res = await activateSaaSAction(tenantId);
        if (!res.success) {
          alert(res.error || 'Erro ao ativar SaaS.');
        }
      } catch (err) {
        alert('Falha na comunicação com o servidor.');
      }
    });
  }

  function handleStatusChange(status: TenantStatus) {
    startTransition(async () => {
      try {
        const res = await updateTenantStatusAction(tenantId, status);
        if (!res.success) {
          alert(res.error || 'Erro ao atualizar status.');
        }
      } catch (err) {
        alert('Falha na comunicação com o servidor.');
      }
    });
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      {/* Botão de Destaque: Ativar SaaS */}
      {!isActive ? (
        <button
          onClick={handleActivate}
          disabled={isPending}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '12px 22px',
            borderRadius: 12,
            background: '#10B981',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: 14,
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
            transition: 'all 0.2s ease',
          }}
        >
          <CheckCircle2 size={18} />
          <span>{isPending ? 'Ativando...' : 'Ativar SaaS'}</span>
        </button>
      ) : (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 16px',
            borderRadius: 10,
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: '#059669',
            fontWeight: 700,
            fontSize: 13,
          }}
        >
          <CheckCircle2 size={16} />
          <span>SaaS Ativo para o Cliente</span>
        </div>
      )}

      {/* Pausar ou Colocar em Produção */}
      {isActive && (
        <button
          onClick={() => handleStatusChange('paused')}
          disabled={isPending}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 16px',
            borderRadius: 10,
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            color: '#DC2626',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <PauseCircle size={16} />
          <span>Pausar Operação</span>
        </button>
      )}

      {!isBuilding && (
        <button
          onClick={() => handleStatusChange('building')}
          disabled={isPending}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 16px',
            borderRadius: 10,
            background: '#F1F5F9',
            border: '1px solid #CBD5E1',
            color: '#475569',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <Clock size={16} />
          <span>Voltar para Produção</span>
        </button>
      )}

      {/* Link de Pré-visualização */}
      <Link
        href={`/cliente/saas?tenant=${tenantId}`}
        target="_blank"
        rel="noreferrer"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '10px 16px',
          borderRadius: 10,
          background: '#14263D',
          color: '#FFFFFF',
          fontSize: 13,
          fontWeight: 600,
          textDecoration: 'none',
        }}
      >
        <ExternalLink size={16} />
        <span>Abrir SaaS</span>
      </Link>
    </div>
  );
}
