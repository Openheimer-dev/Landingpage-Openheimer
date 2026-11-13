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
  DollarSign,
  TrendingUp,
} from 'lucide-react';
import { BusinessNiche, BrandPalette, ModuleKey } from '@/lib/saas/types';
import { NICHES } from '@/lib/saas/niche-config';
import { createSaaSAction } from '@/lib/saas/service';
import { BrandColorPicker, getContrastRatio } from './brand-color-picker';
import { BrandLogoUpload } from './brand-logo-upload';
import { countryDefaults, regionalLocale, SAAS_COUNTRY_DEFAULTS } from '@/lib/saas/regional-settings';
import s from '../project-portal/portal.module.css';

interface ClientOption {
  id: string;
  name: string;
  email: string;
  country_code: string;
  preferred_locale: string;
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

const NICHE_PRESETS: Record<BusinessNiche, { name: string; hex: string }[]> = {
  barbershop: [
    { name: 'Navy Clássico', hex: '#14263D' },
    { name: 'Azul Aço', hex: '#1E3A5F' },
    { name: 'Dourado Nobre', hex: '#E8D8BE' },
    { name: 'Carvão', hex: '#1E293B' },
  ],
  coffee_shop: [
    { name: 'Café Espresso', hex: '#3E2723' },
    { name: 'Torra Média', hex: '#5D4037' },
    { name: 'Caramelo', hex: '#C7A17A' },
    { name: 'Crema', hex: '#D7CCC8' },
  ],
  restaurant: [
    { name: 'Vinho Tinto', hex: '#881337' },
    { name: 'Rubi Gourmet', hex: '#991B1B' },
    { name: 'Mostarda Quente', hex: '#D97706' },
    { name: 'Oliva', hex: '#3F6212' },
  ],
  dentist: [
    { name: 'Azul Odonto', hex: '#0284C7' },
    { name: 'Safira Clínico', hex: '#0369A1' },
    { name: 'Ciano Esterilizado', hex: '#38BDF8' },
    { name: 'Turquesa', hex: '#0D9488' },
  ],
  clinic: [
    { name: 'Verde Saúde', hex: '#047857' },
    { name: 'Esmeralda', hex: '#059669' },
    { name: 'Menta Suave', hex: '#10B981' },
    { name: 'Azul Serenidade', hex: '#0284C7' },
  ],
  clothing_store: [
    { name: 'Preto Haute Couture', hex: '#18181B' },
    { name: 'Grafite', hex: '#27272A' },
    { name: 'Dourado Champanhe', hex: '#D97706' },
    { name: 'Indigo Alfaiataria', hex: '#4F46E5' },
  ],
};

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
  const initialRegion = countryDefaults(clients[0]?.country_code);
  const [regionalLanguage, setRegionalLanguage] = useState(regionalLocale(initialRegion.country, clients[0]?.preferred_locale || initialRegion.locale));
  const [regionalCurrency, setRegionalCurrency] = useState(initialRegion.currency);
  const [regionalTimezone, setRegionalTimezone] = useState(initialRegion.timezone);
  const selectedClient = clients.find(client => client.id === clientId);
  const selectedCountry = countryDefaults(selectedClient?.country_code);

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
          locale: regionalLanguage,
          currency: regionalCurrency,
          timezone: regionalTimezone,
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

