'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  FolderKanban,
  Sparkles,
  ArrowRight,
  Lock,
  Clock,
  Layers,
  ChevronRight,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import { SaasTenantSummary } from '@/lib/saas/types';
import { LogoutButton } from './logout';
import s from './choice-hub.module.css';

interface ClientChoiceHubProps {
  clientName: string;
  activeProjectsCount: number;
  upcomingDeliveryDate?: string | null;
  saasTenants: SaasTenantSummary[];
}

export function ClientChoiceHub({
  clientName,
  activeProjectsCount,
  upcomingDeliveryDate,
  saasTenants,
}: ClientChoiceHubProps) {
  const firstName = clientName.split(' ')[0] || 'Cliente';
  const activeTenants = saasTenants.filter(t => t.status === 'active');
  const hasActiveSaaS = activeTenants.length > 0;
  const primaryTenant = activeTenants[0] || saasTenants[0];

  // Se o cliente tem mais de 1 empresa ativa, permite selecionar
  const [selectedTenantId, setSelectedTenantId] = useState<string>(
    primaryTenant ? primaryTenant.id : ''
  );

  const selectedTenant = saasTenants.find(t => t.id === selectedTenantId) || primaryTenant;

  return (
    <section className={s.hubScene} aria-label="Central de acesso do cliente">
      <header className={s.hubHeader}>
        <div className={s.eyebrow}>
          <span className={s.eyebrowDot} />
          <span>Central OpenPage</span>
        </div>
        <h1 className={s.hubTitle}>Olá, {firstName}.</h1>
        <p className={s.hubSubtitle}>
          Escolha o destino que deseja gerenciar hoje. Seu espaço exclusivo para acompanhar
          entregas e operar seu negócio com máxima fluidez.
        </p>
      </header>

      <div className={s.cardsGrid}>
        {/* CARD 1: DASHBOARD DO PROJETO */}
        <Link
          href="/cliente/dashboard"
          className={`${s.choiceCard} ${s.choiceCardActive}`}
          aria-label="Acessar Dashboard do projeto"
        >
          <div>
            <div className={s.cardTop}>
              <div className={s.iconBadge}>
                <FolderKanban size={28} />
              </div>
              <span className={`${s.statusPill} ${s.statusPillLive}`}>
                <CheckCircle2 size={13} />
                <span>Portal Ativo</span>
              </span>
            </div>

            <div className={s.cardBody}>
              <div className={s.cardCategory}>Landing page & Site sob medida</div>
              <h2 className={s.cardTitle}>Dashboard do projeto</h2>
              <p className={s.cardDescription}>
                Acompanhe o cronograma, aprovações de design, etapas de entrega, solicitações de
                ajuste, documentos, suporte direto e faturamento do seu projeto.
              </p>
            </div>
          </div>

          <div className={s.cardFooter}>
            <div className={s.footerInfo}>
              {activeProjectsCount > 0 ? (
                <span>
                  {activeProjectsCount} {activeProjectsCount === 1 ? 'projeto ativo' : 'projetos ativos'}
                  {upcomingDeliveryDate ? ` • Entrega: ${upcomingDeliveryDate}` : ''}
                </span>
              ) : (
                <span>Projetos e atualizações</span>
              )}
            </div>
            <span className={s.actionButton}>
              <span>Acessar portal</span>
              <ArrowRight size={16} />
            </span>
          </div>
        </Link>

        {/* CARD 2: MEU NEGÓCIO — SAAS */}
        {hasActiveSaaS && selectedTenant ? (
          <Link
            href={`/cliente/saas?tenant=${selectedTenant.id}`}
            className={`${s.choiceCard} ${s.choiceCardActive}`}
            aria-label={`Acessar painel do negócio: ${selectedTenant.tradeName}`}
          >
            <div>
              <div className={s.cardTop}>
                <div className={s.iconBadge}>
                  <Sparkles size={28} />
                </div>
                <span className={`${s.statusPill} ${s.statusPillLive}`}>
                  <CheckCircle2 size={13} />
                  <span>SaaS Operacional</span>
                </span>
              </div>

              <div className={s.cardBody}>
                <div className={s.cardCategory}>{selectedTenant.businessType.toUpperCase()}</div>
                <h2 className={s.cardTitle}>{selectedTenant.tradeName}</h2>
                <p className={s.cardDescription}>
                  {selectedTenant.tagline ||
                    'Painel de gestão operacional com agenda, pedidos, equipe e catálogo sob medida.'}
                </p>
              </div>
            </div>

            <div className={s.cardFooter}>
              <div className={s.footerInfo}>
                {activeTenants.length > 1 ? (
                  <span>{activeTenants.length} empresas disponíveis</span>
                ) : (
                  <span>Painel pronto para uso</span>
                )}
              </div>
              <span className={s.actionButton}>
                <span>Acessar negócio</span>
                <ArrowRight size={16} />
              </span>
            </div>
          </Link>
        ) : (
          <div
            className={`${s.choiceCard} ${s.choiceCardDisabled}`}
            aria-disabled="true"
            aria-label="Meu negócio — SaaS em produção"
          >
            <div>
              <div className={s.cardTop}>
                <div className={`${s.iconBadge} ${s.iconBadgeDisabled}`}>
                  <Lock size={26} />
                </div>
                <span className={`${s.statusPill} ${s.statusPillBuilding}`}>
                  <Clock size={13} />
                  <span>Em Produção</span>
                </span>
              </div>

              <div className={s.cardBody}>
                <div className={s.cardCategory}>SaaS & Painel Operacional</div>
                <h2 className={s.cardTitle}>Meu negócio — SaaS</h2>
                <p className={s.cardDescription}>
                  Painel de gestão personalizado do seu negócio para controle de agendamentos,
                  pedidos, equipe e catálogo.
                </p>

                {/* AVISO EXATO OBRIGATÓRIO */}
                <div className={s.noticeProducing}>
                  <Clock size={20} color="#FBBF24" />
                  <div>
                    <div className={s.noticeProducingTitle}>Seu site está sendo produzido</div>
                    <div className={s.noticeProducingText}>
                      Estamos configurando seu painel de gestão com todas as ferramentas sob medida.
                      Assim que for validado e ativado, o acesso será liberado aqui.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className={s.cardFooter}>
              <div className={s.footerInfo}>
                <span>Disponível após validação técnica</span>
              </div>
              <span className={`${s.actionButton} ${s.actionButtonDisabled}`}>
                <Lock size={15} />
                <span>Indisponível no momento</span>
              </span>
            </div>
          </div>
        )}
      </div>

      <footer className={s.returnBar}>
        <span>Sessão ativa como <strong>{firstName}</strong></span>
        <span>•</span>
        <LogoutButton />
      </footer>
    </section>
  );
}
