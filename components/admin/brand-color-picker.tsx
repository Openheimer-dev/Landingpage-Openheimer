'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Check, AlertTriangle, RotateCcw, X } from 'lucide-react';

interface BrandColorPickerProps {
  label: string;
  colorKey: string;
  value: string;
  defaultValue?: string;
  contrastAgainst?: string; // HEX to calculate WCAG AA contrast against (default #FFFFFF)
  onChange: (hex: string) => void;
  nichePresets?: { name: string; hex: string }[];
}

export function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9A-Fa-f]{6}$/.test(clean)) return null;
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function getLuminance(r: number, g: number, b: number): number {
  const a = [r, g, b].map(v => {
    const srgb = v / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  if (!rgb1 || !rgb2) return 1;
  const l1 = getLuminance(...rgb1);
  const l2 = getLuminance(...rgb2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

// 24 Paletas Harmonizadas Profissionais
const CURATED_TONES = [
  '#14263D', '#1E3A5F', '#0F172A', '#334155',
  '#3E2723', '#5D4037', '#795548', '#C7A17A',
  '#881337', '#991B1B', '#B91C1C', '#D97706',
  '#065F46', '#047857', '#059669', '#10B981',
  '#0369A1', '#0284C7', '#2563EB', '#4F46E5',
  '#18181B', '#27272A', '#52525B', '#E8D8BE',
];

export function BrandColorPicker({
  label,
  colorKey,
  value,
  defaultValue = '#14263D',
  contrastAgainst = '#FFFFFF',
  onChange,
  nichePresets,
}: BrandColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [prevPropValue, setPrevPropValue] = useState(value);
  const [draftColor, setDraftColor] = useState(value || defaultValue);
  const [hexInput, setHexInput] = useState(value || defaultValue);
  const [isInvalid, setIsInvalid] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Padrão oficial React para sincronizar estado quando a prop externa muda
  if (value !== prevPropValue) {
    setPrevPropValue(value);
    setDraftColor(value || defaultValue);
    setHexInput(value || defaultValue);
  }

  // Click outside and Escape listener
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const contrast = getContrastRatio(draftColor, contrastAgainst);
  const isAccessible = contrast >= 4.5;

  const handleHexChange = (text: string) => {
    let clean = text.trim();
    if (!clean.startsWith('#')) clean = `#${clean}`;
    setHexInput(clean.toUpperCase());

    if (/^#[0-9A-Fa-f]{6}$/.test(clean)) {
      setDraftColor(clean.toUpperCase());
      setIsInvalid(false);
      onChange(clean.toUpperCase());
    } else {
      setIsInvalid(true);
    }
  };

  const handleSelectColor = (hex: string) => {
    const formatted = hex.toUpperCase();
    setDraftColor(formatted);
    setHexInput(formatted);
    setIsInvalid(false);
    onChange(formatted);
  };

  const handleRestore = () => {
    handleSelectColor(defaultValue);
  };

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      {/* SWATCH CARD TRIGGER */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`Editar cor ${label}: ${value}`}
        aria-expanded={isOpen}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '10px 14px',
          background: '#FFFFFF',
          borderRadius: 12,
          border: isOpen ? '2px solid #14263D' : '1px solid rgba(20, 38, 61, 0.12)',
          cursor: 'pointer',
          textAlign: 'left',
          boxShadow: '0 1px 3px rgba(20, 38, 61, 0.04)',
          transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: value,
            border: '1px solid rgba(0, 0, 0, 0.1)',
            flexShrink: 0,
            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1)',
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <span
            style={{
              display: 'block',
              fontSize: 11,
              fontWeight: 700,
              color: '#64748B',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            {label}
          </span>
          <span
            style={{
              display: 'block',
              fontSize: 13,
              fontWeight: 600,
              fontFamily: 'ui-monospace, monospace',
              color: '#0F172A',
            }}
          >
            {value.toUpperCase()}
          </span>
        </div>
      </button>

      {/* FLOATING POPOVER */}
      {isOpen && (
        <div
          ref={popoverRef}
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            left: 0,
            zIndex: 100,
            width: 320,
            background: '#FFFFFF',
            borderRadius: 16,
            boxShadow: '0 12px 36px rgba(20, 38, 61, 0.18), 0 2px 8px rgba(20, 38, 61, 0.08)',
            border: '1px solid rgba(20, 38, 61, 0.12)',
            padding: 16,
            animation: 'fadeIn 0.15s ease-out',
          }}
        >
          {/* Popover Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 12,
              paddingBottom: 8,
              borderBottom: '1px solid #F1F5F9',
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
              Seletor de Cor — {label}
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Fechar seletor"
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: '#64748B',
                padding: 4,
                display: 'flex',
                borderRadius: 6,
              }}
            >
              <X size={16} />
            </button>
          </div>

          {/* WCAG AA CONTRAST GAUGE */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 12px',
              borderRadius: 10,
              marginBottom: 14,
              background: isAccessible ? '#ECFDF5' : '#FFFBEB',
              border: `1px solid ${isAccessible ? '#A7F3D0' : '#FDE68A'}`,
              color: isAccessible ? '#065F46' : '#92400E',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {isAccessible ? <Check size={16} /> : <AlertTriangle size={16} />}
            <div style={{ flex: 1 }}>
              <div>
                {isAccessible ? 'Contraste Adequado' : 'Atenção: Baixo Contraste'} ({contrast}:1)
              </div>
              <div style={{ fontSize: 11, fontWeight: 500, opacity: 0.9 }}>
                {isAccessible
                  ? 'Atende à norma WCAG AA (>= 4.5:1)'
                  : 'Recomenda-se ajustar para legibilidade em fundo claro'}
              </div>
            </div>
          </div>

          {/* EDITABLE HEX INPUT & NATIVE SPECTRUM TRIGGER */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div style={{ position: 'relative', width: 42, height: 42, flexShrink: 0 }}>
              <input
                type="color"
                value={draftColor}
                onChange={e => handleSelectColor(e.target.value)}
                title="Abrir espectro livre"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  opacity: 0,
                  cursor: 'pointer',
                  zIndex: 2,
                }}
              />
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 10,
                  background: draftColor,
                  border: '1px solid rgba(0,0,0,0.15)',
                  boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1)',
                }}
              />
            </div>

            <div style={{ flex: 1 }}>
              <label
                style={{
                  display: 'block',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#64748B',
                  marginBottom: 4,
                }}
              >
                Código HEX
              </label>
              <input
                type="text"
                value={hexInput}
                maxLength={7}
                placeholder="#14263D"
                onChange={e => handleHexChange(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: isInvalid ? '1px solid #EF4444' : '1px solid #CBD5E1',
                  fontFamily: 'ui-monospace, monospace',
                  fontSize: 13,
                  fontWeight: 600,
                  color: isInvalid ? '#DC2626' : '#0F172A',
                  background: isInvalid ? '#FEF2F2' : '#FFFFFF',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          {/* CURATED COLOR PALETTE */}
          <div style={{ marginBottom: 14 }}>
            <span
              style={{
                display: 'block',
                fontSize: 11,
                fontWeight: 600,
                color: '#64748B',
                marginBottom: 8,
              }}
            >
              Paleta Recomendada (24 Tonalidades)
            </span>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(8, 1fr)',
                gap: 6,
              }}
            >
              {CURATED_TONES.map(hex => {
                const isSelected = draftColor.toUpperCase() === hex.toUpperCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => handleSelectColor(hex)}
                    title={hex}
                    aria-label={`Selecionar tom ${hex}`}
                    style={{
                      width: '100%',
                      aspectRatio: '1',
                      borderRadius: 6,
                      background: hex,
                      border: isSelected ? '2px solid #0F172A' : '1px solid rgba(0,0,0,0.1)',
                      outline: isSelected ? '2px solid #FFFFFF' : 'none',
                      outlineOffset: -2,
                      cursor: 'pointer',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isSelected && (
                      <Check
                        size={12}
                        color={getContrastRatio(hex, '#FFFFFF') > 2.5 ? '#FFFFFF' : '#0F172A'}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* NICHE PRESETS IF PROVIDED */}
          {nichePresets && nichePresets.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <span
                style={{
                  display: 'block',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#64748B',
                  marginBottom: 6,
                }}
              >
                Harmonias do Nicho
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {nichePresets.map(preset => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleSelectColor(preset.hex)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '4px 10px',
                      borderRadius: 6,
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      fontSize: 11,
                      fontWeight: 600,
                      color: '#334155',
                      cursor: 'pointer',
                    }}
                  >
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 3,
                        background: preset.hex,
                        display: 'inline-block',
                      }}
                    />
                    <span>{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ACTIONS FOOTER */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: 10,
              borderTop: '1px solid #F1F5F9',
            }}
          >
            <button
              type="button"
              onClick={handleRestore}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 10px',
                borderRadius: 8,
                background: 'transparent',
                border: 'none',
                color: '#64748B',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <RotateCcw size={13} />
              <span>Restaurar Padrão</span>
            </button>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              style={{
                padding: '6px 14px',
                borderRadius: 8,
                background: '#14263D',
                color: '#FFFFFF',
                fontSize: 12,
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Aplicar Cor
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
