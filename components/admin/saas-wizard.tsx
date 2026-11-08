'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Scissors,
  Coffee,
  Utensils,
  Stethoscope,
  Activity,
  Shirt,
  Sparkles,
  ArrowRight,
  Check,
  Building2,
  Palette,
  Layers,
  ChevronRight,
  Info,
} from 'lucide-react';
import { BusinessNiche, BrandPalette, ModuleKey } from '@/lib/saas/types';
import { NICHES } from '@/lib/saas/niche-config';
import { createSaaSAction } from '@/lib/saas/service';
import s from '../project-portal/portal.module.css';

interface ClientOption {
  id: string;
  name: string;
  email: string;
}

interface ProjectOption {
  id: string;
  client_id: string;
  name: string;
}

interface SaasWizardProps {
  clients: ClientOption[];
  projects: ProjectOption[];
}

export function SaasWizard({ clients, projects }: SaasWizardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [errorMsg, setErrorMsg] = useState('');

  // Form State
  const [clientId, setClientId] = useState(clients[0]?.id || '');
  const [projectId, setProjectId] = useState('');
  const [businessType, setBusinessType] = useState<BusinessNiche>('barbershop');
  const [tradeName, setTradeName] = useState('');
  const [tagline, setTagline] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [palette, setPalette] = useState<BrandPalette>(NICHES.barbershop.defaultPalette);

  const availableProjects = projects.filter(p => p.client_id === clientId);

  function handleNicheChange(niche: BusinessNiche) {
    setBusinessType(niche);
    setPalette(NICHES[niche].defaultPalette);
    if (!tagline) {
      setTagline(NICHES[niche].description);
    }
  }

  function handleColorChange(key: keyof BrandPalette, value: string) {
    setPalette(prev => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');

    if (!clientId) {
      setErrorMsg('Selecione um cliente para vincular o SaaS.');
      return;
    }
    if (!tradeName.trim()) {
      setErrorMsg('Informe o nome fantasia da empresa.');
      return;
    }

    startTransition(async () => {
      try {
        const result = await createSaaSAction({
          clientId,
          projectId: projectId || null,
          businessType,
          tradeName,
          tagline,
          logoUrl: logoUrl || undefined,
          brandTheme: palette,
          selectedModules: NICHES[businessType].defaultModules,
        });

        if (result.success && result.tenantId) {
          router.push(`/admin/saas/${result.tenantId}`);
        } else {
          setErrorMsg(result.error || 'Erro ao criar SaaS.');
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Erro inesperado na criação do SaaS.');
      }
    });
  }

  const nicheIcons: Record<BusinessNiche, React.ReactNode> = {
    barbershop: <Scissors size={24} />,
    coffee_shop: <Coffee size={24} />,
    restaurant: <Utensils size={24} />,
    dentist: <Stethoscope size={24} />,
    clinic: <Activity size={24} />,
    clothing_store: <Shirt size={24} />,
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Stepper Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 28,
          background: 'rgba(255, 255, 255, 0.7)',
          padding: '16px 24px',
          borderRadius: 16,
          border: '1px solid rgba(20, 38, 61, 0.08)',
        }}
      >
        {[
          { num: 1, label: 'Cliente & Vínculo' },
          { num: 2, label: 'Nicho Operacional' },
          { num: 3, label: 'Identidade & Cores' },
          { num: 4, label: 'Revisão & Criar' },
        ].map(item => {
          const isDone = step > item.num;
          const isCurrent = step === item.num;

          return (
            <div
              key={item.num}
              onClick={() => (step > item.num ? setStep(item.num as any) : null)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: step > item.num ? 'pointer' : 'default',
                opacity: isCurrent ? 1 : isDone ? 0.8 : 0.45,
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 9999,
                  background: isCurrent ? '#14263D' : isDone ? '#10B981' : '#E2E8F0',
                  color: isCurrent || isDone ? '#FFFFFF' : '#64748B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {isDone ? <Check size={14} /> : item.num}
              </div>
              <span style={{ fontSize: 13, fontWeight: isCurrent ? 700 : 500, color: '#14263D' }}>
                {item.label}
              </span>
            </div>
          );
        })}
      </div>

      {errorMsg && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 10,
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#DC2626',
            fontSize: 14,
            marginBottom: 20,
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* ETAPA 1: CLIENTE & PROJETO */}
      {step === 1 && (
        <article className={s.card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Building2 size={20} color="#14263D" />
            <h2 style={{ margin: 0, fontSize: 18 }}>1. Selecione o Cliente do Estúdio</h2>
          </div>
          <p style={{ fontSize: 13, color: '#657078', marginBottom: 20 }}>
            O SaaS será vinculado à conta deste cliente. O cliente poderá acessá-lo usando o mesmo
            e-mail e senha cadastrados no Portal OpenPage.
          </p>

          <div style={{ display: 'grid', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#14263D', marginBottom: 6 }}>
                Cliente OpenPage *
              </label>
              <select
                value={clientId}
                onChange={e => {
                  setClientId(e.target.value);
                  setProjectId('');
                }}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 10,
                  border: '1px solid rgba(20, 38, 61, 0.15)',
                  fontSize: 14,
                  outline: 'none',
                  background: '#FFFFFF',
                  color: '#14263D',
                }}
              >
                {clients.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#14263D', marginBottom: 6 }}>
                Projeto Associado (Opcional)
              </label>
              <select
                value={projectId}
                onChange={e => setProjectId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 10,
                  border: '1px solid rgba(20, 38, 61, 0.15)',
                  fontSize: 14,
                  outline: 'none',
                  background: '#FFFFFF',
                  color: '#14263D',
                }}
              >
                <option value="">Nenhum projeto específico (SaaS independente)</option>
                {availableProjects.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
            <button
              type="button"
              onClick={() => {
                if (!clientId) {
                  setErrorMsg('Selecione um cliente.');
                  return;
                }
                setStep(2);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 24px',
                borderRadius: 10,
                background: '#14263D',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: 14,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <span>Avançar para Nicho</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </article>
      )}

      {/* ETAPA 2: NICHO OPERACIONAL */}
      {step === 2 && (
        <article className={s.card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Layers size={20} color="#14263D" />
            <h2 style={{ margin: 0, fontSize: 18 }}>2. Escolha o Segmento / Nicho do Negócio</h2>
          </div>
          <p style={{ fontSize: 13, color: '#657078', marginBottom: 20 }}>
            A SaaS Factory inicializará a arquitetura, catálogo de produtos ou serviços, expediente
            e pipeline operacional específicos para este nicho.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 16,
            }}
          >
            {(Object.keys(NICHES) as BusinessNiche[]).map(key => {
              const def = NICHES[key];
              const isSelected = businessType === key;

              return (
                <div
                  key={key}
                  onClick={() => handleNicheChange(key)}
                  style={{
                    padding: 18,
                    borderRadius: 14,
                    border: `2px solid ${isSelected ? '#14263D' : 'rgba(20, 38, 61, 0.1)'}`,
                    background: isSelected ? 'rgba(20, 38, 61, 0.04)' : '#FFFFFF',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    position: 'relative',
                  }}
                >
                  {isSelected && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        width: 20,
                        height: 20,
                        borderRadius: 9999,
                        background: '#14263D',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Check size={12} />
                    </div>
                  )}

                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 10,
                      background: def.defaultPalette.primary,
                      color: def.defaultPalette.accent,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 12,
                    }}
                  >
                    {nicheIcons[key]}
                  </div>

                  <h3 style={{ fontSize: 16, fontWeight: 700, color: '#14263D', margin: '0 0 4px' }}>
                    {def.title}
                  </h3>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', marginBottom: 8 }}>
                    {def.category}
                  </div>
                  <p style={{ fontSize: 12, color: '#657078', lineHeight: 1.4, margin: 0 }}>
                    {def.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
            <button
              type="button"
              onClick={() => setStep(1)}
              style={{
                padding: '12px 20px',
                borderRadius: 10,
                background: '#F1F5F9',
                color: '#475569',
                fontWeight: 600,
                fontSize: 14,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Voltar
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 24px',
                borderRadius: 10,
                background: '#14263D',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: 14,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <span>Avançar para Identidade</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </article>
      )}

      {/* ETAPA 3: IDENTIDADE DA MARCA & CORES */}
      {step === 3 && (
        <article className={s.card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Palette size={20} color="#14263D" />
            <h2 style={{ margin: 0, fontSize: 18 }}>3. Identidade da Marca & Paleta Visual</h2>
          </div>
          <p style={{ fontSize: 13, color: '#657078', marginBottom: 20 }}>
            Personalize o nome fantasia, slogan e as cores dinâmicas da empresa. Essas variáveis CSS
            irão estilizar o painel SaaS quando o cliente fizer login.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#14263D', marginBottom: 6 }}>
                Nome Fantasia da Empresa *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Barbearia Estilo Nobre, Café Aram, etc."
                value={tradeName}
                onChange={e => setTradeName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 10,
                  border: '1px solid rgba(20, 38, 61, 0.15)',
                  fontSize: 14,
                  outline: 'none',
                  background: '#FFFFFF',
                  color: '#14263D',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#14263D', marginBottom: 6 }}>
                URL da Logomarca (Opcional)
              </label>
              <input
                type="url"
                placeholder="https://..."
                value={logoUrl}
                onChange={e => setLogoUrl(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 10,
                  border: '1px solid rgba(20, 38, 61, 0.15)',
                  fontSize: 14,
                  outline: 'none',
                  background: '#FFFFFF',
                  color: '#14263D',
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#14263D', marginBottom: 6 }}>
              Slogan / Tagline
            </label>
            <input
              type="text"
              placeholder="Ex: Tradição e modernidade no cuidado masculino."
              value={tagline}
              onChange={e => setTagline(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: 10,
                border: '1px solid rgba(20, 38, 61, 0.15)',
                fontSize: 14,
                outline: 'none',
                background: '#FFFFFF',
                color: '#14263D',
              }}
            />
          </div>

          {/* Seletor de Paleta */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#14263D', marginBottom: 12 }}>
              Cores da Marca (Paleta Personalizada)
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
              {(['primary', 'secondary', 'accent', 'surface', 'text'] as (keyof BrandPalette)[]).map(cKey => (
                <div
                  key={cKey}
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    border: '1px solid rgba(20, 38, 61, 0.1)',
                    background: '#F8FAFC',
                  }}
                >
                  <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748B', display: 'block', marginBottom: 6 }}>
                    {cKey}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="color"
                      value={palette[cKey]}
                      onChange={e => handleColorChange(cKey, e.target.value)}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 6,
                        border: 'none',
                        cursor: 'pointer',
                        background: 'transparent',
                      }}
                    />
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#1E293B' }}>{palette[cKey]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Preview Swatch */}
          <div
            style={{
              padding: 20,
              borderRadius: 14,
              background: palette.surface,
              color: palette.text,
              border: `1px solid ${palette.accent}40`,
              marginBottom: 20,
            }}
          >
            <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', color: palette.accent, marginBottom: 6 }}>
              Preview ao Vivo do Tema
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: palette.primary,
                  border: `1px solid ${palette.accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: palette.accent,
                }}
              >
                {nicheIcons[businessType]}
              </div>
              <div>
                <strong style={{ fontSize: 16, color: palette.text }}>
                  {tradeName || 'Nome da Sua Empresa'}
                </strong>
                <div style={{ fontSize: 12, opacity: 0.8 }}>
                  {tagline || 'Slogan ou proposta de valor da marca'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <span
                style={{
                  padding: '6px 14px',
                  borderRadius: 8,
                  background: palette.accent,
                  color: palette.primary,
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                Botão de Destaque
              </span>
              <span
                style={{
                  padding: '6px 14px',
                  borderRadius: 8,
                  background: palette.secondary,
                  color: palette.text,
                  fontWeight: 600,
                  fontSize: 12,
                }}
              >
                Card Secundário
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button
              type="button"
              onClick={() => setStep(2)}
              style={{
                padding: '12px 20px',
                borderRadius: 10,
                background: '#F1F5F9',
                color: '#475569',
                fontWeight: 600,
                fontSize: 14,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Voltar
            </button>
            <button
              type="button"
              onClick={() => {
                if (!tradeName.trim()) {
                  setErrorMsg('Informe o nome da empresa.');
                  return;
                }
                setStep(4);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 24px',
                borderRadius: 10,
                background: '#14263D',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: 14,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <span>Avançar para Revisão</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </article>
      )}

      {/* ETAPA 4: REVISÃO & CONFIRMAÇÃO */}
      {step === 4 && (
        <article className={s.card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Sparkles size={20} color="#14263D" />
            <h2 style={{ margin: 0, fontSize: 18 }}>4. Revisão & Criação do SaaS</h2>
          </div>
          <p style={{ fontSize: 13, color: '#657078', marginBottom: 20 }}>
            Confira as informações antes de inicializar o banco de dados e os módulos operacionais.
            O SaaS será criado com status <strong>&ldquo;Em Produção&rdquo;</strong> (o cliente verá o card
            desabilitado com o aviso <em>&ldquo;Seu site está sendo produzido&rdquo;</em> até você ativá-lo).
          </p>

          <div
            style={{
              display: 'grid',
              gap: 14,
              padding: 20,
              borderRadius: 12,
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              marginBottom: 24,
              fontSize: 14,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748B' }}>Cliente Vinculado:</span>
              <strong style={{ color: '#14263D' }}>
                {clients.find(c => c.id === clientId)?.name} ({clients.find(c => c.id === clientId)?.email})
              </strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748B' }}>Segmento:</span>
              <strong style={{ color: '#14263D' }}>{NICHES[businessType].title}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748B' }}>Nome Fantasia:</span>
              <strong style={{ color: '#14263D' }}>{tradeName}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748B' }}>Módulos Habilitados:</span>
              <span style={{ color: '#14263D' }}>
                {NICHES[businessType].defaultModules.join(', ')}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748B' }}>Status Inicial:</span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '2px 8px',
                  borderRadius: 6,
                  background: 'rgba(245, 158, 11, 0.15)',
                  color: '#D97706',
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                Em Produção (Bloqueado para o Cliente)
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button
              type="button"
              disabled={isPending}
              onClick={() => setStep(3)}
              style={{
                padding: '12px 20px',
                borderRadius: 10,
                background: '#F1F5F9',
                color: '#475569',
                fontWeight: 600,
                fontSize: 14,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Voltar
            </button>

            <button
              type="submit"
              disabled={isPending}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '14px 28px',
                borderRadius: 12,
                background: '#10B981',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: 15,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)',
              }}
            >
              <Check size={18} />
              <span>{isPending ? 'Criando e Populando SaaS...' : 'Finalizar & Criar SaaS'}</span>
            </button>
          </form>
        </article>
      )}
    </div>
  );
}
