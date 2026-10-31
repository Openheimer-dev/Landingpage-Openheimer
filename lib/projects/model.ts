export type Project = {
  id: string;
  client_id: string;
  name: string;
  description: string;
  status: string;
  delivery_date: string | null;
  preview_url: string | null;
  updated_at: string;
  start_date?: string | null;
  plan?: string;
  special_delivery_included?: boolean;
  special_delivery_status?: string;
  special_delivery_notes?: string;
};

export type Client = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  whatsapp_consent?: boolean;
  whatsapp_consent_at?: Date | string | null;
  enabled: boolean;
  user_id: string | null;
};

export type Step = {
  id: string;
  project_id: string;
  position: number;
  name: string;
  status: string;
};

export type Invitation = {
  id: string;
  client_id: string;
  token_hash: string;
  expires_at: Date | string;
  accepted_at: Date | string | null;
  status: string;
  created_at: Date | string;
  sent_at: Date | string | null;
  delivery_error: string | null;
  whatsapp_opened_at?: Date | string | null;
  whatsapp_confirmed_at?: Date | string | null;
};

export const specialDeliveryLabels: Record<string, string> = {
  not_started: 'Não iniciado',
  preparing: 'Em preparação',
  customizing: 'Personalização dos materiais',
  ready: 'Pronto para entrega',
  dispatched: 'Enviado ou disponível para retirada',
  delivered: 'Entregue',
};

export const invitationStatusLabels: Record<string, string> = {
  pending: 'Envio pendente',
  sent: 'Convite enviado',
  accepted: 'Ativado',
  expired: 'Convite expirado',
  failed: 'Falha no envio',
  wa_prepared: 'Convite preparado',
  wa_opened: 'WhatsApp aberto',
  wa_confirmed: 'Envio confirmado no WhatsApp',
};

export const labels: Record<string, string> = {
  planned: 'Planejado',
  in_progress: 'Em andamento',
  paused: 'Pausado',
  completed: 'Concluído',
  pending: 'Pendente',
  awaiting_approval: 'Aguardando aprovação',
  open: 'Aberto',
  reviewing: 'Em análise',
  awaiting_reply: 'Aguardando resposta',
  resolved: 'Resolvido',
  awaiting_review: 'Aguardando conferência',
  confirmed: 'Confirmado',
  maintenance: 'Manutenção',
  fix: 'Correção',
  update: 'Atualização',
  question: 'Dúvida',
  ...specialDeliveryLabels,
  ...invitationStatusLabels,
};

export function progress(steps: Pick<Step, 'status'>[]) {
  return steps.length ? Math.round((steps.filter(s => s.status === 'completed').length / steps.length) * 100) : 0;
}

export function dateLabel(date: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'medium',
  }).format(new Date(date.length === 10 ? `${date}T12:00:00-03:00` : date));
}
