'use client';

import { useState } from 'react';
import { saveProject, saveClient, saveStep, addUpdate, inviteClient } from '@/lib/projects/actions';
import type { Project, Client, Step } from '@/lib/projects/model';
import { labels, specialDeliveryLabels } from '@/lib/projects/model';
import { ActionForm } from './action-form';
import { CustomSelect } from '@/components/ui/custom-select';
import { DatePicker } from '@/components/ui/date-picker';
import { Package, Sparkles } from 'lucide-react';

export function ClientForm({ client }: { client?: Client }) {
  return (
    <ActionForm action={saveClient}>
      {client && <input type="hidden" name="id" value={client.id} />}
      <label>
        Nome do cliente
        <input name="name" defaultValue={client?.name} minLength={2} maxLength={120} required />
      </label>
      {!client && (
        <label>
          E-mail de acesso
          <input name="email" type="email" required autoComplete="email" />
        </label>
      )}
      <label>
        WhatsApp / Celular com DDD
        <input
          name="phone"
          type="tel"
          defaultValue={client?.phone || ''}
          placeholder="(11) 98765-4321"
        />
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 12 }}>
        <input
          name="whatsapp_consent"
          type="checkbox"
          defaultChecked={client?.whatsapp_consent ?? true}
          style={{ width: 'auto' }}
        />
        <span>Cliente autorizou contato comercial e notificações do projeto via WhatsApp</span>
      </label>
      {client && (
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <input name="enabled" type="checkbox" defaultChecked={client.enabled} style={{ width: 'auto' }} />
          <span>Acesso habilitado no portal</span>
        </label>
      )}
      <button className="button">{client ? 'Salvar acesso' : 'Cadastrar cliente'}</button>
    </ActionForm>
  );
}

export function InviteForm({ id }: { id: string }) {
  return (
    <ActionForm action={inviteClient}>
      <input type="hidden" name="id" value={id} />
      <button className="button">Enviar convite de acesso</button>
    </ActionForm>
  );
}

const planOptions = [
  { value: 'Sob medida', label: 'Sob medida' },
  { value: 'Essencial', label: 'Essencial' },
  { value: 'Plus', label: 'Plus' },
  { value: 'Premium SaaS', label: 'Premium SaaS' },
];

const statusOptions = [
  { value: 'planned', label: labels.planned || 'Planejado' },
  { value: 'in_progress', label: labels.in_progress || 'Em andamento' },
  { value: 'paused', label: labels.paused || 'Pausado' },
  { value: 'completed', label: labels.completed || 'Concluído' },
];

const specialDeliveryStatusOptions = [
  { value: 'preparing', label: '1. Em preparação do kit' },
  { value: 'customizing', label: '2. Personalização dos materiais' },
  { value: 'ready', label: '3. Pronto para entrega' },
  { value: 'dispatched', label: '4. Enviado ou disponível' },
  { value: 'delivered', label: '5. Entregue em mãos' },
];

