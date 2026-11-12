import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireUser } from '@/lib/auth/server';
import { db } from '@/lib/db';
import {
  saasTenants,
  saasModules,
  saasServices,
  saasProfessionals,
  saasProducts,
  saasOperatingHours,
  saasAudit,
  clients,
  projects,
} from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { Frame, s } from '@/components/project-portal/ui';
import { SaasManageActions } from '@/components/admin/saas-manage-actions';
import { SaasIdentityEditor } from '@/components/admin/saas-identity-editor';
import {
  ArrowLeft,
  Building2,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Calendar,
  Users,
  ShoppingBag,
  History,
} from 'lucide-react';
import { BrandPalette, BusinessNiche, TenantStatus } from '@/lib/saas/types';
import { NICHES } from '@/lib/saas/niche-config';

export const metadata = {
  title: 'Gerenciar SaaS — Painel Administrativo',
};

function formatDate(iso?: string | null) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default async function AdminSaasDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser(true);
  const { id } = await params;
  const database = db();

  const [tenant] = await database
    .select({
      id: saasTenants.id,
      clientId: saasTenants.client_id,
      clientName: clients.name,
      clientEmail: clients.email,
      projectId: saasTenants.project_id,
      projectName: projects.name,
      slug: saasTenants.slug,
      businessType: saasTenants.business_type,
      tradeName: saasTenants.trade_name,
      tagline: saasTenants.tagline,
      logoUrl: saasTenants.logo_url,
      brandTheme: saasTenants.brand_theme,
      countryCode: saasTenants.country_code,
      locale: saasTenants.locale,
      timezone: saasTenants.timezone,
      currency: saasTenants.currency,
      status: saasTenants.status,
      createdAt: saasTenants.created_at,
      updatedAt: saasTenants.updated_at,
      activatedAt: saasTenants.activated_at,
    })
    .from(saasTenants)
    .innerJoin(clients, eq(saasTenants.client_id, clients.id))
    .leftJoin(projects, eq(saasTenants.project_id, projects.id))
    .where(eq(saasTenants.id, id))
    .limit(1);

  if (!tenant) notFound();

  const [modules, hours, auditLogs, servicesList, profList, productsList] = await Promise.all([
    database.select().from(saasModules).where(eq(saasModules.tenant_id, id)),
    database.select().from(saasOperatingHours).where(eq(saasOperatingHours.tenant_id, id)).orderBy(saasOperatingHours.day_of_week),
    database.select().from(saasAudit).where(eq(saasAudit.tenant_id, id)).orderBy(desc(saasAudit.created_at)).limit(10),
    database.select().from(saasServices).where(eq(saasServices.tenant_id, id)),
    database.select().from(saasProfessionals).where(eq(saasProfessionals.tenant_id, id)),
    database.select().from(saasProducts).where(eq(saasProducts.tenant_id, id)),
  ]);

  const brandPalette: BrandPalette =
    typeof tenant.brandTheme === 'string'
      ? JSON.parse(tenant.brandTheme)
      : tenant.brandTheme;

  const nicheDef = NICHES[tenant.businessType as BusinessNiche];
  const dayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

  return (
    <Frame title={`Gerenciar SaaS: ${tenant.tradeName}`} admin>
      <div style={{ display: 'grid', gap: 24 }}>
        {/* Link de Retorno */}
        <div>
          <Link
            href="/admin/saas"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: '#657078',
              fontSize: 13,
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <ArrowLeft size={14} />
            <span>Voltar para Lista de SaaS</span>
          </Link>
        </div>

        {/* Header Principal do Tenant com Ações de Ativação */}
        <article className={s.card}>
          <SaasIdentityEditor tenantId={tenant.id} countryCode={tenant.countryCode} locale={tenant.locale} currency={tenant.currency} timezone={tenant.timezone} palette={brandPalette} />
        </article>

        <article className={s.card}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <h2 style={{ fontSize: 24, fontWeight: 700, color: '#14263D', margin: 0 }}>
                  {tenant.tradeName}
                </h2>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    padding: '3px 10px',
                    borderRadius: 6,
                    background: '#F1F5F9',
                    color: '#334155',
                  }}
                >
                  {nicheDef?.title || tenant.businessType}
                </span>
              </div>
              <p style={{ fontSize: 14, color: '#657078', margin: 0 }}>
                {tenant.tagline || 'Painel de gestão multi-tenant sob medida.'}
              </p>
            </div>

            <SaasManageActions
              tenantId={tenant.id}
              currentStatus={tenant.status as TenantStatus}
              tradeName={tenant.tradeName}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 16,
              marginTop: 20,
              paddingTop: 16,
              borderTop: '1px solid rgba(20, 38, 61, 0.08)',
              fontSize: 13,
            }}
          >
            <div>
              <span style={{ color: '#94A3B8', fontSize: 11, display: 'block' }}>Cliente</span>
              <strong style={{ color: '#14263D' }}>{tenant.clientName}</strong> ({tenant.clientEmail})
            </div>
            <div>
              <span style={{ color: '#94A3B8', fontSize: 11, display: 'block' }}>Projeto Associado</span>
              <strong style={{ color: '#14263D' }}>{tenant.projectName || 'Sem projeto vinculado'}</strong>
            </div>
            <div>
              <span style={{ color: '#94A3B8', fontSize: 11, display: 'block' }}>Status Atual</span>
              <strong style={{ color: tenant.status === 'active' ? '#10B981' : '#F59E0B' }}>
                {tenant.status === 'active' ? 'Ativo (Liberado)' : tenant.status === 'building' ? 'Em Produção (Bloqueado)' : 'Pausado'}
              </strong>
            </div>
            <div>
              <span style={{ color: '#94A3B8', fontSize: 11, display: 'block' }}>Data de Ativação</span>
              <strong style={{ color: '#14263D' }}>{formatDate(tenant.activatedAt)}</strong>
            </div>
          </div>
        </article>

        {/* Detalhes de Configuração e Identidade */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
          {/* Card: Identidade Visual da Marca */}
          <article className={s.card} style={{ margin: 0 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#14263D', marginBottom: 12 }}>
              Paleta Visual da Marca
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))', gap: 8, marginBottom: 16 }}>
              {(Object.keys(brandPalette) as (keyof BrandPalette)[]).map(key => (
                <div key={key} style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      height: 40,
                      borderRadius: 8,
                      background: brandPalette[key],
                      border: '1px solid rgba(0,0,0,0.1)',
                      marginBottom: 4,
                    }}
                  />
                  <span style={{ fontSize: 11, color: '#64748B', display: 'block' }}>{key}</span>
                  <code style={{ fontSize: 10, color: '#1E293B' }}>{brandPalette[key]}</code>
                </div>
              ))}
            </div>
            <div
              style={{
                padding: 12,
                borderRadius: 8,
                background: brandPalette.surface,
                color: brandPalette.text,
                fontSize: 12,
              }}
            >
              <div style={{ color: brandPalette.accent, fontWeight: 700 }}>
                {tenant.tradeName}
              </div>
              <div style={{ opacity: 0.8 }}>Visualização da identidade no painel</div>
            </div>
          </article>

          {/* Card: Módulos Habilitados */}
          <article className={s.card} style={{ margin: 0 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#14263D', marginBottom: 12 }}>
              Módulos Ativos no Sistema
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {modules.map(m => (
                <span
                  key={m.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 8,
                    background: m.enabled ? 'rgba(16, 185, 129, 0.1)' : '#F1F5F9',
                    border: `1px solid ${m.enabled ? 'rgba(16, 185, 129, 0.3)' : '#E2E8F0'}`,
                    color: m.enabled ? '#059669' : '#94A3B8',
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  <CheckCircle2 size={13} />
                  <span>{m.module_key}</span>
                </span>
              ))}
            </div>

            <div style={{ marginTop: 20 }}>
              <span style={{ color: '#94A3B8', fontSize: 11, display: 'block' }}>Fuso Horário & Moeda</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#14263D' }}>
                {tenant.timezone} • {tenant.currency}
              </span>
            </div>
          </article>
        </div>

        {/* Resumo Operacional: Serviços / Equipe OU Produtos */}
        {['barbershop', 'dentist', 'clinic'].includes(tenant.businessType) ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            <article className={s.card} style={{ margin: 0 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#14263D', marginBottom: 12 }}>
                Serviços Cadastrados ({servicesList.length})
              </h3>
              <div style={{ display: 'grid', gap: 8 }}>
                {servicesList.map(srv => (
                  <div
                    key={srv.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: 8,
                      background: '#F8FAFC',
                      fontSize: 13,
                    }}
                  >
                    <div>
                      <strong>{srv.name}</strong>
                      <span style={{ color: '#64748B', fontSize: 11, marginLeft: 8 }}>
                        ({srv.duration_minutes} min)
                      </span>
                    </div>
                    <strong style={{ color: '#10B981' }}>
                      R$ {(srv.price_cents / 100).toFixed(2)}
                    </strong>
                  </div>
                ))}
              </div>
            </article>

            <article className={s.card} style={{ margin: 0 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#14263D', marginBottom: 12 }}>
                Equipe de Atendimento ({profList.length})
              </h3>
              <div style={{ display: 'grid', gap: 8 }}>
                {profList.map(prof => (
                  <div
                    key={prof.id}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      background: '#F8FAFC',
                      fontSize: 13,
                    }}
                  >
                    <strong>{prof.name}</strong>
                    <div style={{ color: '#64748B', fontSize: 12 }}>{prof.role_title}</div>
                  </div>
                ))}
              </div>
            </article>
          </div>
        ) : (
          <article className={s.card}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#14263D', marginBottom: 12 }}>
              Catálogo de Produtos & Variações ({productsList.length})
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
              {productsList.map(prod => (
                <div
                  key={prod.id}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#D4A373', textTransform: 'uppercase' }}>
                    {prod.category}
                  </div>
                  <strong style={{ fontSize: 14, color: '#14263D', display: 'block', margin: '2px 0 4px' }}>
                    {prod.name}
                  </strong>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#10B981' }}>
                    R$ {(prod.price_cents / 100).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </article>
        )}

        {/* Histórico de Auditoria */}
        <article className={s.card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <History size={18} color="#14263D" />
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#14263D', margin: 0 }}>
              Trilha de Auditoria & Segurança
            </h3>
          </div>
          <div style={{ display: 'grid', gap: 8, fontSize: 13 }}>
            {auditLogs.length === 0 ? (
              <span style={{ color: '#94A3B8' }}>Nenhum evento registrado ainda.</span>
            ) : (
              auditLogs.map(log => (
                <div
                  key={log.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: '#F8FAFC',
                  }}
                >
                  <div>
                    <strong style={{ color: '#14263D' }}>{log.action}</strong>: {log.details}
                  </div>
                  <span style={{ fontSize: 11, color: '#94A3B8' }}>
                    {formatDate(log.created_at)}
                  </span>
                </div>
              ))
            )}
          </div>
        </article>
      </div>
    </Frame>
  );
}
