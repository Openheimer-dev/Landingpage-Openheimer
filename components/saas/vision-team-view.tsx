'use client';

import React from 'react';
import { User, Phone, Mail, Award, CheckCircle2 } from 'lucide-react';
import { SaasOperationalData } from '@/lib/saas/types';
import { SaasSupportedLocale } from '@/lib/saas/i18n';
import s from './vision-saas.module.css';

interface VisionTeamViewProps {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
  searchQuery: string;
}

export function VisionTeamView({ data, searchQuery }: VisionTeamViewProps) {
  const { tenant, professionals } = data;

  const filteredTeam = professionals.filter(
    p =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.roleTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.specialties.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: '#FFFFFF' }}>
          Equipe & Corpo Profissional
        </h2>
        <p style={{ fontSize: 13, color: 'var(--vision-muted, #A0AEC0)' }}>
          Gestão de especialistas, visagistas, baristas e equipe de atendimento de {tenant.trade_name}.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
        {filteredTeam.map(member => (
          <div
            key={member.id}
            className={s.cardGlass}
            style={{
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 16,
                  background: 'var(--vision-brand-gradient, linear-gradient(81.62deg, #3182CE 2.25%, #0075FF 79.87%))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: 18,
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                  flexShrink: 0,
                }}
              >
                {member.name.slice(0, 2).toUpperCase()}
              </div>
              <div style={{ minWidth: 0 }}>
                <h4 style={{ fontSize: 16, fontWeight: 700, color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {member.name}
                </h4>
                <div style={{ fontSize: 12, color: 'var(--vision-muted, #A0AEC0)' }}>
                  {member.roleTitle}
                </div>
              </div>
            </div>

            {member.specialties && (
              <div
                style={{
                  fontSize: 12,
                  color: 'rgba(255, 255, 255, 0.85)',
                  background: 'rgba(15, 20, 53, 0.6)',
                  padding: '8px 12px',
                  borderRadius: 10,
                  border: '1px solid rgba(226, 232, 240, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Award size={15} color="var(--vision-brand-accent, #FFB547)" style={{ flexShrink: 0 }} />
                <span>{member.specialties}</span>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid rgba(226, 232, 240, 0.08)' }}>
              <div style={{ display: 'flex', gap: 10, color: 'var(--vision-muted, #A0AEC0)' }}>
                {member.phone && <Phone size={14} />}
                {member.email && <Mail size={14} />}
              </div>
              <span className={`${s.badgePill} ${s.badgeSuccess}`}>
                <CheckCircle2 size={12} />
                <span>Disponível</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
