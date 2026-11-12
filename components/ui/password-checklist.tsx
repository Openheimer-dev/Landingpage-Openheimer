'use client';

import React from 'react';
import { evaluatePassword } from '@/lib/auth/password';
import { Check, X } from 'lucide-react';
import { authCopy } from '@/lib/i18n/auth-copy';
import type { Locale } from '@/lib/i18n/config';

export function PasswordChecklist({ password, locale = 'pt-br' }: { password: string; locale?: Locale }) {
  if (!password) {
    return null;
  }

  const {
    hasMinLength,
    hasUppercase,
    hasLowercase,
    hasNumber,
    hasSpecial,
    isNotCommon,
    score,
    strengthLabel,
  } = evaluatePassword(password);

  const getMeterColor = () => {
    switch (score) {
      case 4:
        return '#10B981'; // emerald
      case 3:
        return '#059669';
      case 2:
        return '#F59E0B'; // amber
      default:
        return '#EF4444'; // red
    }
  };

  const items = [
    { label: 'Mínimo de 12 caracteres', ok: hasMinLength },
    { label: 'Letra maiúscula e minúscula', ok: hasUppercase && hasLowercase },
    { label: 'Pelo menos um número', ok: hasNumber },
    { label: 'Caractere especial (!@#$... )', ok: hasSpecial },
    { label: 'Senha única e não comum', ok: isNotCommon },
  ];

  return (
    <div className="password-checklist" style={{ marginTop: 10, marginBottom: 8, display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: '#14263D' }}>
        <span style={{ fontWeight: 500 }}>{authCopy(locale, 'Força da senha:')}</span>
        <span style={{ fontWeight: 600, color: getMeterColor() }}>{authCopy(locale, strengthLabel)}</span>
      </div>

      <div style={{ width: '100%', height: 4, background: 'rgba(20, 38, 61, 0.08)', borderRadius: 4, overflow: 'hidden' }}>
        <div
          style={{
            height: '100%',
            width: `${(score / 4) * 100}%`,
            backgroundColor: getMeterColor(),
            transition: 'width 240ms ease, background-color 240ms ease',
          }}
        />
      </div>

      <div style={{ display: 'grid', gap: 4, marginTop: 4 }}>
        {items.map((item, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              color: item.ok ? '#047857' : '#738090',
              transition: 'color 180ms ease',
            }}
          >
            {item.ok ? (
              <Check size={13} strokeWidth={2.5} style={{ flexShrink: 0, color: '#10B981' }} />
            ) : (
              <X size={13} strokeWidth={2} style={{ flexShrink: 0, opacity: 0.5 }} />
            )}
            <span>{authCopy(locale, item.label)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
