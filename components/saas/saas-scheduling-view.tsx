'use client';

import React, { useState, useTransition } from 'react';
import {
  Calendar,
  Clock,
  User,
  Check,
  X,
  Plus,
  Scissors,
  Stethoscope,
  Activity,
  AlertCircle,
} from 'lucide-react';
import {
  AppointmentRecord,
  ServiceRecord,
  ProfessionalRecord,
  BusinessNiche,
} from '@/lib/saas/types';
import {
  updateAppointmentStatusAction,
  createAppointmentAction,
} from '@/lib/saas/service';
import s from './saas.module.css';

interface SaasSchedulingViewProps {
  tenantId: string;
  niche: BusinessNiche;
  currency: string;
  appointments: AppointmentRecord[];
  services: ServiceRecord[];
  professionals: ProfessionalRecord[];
}

function formatMoney(cents: number, currency: string = 'BRL'): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency,
  }).format(cents / 100);
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function SaasSchedulingView({
  tenantId,
  niche,
  currency,
  appointments: initialAppointments,
  services,
  professionals,
}: SaasSchedulingViewProps) {
  const [appointments, setAppointments] = useState<AppointmentRecord[]>(initialAppointments);
  const [showNewModal, setShowNewModal] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Form states
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [serviceId, setServiceId] = useState(services[0]?.id || '');
  const [professionalId, setProfessionalId] = useState(professionals[0]?.id || '');
  const [scheduledAt, setScheduledAt] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 2, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [notes, setNotes] = useState('');

  const nicheTitle =
    niche === 'barbershop'
      ? 'Agenda da Barbearia'
      : niche === 'dentist'
      ? 'Agenda de Consultas Odontológicas'
      : 'Agenda Médica & Especialidades';

  const staffTitle =
    niche === 'barbershop'
      ? 'Barbeiros'
      : niche === 'dentist'
      ? 'Dentistas'
      : 'Corpo Clínico';

  async function handleStatusChange(apptId: string, newStatus: AppointmentRecord['status']) {
    startTransition(async () => {
      try {
        await updateAppointmentStatusAction({
          tenantId,
          appointmentId: apptId,
          newStatus,
        });
        setAppointments(prev =>
          prev.map(a => (a.id === apptId ? { ...a, status: newStatus } : a))
        );
      } catch (err) {
        alert('Não foi possível atualizar o agendamento.');
      }
    });
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName || !customerPhone || !serviceId) return;

    startTransition(async () => {
      try {
        await createAppointmentAction({
          tenantId,
          customerName,
          customerPhone,
          serviceId,
          professionalId: professionalId || undefined,
          scheduledAt: new Date(scheduledAt).toISOString(),
          notes,
        });

        const selectedService = services.find(s => s.id === serviceId);
        const selectedProf = professionals.find(p => p.id === professionalId);

        const newAppt: AppointmentRecord = {
          id: Math.random().toString(),
          tenantId,
          professionalId,
          professionalName: selectedProf?.name,
          serviceId,
          serviceName: selectedService?.name,
          customerName,
          customerPhone,
          scheduledAt: new Date(scheduledAt).toISOString(),
          durationMinutes: selectedService?.durationMinutes || 30,
          totalPriceCents: selectedService?.priceCents || 0,
          status: 'confirmed',
          notes,
        };

        setAppointments(prev => [newAppt, ...prev]);
        setShowNewModal(false);
        setCustomerName('');
        setCustomerPhone('');
        setNotes('');
      } catch (err) {
        alert('Falha ao agendar atendimento.');
      }
    });
  }

  return (
    <div>
      {/* SEÇÃO 1: AGENDA DE ATENDIMENTOS */}
      <div className={s.sectionHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {niche === 'barbershop' ? (
            <Scissors size={22} color="#E8D8BE" />
          ) : niche === 'dentist' ? (
            <Stethoscope size={22} color="#8DA9C4" />
          ) : (
            <Activity size={22} color="#7AC29A" />
          )}
          <h2 className={s.sectionTitle}>{nicheTitle}</h2>
        </div>

        <button
          className={s.btnSmall}
          style={{
            background: 'var(--saas-accent, #E8D8BE)',
            color: '#0F172A',
            padding: '8px 16px',
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
          onClick={() => setShowNewModal(true)}
        >
          <Plus size={16} />
          <span>Novo Agendamento</span>
        </button>
      </div>

      <div className={s.saasPanel}>
        {appointments.length === 0 ? (
          <div style={{ padding: '32px 16px', textAlign: 'center', color: '#94A3B8' }}>
            <Calendar size={36} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
            <p>Nenhum agendamento registrado ainda. Clique em &ldquo;Novo Agendamento&rdquo; para começar.</p>
          </div>
        ) : (
          <div className={s.tableWrapper}>
            <table className={s.dataTable}>
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Telefone</th>
                  <th>Horário</th>
                  <th>Serviço</th>
                  <th>Profissional</th>
                  <th>Valor</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map(a => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 600, color: '#FFFFFF' }}>{a.customerName}</td>
                    <td>{a.customerPhone}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={13} color="#94A3B8" />
                        <span>{formatDate(a.scheduledAt)}</span>
                      </span>
                    </td>
                    <td>{a.serviceName || 'Atendimento'}</td>
                    <td>{a.professionalName || 'Qualquer disponível'}</td>
                    <td style={{ fontWeight: 600 }}>{formatMoney(a.totalPriceCents, currency)}</td>
                    <td>
                      <span
                        className={`${s.badge} ${
                          a.status === 'confirmed' || a.status === 'completed'
                            ? s.badgeConfirmed
                            : a.status === 'pending'
                            ? s.badgePending
                            : s.badgeCancelled
                        }`}
                      >
                        {a.status === 'confirmed'
                          ? 'Confirmado'
                          : a.status === 'completed'
                          ? 'Concluído'
                          : a.status === 'pending'
                          ? 'Pendente'
                          : 'Cancelado'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {a.status !== 'completed' && (
                          <button
                            title="Concluir atendimento"
                            className={`${s.btnSmall} ${s.btnAdvance}`}
                            onClick={() => handleStatusChange(a.id, 'completed')}
                            disabled={isPending}
                          >
                            <Check size={13} />
                          </button>
                        )}
                        {a.status !== 'cancelled' && (
                          <button
                            title="Cancelar atendimento"
                            className={`${s.btnSmall} ${s.btnCancel}`}
                            onClick={() => handleStatusChange(a.id, 'cancelled')}
                            disabled={isPending}
                          >
                            <X size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SEÇÃO 2: SERVIÇOS & PROFISSIONAIS LADO A LADO */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, marginTop: 16 }}>
        {/* SERVIÇOS */}
        <div className={s.saasPanel}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: '#FFFFFF' }}>
            Serviços & Procedimentos Ativos
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {services.map(srv => (
              <div
                key={srv.id}
                style={{
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, color: '#FFFFFF', fontSize: 14 }}>{srv.name}</div>
                  <div style={{ fontSize: 12, color: '#94A3B8' }}>
                    {srv.durationMinutes} min • {srv.category}
                  </div>
                </div>
                <div style={{ fontWeight: 700, color: 'var(--saas-accent, #E8D8BE)', fontSize: 14 }}>
                  {formatMoney(srv.priceCents, currency)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* EQUIPE */}
        <div className={s.saasPanel}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: '#FFFFFF' }}>
            {staffTitle}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {professionals.map(prof => (
              <div
                key={prof.id}
                style={{
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: 'rgba(232, 216, 190, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#E8D8BE',
                  }}
                >
                  <User size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: '#FFFFFF', fontSize: 14 }}>{prof.name}</div>
                  <div style={{ fontSize: 12, color: '#94A3B8' }}>{prof.roleTitle}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MODAL DE NOVO AGENDAMENTO */}
      {showNewModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: 20,
          }}
          onClick={() => setShowNewModal(false)}
        >
          <div
            style={{
              background: '#0F1D2E',
              border: '1px solid rgba(232, 216, 190, 0.25)',
              borderRadius: 20,
              padding: 28,
              maxWidth: 480,
              width: '100%',
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.8)',
            }}
            onClick={e => e.stopPropagation()}
          >
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#FFFFFF', marginBottom: 16 }}>
              Novo Agendamento
            </h3>

            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, color: '#94A3B8', marginBottom: 4 }}>
                  Nome do Cliente
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 8,
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: '#fff',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, color: '#94A3B8', marginBottom: 4 }}>
                  WhatsApp / Telefone
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={e => setCustomerPhone(e.target.value)}
                  placeholder="+55 11 98888-7777"
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 8,
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: '#fff',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#94A3B8', marginBottom: 4 }}>
                    Serviço
                  </label>
                  <select
                    value={serviceId}
                    onChange={e => setServiceId(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: 8,
                      background: '#14263D',
                      border: '1px solid rgba(255,255,255,0.15)',
                      color: '#fff',
                      outline: 'none',
                    }}
                  >
                    {services.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({formatMoney(s.priceCents, currency)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#94A3B8', marginBottom: 4 }}>
                    Profissional
                  </label>
                  <select
                    value={professionalId}
                    onChange={e => setProfessionalId(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: 8,
                      background: '#14263D',
                      border: '1px solid rgba(255,255,255,0.15)',
                      color: '#fff',
                      outline: 'none',
                    }}
                  >
                    {professionals.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, color: '#94A3B8', marginBottom: 4 }}>
                  Data e Horário
                </label>
                <input
                  type="datetime-local"
                  required
                  value={scheduledAt}
                  onChange={e => setScheduledAt(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 8,
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: '#fff',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 8,
                    background: 'transparent',
                    border: '1px solid rgba(255,255,255,0.2)',
                    color: '#94A3B8',
                    cursor: 'pointer',
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  style={{
                    padding: '8px 20px',
                    borderRadius: 8,
                    background: '#E8D8BE',
                    border: 'none',
                    color: '#0F172A',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {isPending ? 'Salvando...' : 'Confirmar Agendamento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
