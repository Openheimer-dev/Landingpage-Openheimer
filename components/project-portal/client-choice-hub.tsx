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
  Globe,
  ExternalLink,
} from 'lucide-react';
import { SaasTenantSummary } from '@/lib/saas/types';
import { LogoutButton } from './logout';
import { PaymentWarningBanner, PendingPaymentInfo } from './payment-warning-banner';
import s from './choice-hub.module.css';

interface ClientWebsiteInfo {
  url: string | null;
  status: string; // 'building' | 'testing' | 'published' | 'suspended'
  projectName?: string;
}

interface ClientChoiceHubProps {
  clientName: string;
  activeProjectsCount: number;
  upcomingDeliveryDate?: string | null;
  saasTenants: SaasTenantSummary[];
  clientWebsite?: ClientWebsiteInfo | null;
  pendingPayments?: PendingPaymentInfo[];
}

export function ClientChoiceHub({
  clientName,
  activeProjectsCount,
  upcomingDeliveryDate,
  saasTenants,
  clientWebsite,
  pendingPayments = [],
}: ClientChoiceHubProps) {
  const firstName = clientName.split(' ')[0] || 'Cliente';
  const activeTenants = saasTenants.filter(t => t.status === 'active');
  const hasActiveSaaS = activeTenants.length > 0;
  const primaryTenant = activeTenants[0] || saasTenants[0];

  const [selectedTenantId, setSelectedTenantId] = useState<string>(
    primaryTenant ? primaryTenant.id : ''
  );

  const selectedTenant = saasTenants.find(t => t.id === selectedTenantId) || primaryTenant;

  const isWebsitePublished =
    clientWebsite?.status === 'published' &&
    Boolean(clientWebsite.url && clientWebsite.url.startsWith('https://'));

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

      {/* BANNER DE COBRANÇA PENDENTE (CORTÊS, NÃO AMEAÇADOR, DISMISSÍVEL) */}
      {pendingPayments && pendingPayments.length > 0 && (
        <div style={{ width: '100%', maxWidth: 1200, marginBottom: 16 }}>
          <PaymentWarningBanner payments={pendingPayments} />
        </div>
      )}

      {/* GRADE COM TRÊS DESTINOS OFICIAIS */}
      <div className={s.cardsGrid}>
        {/* ==================================================================== */}
        {/* CARD 1: ACOMPANHAR MEU PROJETO */}
        {/* ==================================================================== */}
        <Link
          href="/cliente/dashboard"
          className={`${s.choiceCard} ${s.choiceCardActive}`}
          aria-label="Acessar Dashboard do projeto"
        >
          <div>
            <div className={s.cardTop}>
              <div className={s.iconBadge}>
                <FolderKanban size={26} />
              </div>
              <span className={`${s.statusPill} ${s.statusPillLive}`}>
                <CheckCircle2 size={13} />
                <span>Portal Ativo</span>
              </span>
            </div>

            <div className={s.cardBody}>
              <div className={s.cardCategory}>Landing page & Site sob medida</div>
              <h2 className={s.cardTitle}>Acompanhar meu projeto</h2>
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
              <ArrowRight size={15} />
            </span>
          </div>
        </Link>

        {/* ==================================================================== */}
        {/* CARD 2: MEU NEGÓCIO — SAAS */}
        {/* ==================================================================== */}
        {hasActiveSaaS && selectedTenant ? (
          <Link
            href={`/cliente/saas?tenant=${selectedTenant.id}`}
            className={`${s.choiceCard} ${s.choiceCardActive}`}
            aria-label={`Acessar painel do negócio: ${selectedTenant.tradeName}`}
          >
            <div>
              <div className={s.cardTop}>
                <div className={s.iconBadge}>
                  <Sparkles size={26} />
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
                <ArrowRight size={15} />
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
                  <Lock size={24} />
                </div>
                <span className={`${s.statusPill} ${s.statusPillBuilding}`}>
                  <Clock size={12} />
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

                {/* AVISO EXATO OBRIGATÓRIO PARA O SAAS */}
                <div className={s.noticeProducing}>
                  <Clock size={18} color="#FBBF24" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div className={s.noticeProducingTitle}>Seu sistema está sendo produzido</div>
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
                <Lock size={14} />
                <span>Indisponível no momento</span>
              </span>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* CARD 3: VISITAR MEU SITE (WEBSITE DO CLIENTE FINAL) */}
        {/* ==================================================================== */}
        {isWebsitePublished && clientWebsite?.url ? (
          <a
            href={clientWebsite.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${s.choiceCard} ${s.choiceCardActive}`}
            aria-label={`Visitar o site do meu negócio: ${clientWebsite.projectName || 'Website Oficial'}`}
          >
            <div>
              <div className={s.cardTop}>
                <div className={s.iconBadge}>
                  <Globe size={26} />
                </div>
                <span className={`${s.statusPill} ${s.statusPillLive}`}>
                  <CheckCircle2 size={13} />
                  <span>Site Publicado</span>
                </span>
              </div>

              <div className={s.cardBody}>
                <div className={s.cardCategory}>Presença Digital Oficial</div>
                <h2 className={s.cardTitle}>Visitar meu site</h2>
                <p className={s.cardDescription}>
                  Abra o website oficial do seu negócio publicado em produção com alta performance,
                  otimizações de SEO e identidade visual premium.
                </p>
              </div>
            </div>

            <div className={s.cardFooter}>
              <div className={s.footerInfo}>
                <span style={{ wordBreak: 'break-all' }}>
                  {clientWebsite.url.replace(/^https?:\/\//, '')}
                </span>
              </div>
              <span className={s.actionButton}>
                <span>Acessar website</span>
                <ExternalLink size={15} />
              </span>
            </div>
          </a>
        ) : (
          <div
            className={`${s.choiceCard} ${s.choiceCardDisabled}`}
            aria-disabled="true"
            aria-label="Visitar meu site — Em produção"
          >
            <div>
              <div className={s.cardTop}>
                <div className={`${s.iconBadge} ${s.iconBadgeDisabled}`}>
                  <Lock size={24} />
                </div>
                <span className={`${s.statusPill} ${s.statusPillBuilding}`}>
                  <Clock size={12} />
                  <span>Em Produção</span>
                </span>
              </div>

              <div className={s.cardBody}>
                <div className={s.cardCategory}>Website do Cliente</div>
                <h2 className={s.cardTitle}>Visitar meu site</h2>
                <p className={s.cardDescription}>
                  Seu novo website com design exclusivo, conversão inteligente e infraestrutura
                  moderna na nuvem.
                </p>

                {/* AVISO EXATO OBRIGATÓRIO PARA O WEBSITE */}
                <div className={s.noticeProducing}>
                  <Clock size={18} color="#FBBF24" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div className={s.noticeProducingTitle}>Seu site está sendo produzido</div>
                    <div className={s.noticeProducingText}>
                      Estamos desenvolvendo e refinando sua página para publicação. Assim que os testes
                      finais forem concluídos, o link direto ficará disponível neste card.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className={s.cardFooter}>
              <div className={s.footerInfo}>
                <span>Liberado após a publicação oficial</span>
              </div>
              <span className={`${s.actionButton} ${s.actionButtonDisabled}`}>
                <Lock size={14} />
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
