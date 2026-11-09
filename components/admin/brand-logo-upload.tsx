'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, Trash2, RefreshCw, AlertCircle, Link as LinkIcon, Check } from 'lucide-react';

interface BrandLogoUploadProps {
  value: string;
  onChange: (url: string) => void;
  brandName?: string;
}

export function BrandLogoUpload({ value, onChange, brandName }: BrandLogoUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showManualUrl, setShowManualUrl] = useState(false);
  const [manualUrlInput, setManualUrlInput] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setErrorMsg(null);

    // Validação de tamanho no cliente (2 MB)
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg(`O arquivo tem ${(file.size / 1024 / 1024).toFixed(2)} MB. O limite máximo permitido é 2 MB.`);
      return;
    }

    // Validação de tipo
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml'];
    if (!allowedTypes.includes(file.type)) {
      setErrorMsg('Formato de arquivo inválido. Permitido: PNG, JPG, WebP ou SVG.');
      return;
    }

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('logo', file);

      const res = await fetch('/api/saas/upload-logo', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Falha ao processar upload no servidor.');
      }

      onChange(data.url);
    } catch (err: any) {
      console.error('[BrandLogoUpload] Erro ao enviar arquivo:', err);
      setErrorMsg(err.message || 'Erro ao enviar a imagem.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleManualApply = () => {
    const trimmed = manualUrlInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('https://') && !trimmed.startsWith('http://') && !trimmed.startsWith('/')) {
      setErrorMsg('A URL deve começar com https:// ou caminho relativo.');
      return;
    }
    setErrorMsg(null);
    onChange(trimmed);
    setManualUrlInput('');
  };

  const handleRemove = () => {
    onChange('');
    setErrorMsg(null);
  };

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        style={{ display: 'none' }}
        onChange={e => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
          }
        }}
      />

      {/* CASO JÁ TENHA UMA LOGO CARREGADA: DUAL PREVIEW */}
      {value ? (
        <div
          style={{
            padding: 16,
            borderRadius: 14,
            background: '#F8FAFC',
            border: '1px solid rgba(20, 38, 61, 0.12)',
            display: 'grid',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
              Logomarca Oficial Cadastrada
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  borderRadius: 8,
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  color: '#334155',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <RefreshCw size={13} className={isUploading ? 'spin' : ''} />
                <span>Trocar imagem</span>
              </button>
              <button
                type="button"
                onClick={handleRemove}
                disabled={isUploading}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  borderRadius: 8,
                  background: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: '#DC2626',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Trash2 size={13} />
                <span>Remover</span>
              </button>
            </div>
          </div>

          {/* DUAL PREVIEW (FUNDO CLARO E FUNDO ESCURO) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 12,
            }}
          >
            {/* Light Preview */}
            <div
              style={{
                borderRadius: 10,
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                padding: '16px 20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#64748B',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                Visualização em Fundo Claro
              </span>
              <div
                style={{
                  width: '100%',
                  height: 60,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={value}
                  alt={brandName ? `Logomarca de ${brandName}` : 'Logomarca do negócio'}
                  style={{
                    maxHeight: 52,
                    maxWidth: '100%',
                    objectFit: 'contain',
                  }}
                />
              </div>
            </div>

            {/* Dark Preview */}
            <div
              style={{
                borderRadius: 10,
                background: '#14263D',
                border: '1px solid #2A4365',
                padding: '16px 20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#94A3B8',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                Visualização em Fundo Escuro
              </span>
              <div
                style={{
                  width: '100%',
                  height: 60,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={value}
                  alt={brandName ? `Logomarca de ${brandName}` : 'Logomarca do negócio'}
                  style={{
                    maxHeight: 52,
                    maxWidth: '100%',
                    objectFit: 'contain',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* DROPZONE QUANDO NÃO HÁ LOGO */
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: isDragging ? '2px dashed #14263D' : '2px dashed #CBD5E1',
            background: isDragging ? '#F1F5F9' : '#FFFFFF',
            borderRadius: 14,
            padding: '28px 20px',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 12,
              background: '#F1F5F9',
              color: '#14263D',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {isUploading ? (
              <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              <UploadCloud size={26} />
            )}
          </div>

          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>
              {isUploading ? 'Enviando e otimizando arquivo...' : 'Arraste a logomarca aqui ou clique para selecionar'}
            </div>
            <div style={{ fontSize: 12, color: '#64748B' }}>
              Formatos aceitos: PNG, JPG, WebP ou SVG (máx. 2 MB) • Proporção preservada
            </div>
          </div>

          <button
            type="button"
            disabled={isUploading}
            style={{
              marginTop: 4,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 18px',
              borderRadius: 8,
              background: '#14263D',
              color: '#FFFFFF',
              fontSize: 13,
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <ImageIcon size={15} />
            <span>Enviar logomarca</span>
          </button>
        </div>
      )}

      {/* ERROR MESSAGE IF ANY */}
      {errorMsg && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            borderRadius: 10,
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#B91C1C',
            fontSize: 13,
          }}
        >
          <AlertCircle size={16} flex-shrink={0} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* COLLAPSIBLE MANUAL URL ADVANCED SECTION */}
      <div>
        <button
          type="button"
          onClick={() => setShowManualUrl(!showManualUrl)}
          style={{
            background: 'none',
            border: 'none',
            color: '#64748B',
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            padding: 0,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <LinkIcon size={12} />
          <span>{showManualUrl ? 'Ocultar opção de URL manual' : 'Inserir URL externa manualmente (opção avançada)'}</span>
        </button>

        {showManualUrl && (
          <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
            <input
              type="url"
              placeholder="https://exemplo.com/logo.png"
              value={manualUrlInput}
              onChange={e => setManualUrlInput(e.target.value)}
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                fontSize: 13,
                outline: 'none',
                background: '#FFFFFF',
                color: '#0F172A',
              }}
            />
            <button
              type="button"
              onClick={handleManualApply}
              style={{
                padding: '8px 14px',
                borderRadius: 8,
                background: '#F1F5F9',
                color: '#334155',
                fontSize: 13,
                fontWeight: 600,
                border: '1px solid #CBD5E1',
                cursor: 'pointer',
              }}
            >
              Aplicar URL
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
