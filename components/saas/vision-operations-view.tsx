'use client';

import React, { useState } from 'react';
import {
  Plus,
  Search,
  CheckCircle2,
  Clock,
  ArrowRight,
  Phone,
  User,
  Coffee,
  Scissors,
  X,
} from 'lucide-react';
import {
  SaasOperationalData,
  OrderRecord,
  AppointmentRecord,
  ProductRecord,
  ServiceRecord,
  ProfessionalRecord,
} from '@/lib/saas/types';
import { SaasSupportedLocale, formatSaasMoney, formatSaasDateTime, getSaasStrings } from '@/lib/saas/i18n';
import s from './vision-saas.module.css';

interface VisionOperationsViewProps {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
  searchQuery: string;
}

export function VisionOperationsView({
  data,
  locale,
  searchQuery,
}: VisionOperationsViewProps) {
  const { tenant, orders: initialOrders, appointments: initialAppointments, products, services, professionals } = data;
  const t = getSaasStrings(locale);
  const isScheduling = ['barbershop', 'dentist', 'clinic'].includes(tenant.businessType);

  // Estados locais para interatividade no frontend
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>(initialAppointments);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states para novo pedido
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [orderNotes, setOrderNotes] = useState('');

  // Form states para novo agendamento
  const [selectedServiceId, setSelectedServiceId] = useState(services[0]?.id || '');
  const [selectedProfId, setSelectedProfId] = useState(professionals[0]?.id || '');
  const [appointmentTime, setAppointmentTime] = useState('14:30');

  // Avançar pedido no Kanban
  function handleAdvanceOrder(orderId: string) {
    setOrders(prev =>
      prev.map(ord => {
        if (ord.id !== orderId) return ord;
        if (ord.status === 'received') return { ...ord, status: 'preparing' };
        if (ord.status === 'preparing') return { ...ord, status: 'ready' };
        if (ord.status === 'ready') return { ...ord, status: 'completed' };
        return ord;
      })
    );
  }

  // Criar novo pedido
  function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    const prod = products.find(p => p.id === selectedProductId) || products[0];
    const unitPrice = prod?.priceCents || 2000;
    const total = unitPrice * selectedQuantity;

    const newOrder: OrderRecord = {
      id: `ord_${Date.now()}`,
      tenantId: tenant.id,
      orderNumber: orders.length + 101,
      customerName: customerName || 'Cliente Balcão',
      customerPhone: customerPhone || '(11) 99999-0000',
      orderType: 'takeout',
      status: 'received',
      items: [
        {
          name: prod?.name || 'Item do Cardápio',
          quantity: selectedQuantity,
          unitPriceCents: unitPrice,
        },
      ],
      totalCents: total,
      paymentMethod: 'PIX',
      notes: orderNotes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setOrders([newOrder, ...orders]);
    setIsModalOpen(false);
    setCustomerName('');
    setCustomerPhone('');
    setOrderNotes('');
  }

  // Criar novo agendamento
  function handleCreateAppointment(e: React.FormEvent) {
    e.preventDefault();
    const srv = services.find(s => s.id === selectedServiceId) || services[0];
    const prof = professionals.find(p => p.id === selectedProfId) || professionals[0];

    const newApt: AppointmentRecord = {
      id: `apt_${Date.now()}`,
      tenantId: tenant.id,
      professionalId: prof?.id,
      professionalName: prof?.name,
      serviceId: srv?.id,
      serviceName: srv?.name,
      customerName: customerName || 'Cliente VIP',
      customerPhone: customerPhone || '(11) 98888-0000',
      scheduledAt: new Date().toISOString(),
      durationMinutes: srv?.durationMinutes || 45,
      totalPriceCents: srv?.priceCents || 5000,
      status: 'confirmed',
      notes: orderNotes,
    };

    setAppointments([newApt, ...appointments]);
    setIsModalOpen(false);
    setCustomerName('');
    setCustomerPhone('');
  }

  // =========================================================================
  // RENDER: NICHOS DE PEDIDOS (CAFETERIA, RESTAURANTE, BOUTIQUE) -> KANBAN
  // =========================================================================
  if (!isScheduling) {
    const filteredOrders = orders.filter(
      o =>
        o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(o.orderNumber).includes(searchQuery)
    );

    const columns: { id: OrderRecord['status']; label: string }[] = [
      { id: 'received', label: t.orders?.colReceived || '1. Recebidos' },
      { id: 'preparing', label: t.orders?.colPreparing || '2. Em Preparo' },
      { id: 'ready', label: t.orders?.colReady || '3. Pronto / Expedição' },
      { id: 'completed', label: t.orders?.colCompleted || '4. Concluídos' },
    ];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Top Action Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#FFFFFF' }}>
              {tenant.businessType === 'coffee_shop'
                ? t.orders?.nicheCoffee || 'Painel de Comandas & Cafés'
                : tenant.businessType === 'restaurant'
                ? t.orders?.nicheRestaurant || 'Gestão de Cozinha & Salão'
                : t.orders?.nicheBoutique || 'Pedidos & Sacola da Boutique'}
            </h2>
            <p style={{ fontSize: 13, color: 'var(--vision-muted, #A0AEC0)' }}>
              Acompanhe e movimente os pedidos em tempo real.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 18px',
              borderRadius: 14,
              background: 'var(--vision-brand-gradient, linear-gradient(81.62deg, #3182CE 2.25%, #0075FF 79.87%))',
              color: '#FFFFFF',
              border: 'none',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.3)',
            }}
          >
            <Plus size={16} />
            <span>{t.orders?.newOrder || 'Novo Pedido'}</span>
          </button>
        </div>

        {/* 4-Column Vision UI Kanban Board */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(250px, 1fr))',
            gap: 20,
            overflowX: 'auto',
            paddingBottom: 16,
          }}
        >
          {columns.map(col => {
            const colOrders = filteredOrders.filter(o => o.status === col.id);
            return (
              <div
                key={col.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                  background: 'rgba(15, 20, 53, 0.5)',
                  borderRadius: 18,
                  padding: 16,
                  border: '1px solid rgba(226, 232, 240, 0.08)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>{col.label}</span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      background: 'rgba(255, 255, 255, 0.1)',
                      padding: '2px 8px',
                      borderRadius: 9999,
                      color: 'var(--vision-muted, #A0AEC0)',
                    }}
                  >
                    {colOrders.length}
                  </span>
                </div>

                {colOrders.length === 0 ? (
                  <div
                    style={{
                      padding: 24,
                      textAlign: 'center',
                      fontSize: 12,
                      color: 'var(--vision-muted, #A0AEC0)',
                      border: '1px dashed rgba(255, 255, 255, 0.1)',
                      borderRadius: 12,
                    }}
                  >
                    Nenhum pedido nesta etapa
                  </div>
                ) : (
                  colOrders.map(ord => (
                    <div
                      key={ord.id}
                      className={s.cardGlass}
                      style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <span style={{ fontSize: 14, fontWeight: 800, color: '#FFFFFF' }}>
                            #{ord.orderNumber}
                          </span>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#FFFFFF' }}>
                            {ord.customerName}
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: '#01B574',
                            background: 'rgba(1, 181, 116, 0.15)',
                            padding: '2px 6px',
                            borderRadius: 6,
                          }}
                        >
                          {formatSaasMoney(ord.totalCents, tenant.currency, locale)}
                        </span>
                      </div>

                      <div style={{ fontSize: 12, color: 'var(--vision-muted, #A0AEC0)' }}>
                        {ord.items.map(it => `${it.quantity}x ${it.name}`).join(', ')}
                      </div>

                      {ord.notes && (
                        <div style={{ fontSize: 11, color: '#FFB547', background: 'rgba(255, 181, 71, 0.1)', padding: '4px 8px', borderRadius: 6 }}>
                          Obs: {ord.notes}
                        </div>
                      )}

                      {/* Action Button to advance */}
                      {col.id !== 'completed' && (
                        <button
                          type="button"
                          onClick={() => handleAdvanceOrder(ord.id)}
                          style={{
                            marginTop: 4,
                            padding: '8px 12px',
                            borderRadius: 10,
                            background: 'rgba(255, 255, 255, 0.08)',
                            border: '1px solid rgba(255, 255, 255, 0.15)',
                            color: '#FFFFFF',
                            fontSize: 11.5,
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 6,
                            transition: 'background 0.15s ease',
                          }}
                        >
                          <span>
                            {col.id === 'received'
                              ? t.orders?.startPreparing || 'Iniciar Preparo'
                              : col.id === 'preparing'
                              ? t.orders?.readyForDispatch || 'Pronto p/ Entrega'
                              : t.orders?.conclude || 'Concluir'}
                          </span>
                          <ArrowRight size={13} />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>

        {/* Modal: Novo Pedido */}
        {isModalOpen && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.75)',
              backdropFilter: 'blur(10px)',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
          >
            <form
              onSubmit={handleCreateOrder}
              className={s.cardGlass}
              style={{ width: '100%', maxWidth: 460, padding: 28 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#FFFFFF' }}>Novo Pedido</h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{ background: 'transparent', border: 'none', color: '#FFFFFF', cursor: 'pointer' }}
                >
                  <X size={20} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--vision-muted, #A0AEC0)', marginBottom: 6 }}>
                    Nome do Cliente
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: João Ferreira"
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: 'rgba(15, 20, 53, 0.7)',
                      border: '1px solid rgba(226, 232, 240, 0.15)',
                      color: '#FFFFFF',
                      fontSize: 13,
                      outline: 'none',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--vision-muted, #A0AEC0)', marginBottom: 6 }}>
                    Telefone WhatsApp
                  </label>
                  <input
                    type="tel"
                    placeholder="(11) 98765-4321"
                    value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: 'rgba(15, 20, 53, 0.7)',
                      border: '1px solid rgba(226, 232, 240, 0.15)',
                      color: '#FFFFFF',
                      fontSize: 13,
                      outline: 'none',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--vision-muted, #A0AEC0)', marginBottom: 6 }}>
                    Item do Catálogo
                  </label>
                  <select
                    value={selectedProductId}
                    onChange={e => setSelectedProductId(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: '#0F1535',
                      border: '1px solid rgba(226, 232, 240, 0.15)',
                      color: '#FFFFFF',
                      fontSize: 13,
                      outline: 'none',
                    }}
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} - {formatSaasMoney(p.priceCents, tenant.currency, locale)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--vision-muted, #A0AEC0)', marginBottom: 6 }}>
                    Quantidade
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={selectedQuantity}
                    onChange={e => setSelectedQuantity(Number(e.target.value))}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: 'rgba(15, 20, 53, 0.7)',
                      border: '1px solid rgba(226, 232, 240, 0.15)',
                      color: '#FFFFFF',
                      fontSize: 13,
                      outline: 'none',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--vision-muted, #A0AEC0)', marginBottom: 6 }}>
                    Observações
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Leite vegetal, sem açúcar"
                    value={orderNotes}
                    onChange={e => setOrderNotes(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: 'rgba(15, 20, 53, 0.7)',
                      border: '1px solid rgba(226, 232, 240, 0.15)',
                      color: '#FFFFFF',
                      fontSize: 13,
                      outline: 'none',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  style={{
                    marginTop: 10,
                    padding: '12px',
                    borderRadius: 12,
                    background: 'var(--vision-brand-gradient, linear-gradient(81.62deg, #3182CE 2.25%, #0075FF 79.87%))',
                    border: 'none',
                    color: '#FFFFFF',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Confirmar e Enviar para Cozinha
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // RENDER: NICHOS DE AGENDAMENTO (BARBEARIA, DENTISTA, CLÍNICA) -> AGENDA
  // =========================================================================
  const filteredAppointments = appointments.filter(
    a =>
      a.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.serviceName && a.serviceName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Action Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#FFFFFF' }}>
            {tenant.businessType === 'barbershop'
              ? t.scheduling?.nicheBarber || 'Agenda da Barbearia'
              : tenant.businessType === 'dentist'
              ? t.scheduling?.nicheDentist || 'Agenda Odontológica'
              : t.scheduling?.nicheClinic || 'Agenda Médica & Especialidades'}
          </h2>
          <p style={{ fontSize: 13, color: 'var(--vision-muted, #A0AEC0)' }}>
            Controle de horários, profissionais e atendimentos em tempo real.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            borderRadius: 14,
            background: 'var(--vision-brand-gradient, linear-gradient(81.62deg, #3182CE 2.25%, #0075FF 79.87%))',
            color: '#FFFFFF',
            border: 'none',
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.3)',
          }}
        >
          <Plus size={16} />
          <span>{t.scheduling?.newAppointment || 'Novo Agendamento'}</span>
        </button>
      </div>

      {/* Interactive Schedule Table Card */}
      <div className={s.cardGlass}>
        <div style={{ overflowX: 'auto' }}>
          <table className={s.visionTable}>
            <thead>
              <tr>
                <th>Horário & Data</th>
                <th>Cliente</th>
                <th>Serviço / Procedimento</th>
                <th>Profissional</th>
                <th>Valor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--vision-muted, #A0AEC0)' }}>
                    Nenhum agendamento encontrado
                  </td>
                </tr>
              ) : (
                filteredAppointments.map(apt => (
                  <tr key={apt.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: '#FFFFFF' }}>
                        {formatSaasDateTime(apt.scheduledAt, locale, tenant.timezone, true)}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--vision-muted, #A0AEC0)' }}>
                        Duração: {apt.durationMinutes} min
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: '#FFFFFF' }}>{apt.customerName}</div>
                      <div style={{ fontSize: 11, color: 'var(--vision-muted, #A0AEC0)' }}>{apt.customerPhone}</div>
                    </td>
                    <td>
                      <div style={{ color: '#FFFFFF' }}>{apt.serviceName}</div>
                    </td>
                    <td>
                      <div style={{ color: 'var(--vision-muted, #A0AEC0)', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <User size={13} />
                        <span>{apt.professionalName}</span>
                      </div>
                    </td>
                    <td style={{ fontWeight: 700, color: '#01B574' }}>
                      {formatSaasMoney(apt.totalPriceCents, tenant.currency, locale)}
                    </td>
                    <td>
                      <span className={`${s.badgePill} ${s.badgeSuccess}`}>
                        <CheckCircle2 size={12} />
                        <span>{apt.status}</span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Novo Agendamento */}
      {isModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(10px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <form
            onSubmit={handleCreateAppointment}
            className={s.cardGlass}
            style={{ width: '100%', maxWidth: 460, padding: 28 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: '#FFFFFF' }}>Novo Agendamento</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                style={{ background: 'transparent', border: 'none', color: '#FFFFFF', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--vision-muted, #A0AEC0)', marginBottom: 6 }}>
                  Nome do Cliente
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nome completo"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: 'rgba(15, 20, 53, 0.7)',
                    border: '1px solid rgba(226, 232, 240, 0.15)',
                    color: '#FFFFFF',
                    fontSize: 13,
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--vision-muted, #A0AEC0)', marginBottom: 6 }}>
                  Telefone
                </label>
                <input
                  type="tel"
                  placeholder="(11) 99999-9999"
                  value={customerPhone}
                  onChange={e => setCustomerPhone(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: 'rgba(15, 20, 53, 0.7)',
                    border: '1px solid rgba(226, 232, 240, 0.15)',
                    color: '#FFFFFF',
                    fontSize: 13,
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--vision-muted, #A0AEC0)', marginBottom: 6 }}>
                  Serviço / Procedimento
                </label>
                <select
                  value={selectedServiceId}
                  onChange={e => setSelectedServiceId(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: '#0F1535',
                    border: '1px solid rgba(226, 232, 240, 0.15)',
                    color: '#FFFFFF',
                    fontSize: 13,
                    outline: 'none',
                  }}
                >
                  {services.map(srv => (
                    <option key={srv.id} value={srv.id}>
                      {srv.name} ({srv.durationMinutes} min) - {formatSaasMoney(srv.priceCents, tenant.currency, locale)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--vision-muted, #A0AEC0)', marginBottom: 6 }}>
                  Profissional
                </label>
                <select
                  value={selectedProfId}
                  onChange={e => setSelectedProfId(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: '#0F1535',
                    border: '1px solid rgba(226, 232, 240, 0.15)',
                    color: '#FFFFFF',
                    fontSize: 13,
                    outline: 'none',
                  }}
                >
                  {professionals.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} - {p.roleTitle}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                style={{
                  marginTop: 10,
                  padding: '12px',
                  borderRadius: 12,
                  background: 'var(--vision-brand-gradient, linear-gradient(81.62deg, #3182CE 2.25%, #0075FF 79.87%))',
                  border: 'none',
                  color: '#FFFFFF',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Confirmar Agendamento
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
