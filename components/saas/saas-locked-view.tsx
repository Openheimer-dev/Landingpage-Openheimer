'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, ArrowLeft, ShieldAlert } from 'lucide-react';
import s from './saas.module.css';

interface SaasLockedViewProps {
  businessName?: string;
  reason?: 'building' | 'unauthorized' | 'suspended';
}

export function SaasLockedView({ businessName, reason = 'building' }: SaasLockedViewProps) {
  const isBuilding = reason === 'building';

  return (
    <div className={s.lockedScene}>
      <div className={s.lockedCard}>
        <div className={s.lockedIconBox}>
          {isBuilding ? <Clock size={36} /> : <ShieldAlert size={36} />}
        </div>

        {/* MENSAGEM EXATA OBRIGATÓRIA PARA SAAS */}
        <h1 className={s.lockedTitle}>
          {isBuilding ? 'Seu sistema está sendo produzido' : 'Acesso Restrito'}
        </h1>

        <p className={s.lockedDesc}>
          {isBuilding
            ? `Estamos preparando o painel de gestão do seu negócio${
                businessName ? ` (${businessName})` : ''
              } com todas as ferramentas sob medida. Assim que as validações forem concluídas pelo estúdio, seu acesso operacional será liberado aqui.`
            : 'Esta empresa ainda não está autorizada para seu usuário ou encontra-se em pausa operacional. Entre em contato com o administrador caso precise de suporte.'}
        </p>

        <Link href="/cliente" className={s.lockedAction}>
          <ArrowLeft size={16} />
          <span>Voltar à central OpenPage</span>
        </Link>
      </div>
    </div>
  );
}