  // Calcula contraste para texto do botão de ação principal
  const primaryContrastWithWhite = getContrastRatio(palette.primary, '#FFFFFF');
  const primaryButtonTextColor = primaryContrastWithWhite >= 4.5 ? '#FFFFFF' : '#0F172A';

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
            borderRadius: 12,
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#B91C1C',
            marginBottom: 20,
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* ETAPA 1: CLIENTE E VÍNCULO */}
      {step === 1 && (
        <article className={s.card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Building2 size={20} color="#14263D" />
            <h2 style={{ margin: 0, fontSize: 18 }}>1. Selecione o Cliente & Vínculo</h2>
          </div>
          <p style={{ fontSize: 13, color: '#657078', marginBottom: 20 }}>
            Todo SaaS da OpenPage pertence a um cliente cadastrado no portal. Os usuários com acesso
            à empresa serão autorizados conforme este vínculo.
          </p>

          <div style={{ display: 'grid', gap: 16, marginBottom: 24 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#14263D', marginBottom: 6 }}>
                Cliente Proprietário *
              </label>
              <select
                value={clientId}
                onChange={e => {
                  setClientId(e.target.value);
                  setProjectId('');
                  const client = clients.find(item => item.id === e.target.value);
                  const defaults = countryDefaults(client?.country_code);
                  setRegionalLanguage(regionalLocale(defaults.country, client?.preferred_locale || defaults.locale));
                  setRegionalCurrency(defaults.currency);
                  setRegionalTimezone(defaults.timezone);
                }}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 10,
                  border: '1px solid rgba(20, 38, 61, 0.15)',
                  fontSize: 14,
                  background: '#FFFFFF',
                  color: '#14263D',
                  outline: 'none',
                }}
              >
                {clients.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.email})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ border: '1px solid #D7DDE6', borderRadius: 10, padding: 16, display: 'grid', gap: 12 }}>
              <strong>Configuração regional do SaaS</strong>
              <span>País do cliente: <strong>{selectedCountry.country || 'não definido'}</strong></span>
              {!selectedCountry.known && <p role="alert" style={{ color: '#9A3412' }}>País sem padrão cadastrado. Confira manualmente idioma, moeda e fuso antes de criar.</p>}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
                <label>Idioma regional
                  <input value={regionalLanguage} onChange={e => setRegionalLanguage(e.target.value)} placeholder="en-US" required style={{ display: 'block', width: '100%', minHeight: 44, padding: 8, border: '1px solid #CBD5E1', borderRadius: 8 }} />
                </label>
                <label>Moeda do negócio
                  <select value={regionalCurrency} onChange={e => setRegionalCurrency(e.target.value)} style={{ display: 'block', width: '100%', minHeight: 44, padding: 8, border: '1px solid #CBD5E1', borderRadius: 8 }}>
                    {[...new Set(Object.values(SAAS_COUNTRY_DEFAULTS).map(item => item.currency))].map(code => <option key={code} value={code}>{code}</option>)}
                  </select>
                </label>
                <label>Fuso horário IANA
                  <input value={regionalTimezone} onChange={e => setRegionalTimezone(e.target.value)} placeholder="America/New_York" required style={{ display: 'block', width: '100%', minHeight: 44, padding: 8, border: '1px solid #CBD5E1', borderRadius: 8 }} />
                </label>
              </div>
              <small>O fuso é uma sugestão editável. Idioma e país não convertem preços ou lançamentos.</small>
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
                  background: '#FFFFFF',
                  color: '#14263D',
                  outline: 'none',
                }}
              >
                <option value="">Nenhum projeto específico (SaaS independente)</option>
                {availableProjects.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <span style={{ fontSize: 12, color: '#64748B', display: 'block', marginTop: 4 }}>
                Se vinculado a um projeto, o cliente poderá navegar entre o acompanhamento de entrega e o SaaS.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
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

      {/* ETAPA 3: IDENTIDADE DA MARCA & CORES (LIGHT PREMIUM) */}
      {step === 3 && (
        <article className={s.card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Palette size={20} color="#14263D" />
            <h2 style={{ margin: 0, fontSize: 18 }}>3. Identidade da Marca & Paleta Visual</h2>
          </div>
          <p style={{ fontSize: 13, color: '#657078', marginBottom: 20 }}>
            Personalize a logomarca oficial, nome fantasia, slogan e as cores de acento da marca.
            A interface seguirá o padrão <strong>Light Premium</strong> com máxima elegância e contraste WCAG AA.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20, marginBottom: 24 }}>
            {/* NOME FANTASIA E SLOGAN */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#14263D', marginBottom: 6 }}>
                  Nome Fantasia da Empresa *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Barbearia Estilo Nobre, Café Gourmet, etc."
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
                  Slogan / Tagline
                </label>
                <input
                  type="text"
                  placeholder="Ex: Excelência e sofisticação no atendimento."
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
            </div>

            {/* COMPONENTE DE UPLOAD DE LOGOMARCA */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#14263D', marginBottom: 6 }}>
                Logomarca Oficial da Empresa
              </label>
              <BrandLogoUpload
                value={logoUrl}
                onChange={setLogoUrl}
                brandName={tradeName}
              />
            </div>
          </div>

          {/* SELETOR DE CORES PROFISSIONAL COM WCAG AA */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <label style={{ fontSize: 13, fontWeight: 700, color: '#14263D' }}>
                Cores da Marca (Harmonização & Contraste)
              </label>
              <span style={{ fontSize: 11, color: '#64748B' }}>
                Padrão Light Premium • Cores atuam como acento
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
              <BrandColorPicker
                label="Cor Primária (CTAs e Ícones)"
                colorKey="primary"
                value={palette.primary}
                defaultValue={NICHES[businessType].defaultPalette.primary}
                contrastAgainst="#FFFFFF"
                nichePresets={NICHE_PRESETS[businessType]}
                onChange={hex => handleColorChange('primary', hex)}
              />

              <BrandColorPicker
                label="Cor Secundária (Bordas e Badges)"
                colorKey="secondary"
                value={palette.secondary}
                defaultValue={NICHES[businessType].defaultPalette.secondary}
                contrastAgainst="#FFFFFF"
                nichePresets={NICHE_PRESETS[businessType]}
                onChange={hex => handleColorChange('secondary', hex)}
              />

              <BrandColorPicker
                label="Cor de Destaque / Acento (Tags e Chips)"
                colorKey="accent"
                value={palette.accent}
                defaultValue={NICHES[businessType].defaultPalette.accent}
                contrastAgainst="#FFFFFF"
                nichePresets={NICHE_PRESETS[businessType]}
                onChange={hex => handleColorChange('accent', hex)}
              />
            </div>
          </div>

          {/* LIVE PREVIEW COMPLETO DO TEMA (LIGHT PREMIUM) */}
          <div
            style={{
              borderRadius: 16,
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              padding: 20,
              marginBottom: 24,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
                paddingBottom: 10,
                borderBottom: '1px solid #E2E8F0',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Simulação ao Vivo do SaaS (Padrão Light Premium)
              </div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '3px 8px',
                  borderRadius: 6,
                  background: '#ECFDF5',
                  color: '#065F46',
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                <Check size={12} />
                <span>WCAG AA Garantido</span>
              </span>
            </div>

            {/* TOPBAR SIMULADA */}
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: 12,
                padding: '12px 16px',
                border: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt={tradeName}
                    style={{ maxHeight: 32, maxWidth: 120, objectFit: 'contain' }}
                  />
                ) : (
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      background: palette.primary,
                      color: palette.accent,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {nicheIcons[businessType]}
                  </div>
                )}
                <div>
                  <strong style={{ fontSize: 14, color: '#0F172A', display: 'block' }}>
                    {tradeName || 'Nome da Empresa'}
                  </strong>
                  <span style={{ fontSize: 11, color: '#64748B' }}>
                    {tagline || 'Painel de Gestão'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    background: `${palette.accent}25`,
                    color: palette.primary,
                    border: `1px solid ${palette.accent}60`,
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  {NICHES[businessType].title}
                </span>
                <button
                  type="button"
                  style={{
                    padding: '6px 14px',
                    borderRadius: 8,
                    background: palette.primary,
                    color: primaryButtonTextColor,
                    fontSize: 12,
                    fontWeight: 700,
                    border: 'none',
                    cursor: 'default',
                  }}
                >
                  Ação Rápida
                </button>
              </div>
            </div>

            {/* CARDS E KPIS SIMULADOS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: 12,
                  padding: 14,
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 8px rgba(20, 38, 61, 0.03)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B' }}>Faturamento</span>
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 6,
                      background: `${palette.primary}15`,
                      color: palette.primary,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <DollarSign size={14} />
                  </div>
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#0F172A' }}>R$ 14.850,00</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4, fontSize: 11, color: '#059669', fontWeight: 600 }}>
                  <TrendingUp size={12} />
                  <span>+18.4% vs mês anterior</span>
                </div>
              </div>

              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: 12,
                  padding: 14,
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 8px rgba(20, 38, 61, 0.03)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B' }}>Volume Mensal</span>
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 6,
                      background: `${palette.accent}30`,
                      color: palette.primary,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Sparkles size={14} />
                  </div>
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#0F172A' }}>142 Atendimentos</div>
                <div style={{ marginTop: 4, fontSize: 11, color: '#64748B' }}>
                  96% avaliações positivas
                </div>
              </div>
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
            desabilitado com o aviso <em>&ldquo;Seu sistema está sendo produzido&rdquo;</em> até você ativá-lo).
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

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
              <span style={{ color: '#64748B' }}>País / idioma / moeda / fuso:</span>
              <strong style={{ color: '#14263D' }}>{selectedCountry.country} · {regionalLanguage} · {regionalCurrency} · {regionalTimezone}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748B' }}>Nome Fantasia:</span>
              <strong style={{ color: '#14263D' }}>{tradeName}</strong>
            </div>

            {logoUrl && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#64748B' }}>Logomarca:</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoUrl} alt="Logo" style={{ maxHeight: 30, maxWidth: 100, objectFit: 'contain' }} />
              </div>
            )}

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
