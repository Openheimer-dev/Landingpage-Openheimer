import React from 'react';
import Link from 'next/link';
import { requireUser } from '@/lib/auth/server';
import { listAdminTenants } from '@/lib/saas/service';
import { Frame, s } from '@/components/project-portal/ui';
import {
  Sparkles,
  Plus,
  ExternalLink,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2,
  Calendar,
  Layers,
  ShoppingBag,
} from 'lucide-react';

export const metadata = {
  title: 'Criar SaaS & Gestão Multi-Tenant — OpenPage Admin',
};

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export default async function AdminSaasPage() {
  await requireUser(true);
  const tenants = await listAdminTenants();

  const totalCount = tenants.length;
  const activeCount = tenants.filter(t => t.status === 'active').length;
  const buildingCount = tenants.filter(t => t.status === 'building' || t.status === 'draft').length;

  return (
    <Frame title="Criar SaaS & Gestão Multi-Tenant" admin>
      <div style={{ display: 'grid', gap: 24 }}>
        {/* Banner de Apresentação e Botão de Ação */}
        <article
          className={s.card}
          style={{
            background: 'linear-gradient(135deg, rgba(20, 38, 61, 0.95) 0%, rgba(11, 21, 34, 0.98) 100%)',
            color: '#FFFFFF',
            border: '1px solid rgba(232, 216, 190, 0.25)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ maxWidth: 680 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 9999, background: 'rgba(232, 216, 190, 0.12)', border: '1px solid rgba(232, 216, 190, 0.25)', color: '#E8D8BE', fontSize: 12, fontWeight: 700, marginBottom: 12 }}>
                <Sparkles size={14} />
                <span>OpenPage SaaS Factory • Multi-Nicho</span>
              </div>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: '#FFFFFF', margin: '0 0 8px' }}>
                Painéis de Gestão Multi-Tenant Sob Medida
              </h2>
              <p style={{ fontSize: 14, color: '#94A3B8', margin: 0, lineHeight: 1.5 }}>
                Crie e configure sistemas operacionais completos para os clientes do seu portfólio nos 6 nichos
                (Barbearia, Cafeteria, Restaurante, Dentista, Clínica, Loja de Roupas). O cliente acessa com o mesmo login na Central OpenPage assim que você ativar.
              </p>
            </div>

            <Link
              href="/admin/saas/novo"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 22px',
                borderRadius: 12,
                background: '#E8D8BE',
                color: '#0F172A',
                fontWeight: 700,
                fontSize: 14,
                textDecoration: 'none',
                boxShadow: '0 4px 14px rgba(232, 216, 190, 0.3)',
                transition: 'all 0.2s ease',
              }}
            >
              <Plus size={18} />
              <span>Criar Novo SaaS</span>
            </Link>
          </div>
        </article>

        {/* Métricas Rápidas */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          <article className={s.card} style={{ margin: 0, padding: '18px 20px' }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#657078', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Total de Empresas SaaS
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#14263D', marginTop: 4 }}>
              {totalCount}
            </div>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>
              Painéis cadastrados no ecossistema
            </div>
          </article>

          <article className={s.card} style={{ margin: 0, padding: '18px 20px' }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#10B981', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              SaaS Ativos
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#10B981', marginTop: 4 }}>
              {activeCount}
            </div>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>
              Acesso 100% liberado para clientes
            </div>
          </article>

          <article className={s.card} style={{ margin: 0, padding: '18px 20px' }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#F59E0B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Em Produção
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#F59E0B', marginTop: 4 }}>
              {buildingCount}
            </div>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>
              Exibindo aviso &ldquo;Seu site está sendo produzido&rdquo;
            </div>
          </article>
        </div>

        {/* Listagem de Tenants */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Building2 size={20} style={{ color: '#14263D' }} />
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
              Empresas & Painéis Operacionais ({tenants.length})
            </h2>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 16 }}>
          {tenants.length === 0 ? (
            <article className={s.card}>
              <div style={{ textAlign: 'center', padding: '36px 16px' }}>
                <Sparkles size={36} color="#E8D8BE" style={{ margin: '0 auto 12px' }} />
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#14263D', margin: '0 0 6px' }}>
                  Nenhum SaaS configurado ainda
                </h3>
                <p style={{ fontSize: 13, color: '#657078', margin: '0 0 16px' }}>
                  Clique no botão acima para criar o primeiro SaaS e associar a um cliente do estúdio.
                </p>
                <Link
                  href="/admin/saas/novo"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 16px',
                    borderRadius: 8,
                    background: '#14263D',
                    color: '#FFFFFF',
                    fontWeight: 600,
                    fontSize: 13,
                    textDecoration: 'none',
                  }}
                >
                  <Plus size={15} />
                  Criar SaaS agora
                </Link>
              </div>
            </article>
          ) : (
            tenants.map(tenant => {
              const isActive = tenant.status === 'active';
              const isBuilding = tenant.status === 'building' || tenant.status === 'draft';

              return (
                <article
                  key={tenant.id}
                  className={s.card}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 16,
                    borderLeft: `4px solid ${isActive ? '#10B981' : isBuilding ? '#F59E0B' : '#EF4444'}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                        <h3 style={{ fontSize: 18, fontWeight: 700, color: '#14263D', margin: 0 }}>
                          {tenant.tradeName}
                        </h3>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            padding: '2px 8px',
                            borderRadius: 6,
                            background: '#F1F5F9',
                            color: '#475569',
                            border: '1px solid #E2E8F0',
                          }}
                        >
                          {tenant.businessType.replace('_', ' ')}
                        </span>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: 9999,
                            background: isActive
                              ? 'rgba(16, 185, 129, 0.12)'
                              : isBuilding
                              ? 'rgba(245, 158, 11, 0.12)'
                              : 'rgba(239, 68, 68, 0.12)',
                            color: isActive ? '#059669' : isBuilding ? '#D97706' : '#DC2626',
                          }}
                        >
                          {isActive ? <CheckCircle2 size={12} /> : isBuilding ? <Clock size={12} /> : <AlertCircle size={12} />}
                          <span>{isActive ? 'Ativo' : isBuilding ? 'Em Produção' : 'Pausado'}</span>
                        </span>
                      </div>
                      <p style={{ fontSize: 13, color: '#657078', margin: 0 }}>
                        {tenant.tagline || 'Painel multi-tenant operacional.'}
                      </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Link
                        href={`/admin/saas/${tenant.id}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '8px 14px',
                          borderRadius: 8,
                          background: '#14263D',
                          color: '#FFFFFF',
                          fontSize: 13,
                          fontWeight: 600,
                          textDecoration: 'none',
                        }}
                      >
                        Gerenciar / Ativar
                      </Link>

                      <Link
                        href={`/cliente/saas?tenant=${tenant.id}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '8px 12px',
                          borderRadius: 8,
                          background: '#F1F5F9',
                          border: '1px solid #CBD5E1',
                          color: '#334155',
                          fontSize: 13,
                          fontWeight: 600,
                          textDecoration: 'none',
                        }}
                      >
                        <ExternalLink size={14} />
                        <span>Ver SaaS</span>
                      </Link>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                      gap: 12,
                      paddingTop: 12,
                      borderTop: '1px solid rgba(20, 38, 61, 0.08)',
                      fontSize: 13,
                      color: '#475569',
                    }}
                  >
                    <div>
                      <span style={{ color: '#94A3B8', fontSize: 11, display: 'block' }}>Cliente Vinculado</span>
                      <strong style={{ color: '#1E293B' }}>{tenant.clientName}</strong> ({tenant.clientEmail})
                    </div>

                    <div>
                      <span style={{ color: '#94A3B8', fontSize: 11, display: 'block' }}>Projeto Associado</span>
                      <strong style={{ color: '#1E293B' }}>{tenant.projectName || 'Geral / Sem projeto'}</strong>
                    </div>

                    <div>
                      <span style={{ color: '#94A3B8', fontSize: 11, display: 'block' }}>Criado em</span>
                      <strong style={{ color: '#1E293B' }}>{formatDate(tenant.createdAt)}</strong>
                    </div>

                    <div>
                      <span style={{ color: '#94A3B8', fontSize: 11, display: 'block' }}>Identificador (Slug)</span>
                      <code style={{ fontSize: 12, color: '#64748B' }}>{tenant.slug}</code>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </Frame>
  );
}
