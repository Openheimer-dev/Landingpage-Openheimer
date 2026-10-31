'use client';

import React from 'react';
import { Package, Award, QrCode, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import s from './special-delivery.module.css';
import { specialDeliveryLabels } from '@/lib/projects/model';

export type SpecialDeliveryStatus =
  | 'not_started'
  | 'preparing'
  | 'customizing'
  | 'ready'
  | 'dispatched'
  | 'delivered';

export interface SpecialDeliveryCardProps {
  status: SpecialDeliveryStatus;
  isProjectCompleted?: boolean;
  notes?: string;
  admin?: boolean;
}

const STEPS = [
  { id: 'preparing', label: 'Preparação dos materiais', desc: 'Separação e papéis' },
  { id: 'customizing', label: 'Personalização 3D', desc: 'Gravação da placa & QR Code' },
  { id: 'ready', label: 'Pronto para entrega', desc: 'Estojo & acabamento final' },
  { id: 'dispatched', label: 'A caminho / Retirada', desc: 'Disponível para recebimento' },
  { id: 'delivered', label: 'Entregue', desc: 'Experiência concluída' },
];

export function SpecialDeliveryCard({
  status,
  isProjectCompleted = false,
  notes,
}: SpecialDeliveryCardProps) {
  if (status === 'not_started' && !isProjectCompleted) {
    return null;
  }

  // Determine title and copy based on status and completion
  let title = 'Seu site está ficando pronto para ganhar vida.';
  let message = 'Também estou preparando os detalhes especiais da sua entrega física.';

  if (status === 'preparing') {
    title = 'Sua Entrega Especial está em preparação.';
    message = 'Os materiais personalizados que acompanham seu projeto estão sendo preparados com cuidado.';
  } else if (status === 'customizing') {
    title = 'Personalização dos materiais em andamento.';
    message = 'Sua plaquinha exclusiva com o QR Code oficial do site está em fase de gravação e corte.';
  } else if (status === 'ready') {
    title = 'Sua Entrega Especial está pronta!';
    message = 'Os últimos detalhes da sua entrega foram finalizados com o estojo personalizado.';
  } else if (status === 'dispatched') {
    title = 'A caminho da sua mesa.';
    message = 'Seus materiais físicos foram despachados ou já estão disponíveis para retirada.';
  } else if (status === 'delivered') {
    title = 'Entrega Especial realizada!';
    message = 'Parabéns pelo lançamento do seu novo site e sucesso com seus clientes.';
  }

  const currentIndex = STEPS.findIndex(step => step.id === status);

  return (
    <article className={s.card} aria-label="Entrega Especial OpenPage">
      <div className={s.topBadge}>
        <Sparkles size={12} strokeWidth={2.5} />
        <span>Entrega Especial OpenPage</span>
      </div>

      <h3 className={s.heading}>{title}</h3>
      <p className={s.description}>{message}</p>

      {/* Visual Timeline */}
      <div className={s.timeline}>
        {STEPS.map((step, idx) => {
          const isCompleted = currentIndex > idx || status === 'delivered';
          const isActive = currentIndex === idx;

          return (
            <div
              key={step.id}
              className={`${s.timelineStep} ${isCompleted ? s.stepCompleted : ''} ${isActive ? s.stepActive : ''}`}
            >
              <div className={s.stepHeader}>
                <span className={s.stepNumber}>0{idx + 1}</span>
                {isCompleted ? (
                  <CheckCircle2 size={14} className="text-emerald-600" />
                ) : isActive ? (
                  <Clock size={14} className="text-slate-800" />
                ) : null}
              </div>
              <span className={s.stepLabel}>{step.label}</span>
              <span className={s.stepStatus}>
                {isCompleted ? 'Concluído' : isActive ? 'Em andamento' : 'Próxima etapa'}
              </span>
            </div>
          );
        })}
      </div>

      {notes && (
        <div style={{ marginBlock: 16, padding: '12px 16px', background: 'rgba(255,255,255,0.7)', borderRadius: 10, fontSize: 13, color: '#14263D' }}>
          <strong>Observação do Miguel:</strong> {notes}
        </div>
      )}

      {/* Physical Items Showcase */}
      <div className={s.itemsShowcase}>
        <div className={s.itemsTitle}>O que acompanha sua entrega física</div>
        <div className={s.itemsGrid}>
          <div className={s.itemCard}>
            <div className={s.itemIcon}>
              <Award size={18} strokeWidth={2.2} />
            </div>
            <div className={s.itemContent}>
              <h4>Certificado de Implantação</h4>
              <p>Papel nobre 250g/m² com selo de autenticidade e registro técnico do site.</p>
            </div>
          </div>

          <div className={s.itemCard}>
            <div className={s.itemIcon}>
              <QrCode size={18} strokeWidth={2.2} />
            </div>
            <div className={s.itemContent}>
              <h4>Plaquinha 3D com QR Code</h4>
              <p>Peça em relevo marinho para balcão ou mesa apontando diretamente para seu novo site.</p>
            </div>
          </div>

          <div className={s.itemCard}>
            <div className={s.itemIcon}>
              <Package size={18} strokeWidth={2.2} />
            </div>
            <div className={s.itemContent}>
              <h4>Estojo Especial</h4>
              <p>Embalagem rígida e personalizada com a identidade Ímpeto.</p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