export function ProjectForm({
  clients,
  project,
}: {
  clients: Client[];
  project?: Project & { plan?: string; start_date?: string | null };
}) {
  const [hasSpecialDelivery, setHasSpecialDelivery] = useState(
    Boolean(project?.special_delivery_included)
  );

  const clientOptions = clients.map((c) => ({
    value: c.id,
    label: `${c.name} (${c.email})`,
  }));

  return (
    <ActionForm action={saveProject}>
      {project && <input type="hidden" name="id" value={project.id} />}

      <CustomSelect
        name="client"
        label="Cliente associado"
        options={clientOptions}
        defaultValue={project?.client_id || clientOptions[0]?.value}
        required
      />

      <label>
        Nome do projeto
        <input name="name" defaultValue={project?.name} required minLength={2} maxLength={180} />
      </label>

      <label>
        Descrição do escopo
        <textarea name="description" defaultValue={project?.description} maxLength={5000} rows={4} />
      </label>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        <CustomSelect
          name="plan"
          label="Plano contratado"
          options={planOptions}
          defaultValue={project?.plan || 'Sob medida'}
        />

        <CustomSelect
          name="status"
          label="Status geral do projeto"
          options={statusOptions}
          defaultValue={project?.status || 'planned'}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        <DatePicker
          name="start"
          label="Data de início"
          defaultValue={project?.start_date || ''}
        />

        <DatePicker
          name="delivery"
          label="Previsão de entrega"
          defaultValue={project?.delivery_date || ''}
        />
      </div>

      <label>
        Endereço de pré-visualização (HTTPS)
        <input name="preview" type="url" defaultValue={project?.preview_url || ''} placeholder="https://..." />
      </label>

      {/* Entrega Especial OpenPage */}
      <div
        style={{
          marginTop: 12,
          padding: 18,
          background: 'rgba(232, 216, 190, 0.15)',
          border: '1px solid rgba(20, 38, 61, 0.1)',
          borderRadius: 16,
          display: 'grid',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
              fontWeight: 600,
              color: '#14263D',
              margin: 0,
            }}
          >
            <input
              name="special_delivery_included"
              type="checkbox"
              checked={hasSpecialDelivery}
              onChange={(e) => setHasSpecialDelivery(e.target.checked)}
              style={{ width: 'auto' }}
            />
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Package size={17} style={{ color: '#14263D' }} />
              Incluir Entrega Especial OpenPage (Kit físico)
            </span>
          </label>
          <span style={{ fontSize: 11, color: '#657078' }}>
            Certificado 250g/m² + Placa 3D + Estojo
          </span>
        </div>

        {hasSpecialDelivery && (
          <div style={{ display: 'grid', gap: 12, marginTop: 4 }}>
            <CustomSelect
              name="special_delivery_status"
              label="Status da Entrega Física"
              options={specialDeliveryStatusOptions}
              defaultValue={project?.special_delivery_status || 'preparing'}
            />

            <label>
              Observações da entrega física (código de rastreio, data prevista de envio)
              <textarea
                name="special_delivery_notes"
                defaultValue={project?.special_delivery_notes || ''}
                placeholder="Ex.: Código de rastreio Correios AA123456789BR, envio previsto para 15/11."
                maxLength={2000}
                rows={2}
              />
            </label>
          </div>
        )}
      </div>

      <button className="button" style={{ marginTop: 8 }}>
        {project ? 'Salvar projeto' : 'Criar projeto e etapas'}
      </button>
    </ActionForm>
  );
}

const stepStatusOptions = [
  { value: 'pending', label: labels.pending || 'Pendente' },
  { value: 'in_progress', label: labels.in_progress || 'Em andamento' },
  { value: 'awaiting_approval', label: labels.awaiting_approval || 'Aguardando aprovação' },
  { value: 'completed', label: labels.completed || 'Concluído' },
];

export function StepForm({ step }: { step: Step }) {
  return (
    <ActionForm action={saveStep}>
      <input name="id" type="hidden" value={step.id} />
      <div style={{ display: 'grid', gap: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#14263D' }}>
          {step.position}. {step.name}
        </span>
        <CustomSelect
          name="status"
          options={stepStatusOptions}
          defaultValue={step.status}
        />
      </div>
      <button className="button" style={{ marginTop: 6 }}>Salvar etapa</button>
    </ActionForm>
  );
}

export function UpdateForm({ id, steps = [] }: { id: string; steps?: Step[] }) {
  const updateStepOptions = [
    { value: '', label: 'Atualização geral do projeto' },
    ...steps.map((step) => ({
      value: step.id,
      label: `${step.position}. ${step.name}`,
    })),
  ];

  return (
    <ActionForm action={addUpdate}>
      <input name="id" type="hidden" value={id} />
      <label>
        Nova atualização para o cliente
        <textarea name="body" required maxLength={5000} rows={4} placeholder="Descreva os avanços realizados..." />
      </label>

      <CustomSelect
        name="step"
        label="Etapa relacionada"
        options={updateStepOptions}
        defaultValue=""
      />

      <label>
        Link relacionado (HTTPS)
        <input type="url" name="link" placeholder="https://..." />
      </label>

      <button className="button" style={{ marginTop: 6 }}>Publicar atualização</button>
    </ActionForm>
  );
}
