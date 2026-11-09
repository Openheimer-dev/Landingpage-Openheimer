'use client';

import { useState } from 'react';
import { saveProject, saveClient, saveStep, addUpdate, inviteClient } from '@/lib/projects/actions';
import type { Project, Client, Step } from '@/lib/projects/model';
import { labels } from '@/lib/projects/model';
import { ActionForm } from './action-form';
import { CustomSelect } from '@/components/ui/custom-select';
import { COUNTRIES, SUPPORTED_LOCALES, getCountryInfo, suggestLocaleForCountry } from '@/lib/whatsapp/countries';
import { DatePicker } from '@/components/ui/date-picker';

export function ClientForm({ client }: { client?: Client }) {
  const initialCountry = client?.country_code || 'BR';
  const [selectedCountry, setSelectedCountry] = useState(initialCountry);
  const [selectedLocale, setSelectedLocale] = useState(
    client?.preferred_locale || suggestLocaleForCountry(initialCountry)
  );

  const countryOptions = COUNTRIES.map((c) => ({
    value: c.code,
    label: `${c.name} (+${c.dialCode})`,
  }));

  const localeOptions = SUPPORTED_LOCALES.map((l) => ({
    value: l.value,
    label: l.label,
  }));

  const currentCountry = getCountryInfo(selectedCountry);

  const handleCountryChange = (code: string) => {
    setSelectedCountry(code);
    if (!client) {
      setSelectedLocale(suggestLocaleForCountry(code));
    }
  };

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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <div>
          <CustomSelect
            name="country_code"
            label="País do cliente"
            options={countryOptions}
            value={selectedCountry}
            onChange={handleCountryChange}
          />
        </div>
        <div>
          <CustomSelect
            name="preferred_locale"
            label="Idioma preferido para convites e portal"
            options={localeOptions}
            value={selectedLocale}
            onChange={setSelectedLocale}
          />
        </div>
      </div>

      <label>
        WhatsApp / Telefone (+{currentCountry.dialCode})
        <input
          name="phone"
          type="tel"
          defaultValue={client?.phone || ''}
          placeholder={currentCountry.phonePlaceholder}
        />
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 12 }}>
        <input
          name="whatsapp_consent"
          type="checkbox"
          defaultChecked={client ? Boolean(client.whatsapp_consent) : false}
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

export function ProjectForm({
  clients,
  project,
}: {
  clients: Client[];
  project?: Project & { plan?: string; start_date?: string | null };
}) {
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        <CustomSelect
          name="website_status"
          label="Status do Website do Cliente"
          options={[
            { value: 'building', label: 'Em produção (Aviso: Seu site está sendo produzido)' },
            { value: 'testing', label: 'Em teste / Homologação (Aviso: Seu site está sendo produzido)' },
            { value: 'published', label: 'Publicado (Card 3 liberado com link externo)' },
            { value: 'suspended', label: 'Suspenso' },
          ]}
          defaultValue={project?.website_status || 'building'}
        />

        <label>
          Website Oficial do Cliente (HTTPS)
          <input
            name="website_url"
            type="url"
            defaultValue={project?.website_url || ''}
            placeholder="https://exemplo.com.br"
          />
        </label>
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
