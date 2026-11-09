'use client';

import React, { useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { SaasSupportedLocale, getSaasStrings } from '@/lib/saas/i18n';
import s from './vision-saas.module.css';

/* ==========================================================================
   1. WELCOME CARD (Figma Node 580:3777)
   ========================================================================== */
interface WelcomeCardProps {
  tradeName: string;
  nicheTitle: string;
  locale: SaasSupportedLocale;
  onOpenOperations: () => void;
}

export function VisionWelcomeCard({
  tradeName,
  locale,
  onOpenOperations,
}: WelcomeCardProps) {
  const t = getSaasStrings(locale);

  return (
    <div className={`${s.cardGlass} ${s.welcomeCard}`}>
      <div className={s.welcomeGlowArt} />
      <div>
        <span className={s.welcomeEyebrow}>{t.vision?.welcomeBack || 'Bem-vindo de volta,'}</span>
        <h2 className={s.welcomeTitle}>{tradeName}</h2>
        <p className={s.welcomeDesc}>
          {t.vision?.welcomeSubtitle ||
            'Seu sistema está operando a 100% de capacidade hoje. Acompanhe os fluxos e resultados em tempo real.'}
        </p>
      </div>

      <div>
        <button type="button" className={s.welcomeCtaLink} onClick={onOpenOperations}>
          <span>{t.vision?.tapToManage || 'Toque para gerenciar'}</span>
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

/* ==========================================================================
   2. SATISFACTION RATE / RADIAL GAUGE CARD (Figma Node 580:3777)
   ========================================================================== */
interface SatisfactionGaugeProps {
  rate: number;
  locale: SaasSupportedLocale;
}

export function VisionSatisfactionGauge({ rate = 95, locale }: SatisfactionGaugeProps) {
  const t = getSaasStrings(locale);
  const displayRate = Math.min(100, Math.max(0, rate || 95));

  // Cálculo de arco SVG (raio 70, circunferência ~440)
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (circumference * displayRate) / 100;

  return (
    <div className={`${s.cardGlass} ${s.satisfactionCard}`}>
      <div className={s.cardHeaderRow}>
        <div>
          <h3 className={s.cardHeaderTitle}>
            {t.vision?.satisfactionRate || 'Índice de Satisfação'}
          </h3>
          <span className={s.cardHeaderSubtitle}>
            {t.vision?.fromAllProjects || 'De todos os atendimentos e pedidos'}
          </span>
        </div>
        <div style={{ color: '#FFB547', display: 'flex', alignItems: 'center', gap: 4 }}>
          <Star size={16} fill="#FFB547" />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>4.9</span>
        </div>
      </div>

      <div className={s.gaugeContainer}>
        <svg className={s.gaugeSvg} viewBox="0 0 160 160">
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="transparent"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="12"
          />
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="transparent"
            stroke="url(#gaugeGradient)"
            strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--vision-brand-primary, #0075FF)" />
              <stop offset="100%" stopColor="var(--vision-brand-accent, #01B574)" />
            </linearGradient>
          </defs>
        </svg>

        <div className={s.gaugeCenterText}>
          <span className={s.gaugePercentage}>{displayRate}%</span>
          <span className={s.gaugeLegend}>Conformidade</span>
        </div>
      </div>

      <div className={s.satisfactionFooterBox}>
        <span>0%</span>
        <span>Média Global Baseada em Feedbacks</span>
        <span>100%</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   3. ACTIVE USERS / WEEKLY PERFORMANCE BAR CHART (Figma Node 580:3777)
   ========================================================================== */
interface ActiveUsersChartProps {
  locale: SaasSupportedLocale;
}

export function VisionActiveUsersChart({ locale }: ActiveUsersChartProps) {
  const t = getSaasStrings(locale);

  // Dados das barras (7 dias da semana: Seg a Dom)
  const bars = [
    { day: 'Seg', height: 65 },
    { day: 'Ter', height: 85 },
    { day: 'Qua', height: 45 },
    { day: 'Qui', height: 95 },
    { day: 'Sex', height: 110 },
    { day: 'Sáb', height: 130 },
    { day: 'Dom', height: 75 },
  ];

  return (
    <div className={`${s.cardGlass} ${s.chartCard}`}>
      <div className={s.cardHeaderRow}>
        <div>
          <h3 className={s.cardHeaderTitle}>
            {t.vision?.weeklyPerformance || 'Desempenho Semanal'}
          </h3>
          <span style={{ fontSize: 12, color: '#01B574', fontWeight: 700 }}>
            (+23%) {t.vision?.moreThanLastWeek || 'mais que na última semana'}
          </span>
        </div>
      </div>

      {/* SVG Bar Chart */}
      <div className={s.chartCanvasWrapper}>
        <svg viewBox="0 0 350 160" style={{ width: '100%', height: '100%' }}>
          <defs>
            <linearGradient id="barGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="var(--vision-brand-primary, #0075FF)" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1="0" y1="40" x2="350" y2="40" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
          <line x1="0" y1="80" x2="350" y2="80" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
          <line x1="0" y1="120" x2="350" y2="120" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />

          {/* Bars */}
          {bars.map((b, idx) => {
            const x = 20 + idx * 46;
            const y = 140 - b.height;
            return (
              <g key={b.day}>
                <rect
                  x={x}
                  y={y}
                  width="18"
                  height={b.height}
                  rx="6"
                  fill="url(#barGradient)"
                  opacity="0.9"
                />
                <text
                  x={x + 9}
                  y="155"
                  fill="rgba(255, 255, 255, 0.6)"
                  fontSize="10"
                  textAnchor="middle"
                  fontWeight="600"
                >
                  {b.day}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Micro Stats Row */}
      <div className={s.microStatsRow}>
        <div className={s.microStatItem}>
          <span className={s.microStatLabel}>Clientes</span>
          <span className={s.microStatValue}>32.9k</span>
          <div className={s.microProgressBar}>
            <div className={s.microProgressFill} style={{ width: '60%' }} />
          </div>
        </div>

        <div className={s.microStatItem}>
          <span className={s.microStatLabel}>Acessos</span>
          <span className={s.microStatValue}>2.4m</span>
          <div className={s.microProgressBar}>
            <div className={s.microProgressFill} style={{ width: '80%' }} />
          </div>
        </div>

        <div className={s.microStatItem}>
          <span className={s.microStatLabel}>Vendas</span>
          <span className={s.microStatValue}>R$ 2.4k</span>
          <div className={s.microProgressBar}>
            <div className={s.microProgressFill} style={{ width: '45%' }} />
          </div>
        </div>

        <div className={s.microStatItem}>
          <span className={s.microStatLabel}>Itens</span>
          <span className={s.microStatValue}>320</span>
          <div className={s.microProgressBar}>
            <div className={s.microProgressFill} style={{ width: '50%' }} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   4. SALES OVERVIEW AREA SPLINE CHART (Figma Node 580:3777)
   ========================================================================== */
interface SalesOverviewChartProps {
  locale: SaasSupportedLocale;
}

export function VisionSalesOverviewChart({ locale }: SalesOverviewChartProps) {
  const t = getSaasStrings(locale);
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('month');

  return (
    <div className={`${s.cardGlass} ${s.chartCard}`}>
      <div className={s.cardHeaderRow}>
        <div>
          <h3 className={s.cardHeaderTitle}>
            {t.vision?.salesOverview || 'Visão Geral de Vendas'}
          </h3>
          <span style={{ fontSize: 12, color: '#01B574', fontWeight: 700 }}>
            (+5%) {t.vision?.moreIn2026 || 'mais em 2026'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 4, background: 'rgba(15, 20, 53, 0.6)', borderRadius: 10, padding: 3 }}>
          <button
            type="button"
            onClick={() => setPeriod('day')}
            style={{
              padding: '4px 10px',
              borderRadius: 8,
              border: 'none',
              background: period === 'day' ? 'var(--vision-brand-primary, #0075FF)' : 'transparent',
              color: period === 'day' ? '#FFFFFF' : 'var(--vision-muted, #A0AEC0)',
              fontSize: 11,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Hoje
          </button>
          <button
            type="button"
            onClick={() => setPeriod('week')}
            style={{
              padding: '4px 10px',
              borderRadius: 8,
              border: 'none',
              background: period === 'week' ? 'var(--vision-brand-primary, #0075FF)' : 'transparent',
              color: period === 'week' ? '#FFFFFF' : 'var(--vision-muted, #A0AEC0)',
              fontSize: 11,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Semana
          </button>
          <button
            type="button"
            onClick={() => setPeriod('month')}
            style={{
              padding: '4px 10px',
              borderRadius: 8,
              border: 'none',
              background: period === 'month' ? 'var(--vision-brand-primary, #0075FF)' : 'transparent',
              color: period === 'month' ? '#FFFFFF' : 'var(--vision-muted, #A0AEC0)',
              fontSize: 11,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Mês
          </button>
        </div>
      </div>

      {/* SVG Spline Area Chart */}
      <div className={s.chartCanvasWrapper} style={{ height: 260 }}>
        <svg viewBox="0 0 500 200" style={{ width: '100%', height: '100%' }}>
          <defs>
            <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--vision-brand-primary, #0075FF)" stopOpacity="0.5" />
              <stop offset="100%" stopColor="var(--vision-brand-primary, #0075FF)" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="curveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3182CE" />
              <stop offset="100%" stopColor="var(--vision-brand-accent, #01B574)" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1="0" y1="40" x2="500" y2="40" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
          <line x1="0" y1="80" x2="500" y2="80" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
          <line x1="0" y1="120" x2="500" y2="120" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
          <line x1="0" y1="160" x2="500" y2="160" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />

          {/* Spline Area Fill */}
          <path
            d="M 20 160 C 80 140, 120 70, 180 90 C 240 110, 280 40, 340 60 C 400 80, 440 20, 480 30 L 480 180 L 20 180 Z"
            fill="url(#areaGradient)"
          />

          {/* Spline Curve Line */}
          <path
            d="M 20 160 C 80 140, 120 70, 180 90 C 240 110, 280 40, 340 60 C 400 80, 440 20, 480 30"
            fill="transparent"
            stroke="url(#curveGradient)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Data Points */}
          <circle cx="180" cy="90" r="5" fill="#FFFFFF" stroke="var(--vision-brand-primary, #0075FF)" strokeWidth="3" />
          <circle cx="340" cy="60" r="5" fill="#FFFFFF" stroke="var(--vision-brand-primary, #0075FF)" strokeWidth="3" />
          <circle cx="480" cy="30" r="6" fill="#01B574" stroke="#FFFFFF" strokeWidth="2" />

          {/* Month labels */}
          <text x="20" y="195" fill="rgba(255,255,255,0.5)" fontSize="10">Jan</text>
          <text x="110" y="195" fill="rgba(255,255,255,0.5)" fontSize="10">Mar</text>
          <text x="200" y="195" fill="rgba(255,255,255,0.5)" fontSize="10">Mai</text>
          <text x="290" y="195" fill="rgba(255,255,255,0.5)" fontSize="10">Jul</text>
          <text x="380" y="195" fill="rgba(255,255,255,0.5)" fontSize="10">Set</text>
          <text x="470" y="195" fill="rgba(255,255,255,0.5)" fontSize="10">Nov</text>
        </svg>
      </div>
    </div>
  );
}
