'use client';

import React, { useState, useTransition } from 'react';
import {
  ShoppingBag,
  Coffee,
  Utensils,
  Shirt,
  Check,
  X,
  Plus,
  Clock,
  ArrowRight,
  Package,
  AlertCircle,
} from 'lucide-react';
import {
  OrderRecord,
  ProductRecord,
  BusinessNiche,
} from '@/lib/saas/types';
import {
  updateOrderStatusAction,
  createOrderAction,
} from '@/lib/saas/service';
import s from './saas.module.css';

interface SaasOrdersViewProps {
  tenantId: string;
  niche: BusinessNiche;
  currency: string;
  orders: OrderRecord[];
  products: ProductRecord[];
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
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function SaasOrdersView({
  tenantId,
  niche,
  currency,
  orders: initialOrders,
  products,
}: SaasOrdersViewProps) {
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [showNewModal, setShowNewModal] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Form states for new order
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderType, setOrderType] = useState<OrderRecord['orderType']>(
    niche === 'restaurant' ? 'dine_in' : 'takeout'
  );
  const [tableNumber, setTableNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedItems, setSelectedItems] = useState<{ [productId: string]: number }>({});

  const nicheTitle =
    niche === 'coffee_shop'
      ? 'Painel de Comandas & Cafés'
      : niche === 'restaurant'
      ? 'Gestão de Cozinha & Salão'
      : 'Pedidos & Sacola da Boutique';

  const nicheIcon =
    niche === 'coffee_shop' ? (
      <Coffee size={20} />
    ) : niche === 'restaurant' ? (
      <Utensils size={20} />
    ) : (
      <Shirt size={20} />
    );

  const receivedOrders = orders.filter(o => o.status === 'received');
  const preparingOrders = orders.filter(o => o.status === 'preparing');
  const readyOrders = orders.filter(o => o.status === 'ready');
  const completedOrders = orders.filter(o => o.status === 'completed');

  async function handleStatusChange(orderId: string, newStatus: OrderRecord['status']) {
    startTransition(async () => {
      try {
        await updateOrderStatusAction({
          tenantId,
          orderId,
          newStatus,
        });
        setOrders(prev =>
          prev.map(o => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
      } catch (err) {
        alert('Não foi possível atualizar o pedido.');
      }
    });
  }

  function handleQuantityChange(productId: string, delta: number) {
    setSelectedItems(prev => {
      const current = prev[productId] || 0;
      const updated = Math.max(0, current + delta);
      if (updated === 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: updated };
    });
  }

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      alert('Preencha os dados do cliente.');
      return;
    }

    const itemEntries = Object.entries(selectedItems);
    if (itemEntries.length === 0) {
      alert('Selecione ao menos um produto no pedido.');
      return;
    }

    const itemsToSubmit = itemEntries.map(([pId, qty]) => {
      const p = products.find(prod => prod.id === pId);
      return {
        productId: pId,
        name: p?.name || 'Item',
        quantity: qty,
        unitPriceCents: p?.priceCents || 0,
      };
    });

    startTransition(async () => {
      try {
        await createOrderAction({
          tenantId,
          customerName,
          customerPhone,
          orderType,
          tableNumber: orderType === 'dine_in' ? tableNumber : undefined,
          items: itemsToSubmit,
          notes,
        });

        const newTotal = itemsToSubmit.reduce(
          (acc, cur) => acc + cur.unitPriceCents * cur.quantity,
          0
        );

        const localNewOrder: OrderRecord = {
          id: 'temp-' + Date.now(),
          tenantId,
          orderNumber: orders.length + 1,
          customerName,
          customerPhone,
          orderType,
          tableNumber: orderType === 'dine_in' ? tableNumber : null,
          status: 'received',
          items: itemsToSubmit,
          totalCents: newTotal,
          paymentMethod: 'pix',
          notes,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        setOrders(prev => [localNewOrder, ...prev]);
        setShowNewModal(false);
        setCustomerName('');
        setCustomerPhone('');
        setTableNumber('');
        setNotes('');
        setSelectedItems({});
      } catch (err) {
        alert('Erro ao registrar novo pedido.');
      }
    });
  }

  return (
    <div>
      {/* Top Header */}
      <div className={s.sectionHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: 'rgba(20, 38, 61, 0.06)',
              border: '1px solid rgba(20, 38, 61, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--saas-brand-primary, #14263D)',
            }}
          >
            {nicheIcon}
          </div>
          <div>
            <h2 className={s.sectionTitle}>{nicheTitle}</h2>
            <p style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>
              Fluxo kanban em tempo real: recebimento, cozinha/separação, expedição e conclusão.
            </p>
          </div>
        </div>

        <div className={s.sectionActions}>
          <button
            onClick={() => setShowNewModal(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 18px',
              borderRadius: 10,
              background: 'var(--saas-brand-primary, #14263D)',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: 13,
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(20, 38, 61, 0.15)',
              transition: 'all 0.2s ease',
            }}
          >
            <Plus size={16} />
            Novo Pedido
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className={s.kanbanGrid} style={{ marginBottom: 36 }}>
        {/* Coluna 1: Recebidos */}
        <div className={s.kanbanCol}>
          <div className={s.kanbanColTitle}>
            <span>1. Recebidos</span>
            <span
              style={{
                background: '#FEF3C7',
                color: '#D97706',
                padding: '2px 8px',
                borderRadius: 9999,
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {receivedOrders.length}
            </span>
          </div>

          {receivedOrders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 12px', color: '#64748B', fontSize: 13 }}>
              Nenhum pedido novo
            </div>
          ) : (
            receivedOrders.map(order => (
              <div key={order.id} className={s.orderCard}>
                <div className={s.orderHead}>
                  <span className={s.orderNumber}>#{order.orderNumber || 'PED'}</span>
                  <span style={{ fontSize: 11, color: '#64748B' }}>{formatDate(order.createdAt)}</span>
                </div>
                <div className={s.orderCust}>{order.customerName}</div>
                {order.orderType === 'dine_in' && order.tableNumber && (
                  <div style={{ fontSize: 11, color: '#0284C7', fontWeight: 600 }}>
                    🍽️ {order.tableNumber}
                  </div>
                )}
                {order.items && order.items.length > 0 && (
                  <div className={s.orderItems}>
                    {order.items.map((it, idx) => (
                      <div key={idx}>
                        {it.quantity}x {it.name}
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginTop: 4 }}>
                  {formatMoney(order.totalCents, currency)}
                </div>
                {order.notes && (
                  <div style={{ fontSize: 11, color: '#64748B', fontStyle: 'italic' }}>
                    &ldquo;{order.notes}&rdquo;
                  </div>
                )}
                <div className={s.orderActions}>
                  <button
                    disabled={isPending}
                    onClick={() => handleStatusChange(order.id, 'preparing')}
                    className={`${s.btnSmall} ${s.btnAdvance}`}
                  >
                    <span>Iniciar Preparo</span>
                    <ArrowRight size={13} />
                  </button>
                  <button
                    disabled={isPending}
                    onClick={() => handleStatusChange(order.id, 'cancelled')}
                    className={`${s.btnSmall} ${s.btnCancel}`}
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Coluna 2: Em Preparo */}
        <div className={s.kanbanCol}>
          <div className={s.kanbanColTitle}>
            <span>2. Em Preparo</span>
            <span
              style={{
                background: '#E0F2FE',
                color: '#0284C7',
                padding: '2px 8px',
                borderRadius: 9999,
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {preparingOrders.length}
            </span>
          </div>

          {preparingOrders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 12px', color: '#64748B', fontSize: 13 }}>
              Cozinha livre
            </div>
          ) : (
            preparingOrders.map(order => (
              <div key={order.id} className={s.orderCard}>
                <div className={s.orderHead}>
                  <span className={s.orderNumber}>#{order.orderNumber || 'PED'}</span>
                  <span style={{ fontSize: 11, color: '#64748B' }}>{formatDate(order.createdAt)}</span>
                </div>
                <div className={s.orderCust}>{order.customerName}</div>
                {order.items && order.items.length > 0 && (
                  <div className={s.orderItems}>
                    {order.items.map((it, idx) => (
                      <div key={idx}>
                        {it.quantity}x {it.name}
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginTop: 4 }}>
                  {formatMoney(order.totalCents, currency)}
                </div>
                <div className={s.orderActions}>
                  <button
                    disabled={isPending}
                    onClick={() => handleStatusChange(order.id, 'ready')}
                    className={`${s.btnSmall} ${s.btnAdvance}`}
                  >
                    <span>Pronto p/ Entrega</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Coluna 3: Pronto / Expedição */}
        <div className={s.kanbanCol}>
          <div className={s.kanbanColTitle}>
            <span>3. Pronto / Expedição</span>
            <span
              style={{
                background: '#D1FAE5',
                color: '#059669',
                padding: '2px 8px',
                borderRadius: 9999,
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {readyOrders.length}
            </span>
          </div>

          {readyOrders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 12px', color: '#64748B', fontSize: 13 }}>
              Nenhum pedido aguardando entrega
            </div>
          ) : (
            readyOrders.map(order => (
              <div key={order.id} className={s.orderCard}>
                <div className={s.orderHead}>
                  <span className={s.orderNumber}>#{order.orderNumber || 'PED'}</span>
                  <span style={{ fontSize: 11, color: '#64748B' }}>{formatDate(order.createdAt)}</span>
                </div>
                <div className={s.orderCust}>{order.customerName}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginTop: 4 }}>
                  {formatMoney(order.totalCents, currency)}
                </div>
                <div className={s.orderActions}>
                  <button
                    disabled={isPending}
                    onClick={() => handleStatusChange(order.id, 'completed')}
                    className={`${s.btnSmall} ${s.btnAdvance}`}
                  >
                    <Check size={13} />
                    <span>Concluir</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Coluna 4: Concluídos */}
        <div className={s.kanbanCol}>
          <div className={s.kanbanColTitle}>
            <span>4. Concluídos</span>
            <span
              style={{
                background: '#F1F5F9',
                color: '#64748B',
                padding: '2px 8px',
                borderRadius: 9999,
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {completedOrders.length}
            </span>
          </div>

          {completedOrders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 12px', color: '#64748B', fontSize: 13 }}>
              Sem histórico recente
            </div>
          ) : (
            completedOrders.slice(0, 5).map(order => (
              <div key={order.id} className={s.orderCard} style={{ opacity: 0.85 }}>
                <div className={s.orderHead}>
                  <span className={s.orderNumber}>#{order.orderNumber}</span>
                  <span style={{ fontSize: 11, color: '#64748B' }}>{formatDate(order.createdAt)}</span>
                </div>
                <div className={s.orderCust}>{order.customerName}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#059669', marginTop: 4 }}>
                  {formatMoney(order.totalCents, currency)} • Pago
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Catálogo de Produtos e Cardápio (Light Premium) */}
      <div className={s.saasPanel}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#0F172A' }}>
              Catálogo de Produtos & Opções
            </h3>
            <p style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>
              Itens disponíveis para pedidos, com variações e adicionais específicos do nicho.
            </p>
          </div>
          <span
            style={{
              background: '#F1F5F9',
              color: '#334155',
              padding: '4px 10px',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {products.length} itens cadastrados
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: 16,
          }}
        >
          {products.map(prod => (
            <div
              key={prod.id}
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 14,
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 2px 6px rgba(20, 38, 61, 0.03)',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      color: 'var(--saas-brand-primary, #14263D)',
                      background: '#F1F5F9',
                      padding: '2px 8px',
                      borderRadius: 6,
                    }}
                  >
                    {prod.category || 'Geral'}
                  </span>
                  <span style={{ fontSize: 11, color: '#059669', fontWeight: 600 }}>Ativo</span>
                </div>
                <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>
                  {prod.name}
                </h4>
                <p style={{ fontSize: 12, color: '#64748B', lineHeight: 1.4, marginBottom: 12 }}>
                  {prod.description}
                </p>

                {prod.options && prod.options.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
                    {prod.options.map((opt, i) => (
                      <span
                        key={i}
                        style={{
                          fontSize: 10,
                          background: '#F8FAFC',
                          border: '1px solid #CBD5E1',
                          color: '#475569',
                          padding: '2px 6px',
                          borderRadius: 4,
                          fontWeight: 500,
                        }}
                      >
                        {opt}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 10,
                  borderTop: '1px solid #F1F5F9',
                }}
              >
                <span style={{ fontSize: 16, fontWeight: 700, color: '#0F172A' }}>
                  {formatMoney(prod.priceCents, currency)}
                </span>
                <span style={{ fontSize: 11, color: '#94A3B8' }}>{prod.sku}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal: Novo Pedido (Light Premium) */}
      {showNewModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            style={{
              maxWidth: 580,
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: 20,
              padding: 28,
              boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: '#0F172A' }}>Registrar Novo Pedido</h3>
              <button
                onClick={() => setShowNewModal(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer',
                  padding: 4,
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateOrder}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                  Nome do Cliente *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Carlos Eduardo"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: '#F8FAFC',
                    border: '1px solid #CBD5E1',
                    color: '#0F172A',
                    outline: 'none',
                    fontSize: 14,
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                    WhatsApp / Telefone *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+55 11 99999-9999"
                    value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 10,
                      background: '#F8FAFC',
                      border: '1px solid #CBD5E1',
                      color: '#0F172A',
                      outline: 'none',
                      fontSize: 14,
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                    Tipo de Entrega
                  </label>
                  <select
                    value={orderType}
                    onChange={e => setOrderType(e.target.value as any)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 10,
                      background: '#F8FAFC',
                      border: '1px solid #CBD5E1',
                      color: '#0F172A',
                      outline: 'none',
                      fontSize: 14,
                    }}
                  >
                    <option value="takeout">Retirada / Balcão</option>
                    <option value="dine_in">Consumo no Local / Mesa</option>
                    <option value="delivery">Entrega / Delivery</option>
                  </select>
                </div>
              </div>

              {orderType === 'dine_in' && (
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                    Número da Mesa / Identificador
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Mesa 05"
                    value={tableNumber}
                    onChange={e => setTableNumber(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 10,
                      background: '#F8FAFC',
                      border: '1px solid #CBD5E1',
                      color: '#0F172A',
                      outline: 'none',
                      fontSize: 14,
                    }}
                  />
                </div>
              )}

              {/* Seleção de Produtos */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                  Itens do Pedido *
                </label>
                <div
                  style={{
                    maxHeight: 180,
                    overflowY: 'auto',
                    border: '1px solid #CBD5E1',
                    borderRadius: 10,
                    background: '#F8FAFC',
                    padding: 8,
                  }}
                >
                  {products.map(prod => {
                    const qty = selectedItems[prod.id] || 0;
                    return (
                      <div
                        key={prod.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '8px 10px',
                          borderBottom: '1px solid #E2E8F0',
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{prod.name}</div>
                          <div style={{ fontSize: 11, color: '#64748B' }}>{formatMoney(prod.priceCents, currency)}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(prod.id, -1)}
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: 6,
                              background: '#E2E8F0',
                              border: 'none',
                              color: '#334155',
                              cursor: 'pointer',
                              fontWeight: 700,
                            }}
                          >
                            -
                          </button>
                          <span style={{ fontSize: 13, fontWeight: 700, minWidth: 20, textAlign: 'center', color: '#0F172A' }}>{qty}</span>
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(prod.id, 1)}
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: 6,
                              background: 'var(--saas-brand-primary, #14263D)',
                              border: 'none',
                              color: '#FFFFFF',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                  Observações de Preparo / Entrega
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex: Leite vegetal, sem cebola, embrulho para presente..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: '#F8FAFC',
                    border: '1px solid #CBD5E1',
                    color: '#0F172A',
                    outline: 'none',
                    fontSize: 14,
                    resize: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  style={{
                    flex: 1,
                    padding: 12,
                    borderRadius: 10,
                    background: '#F1F5F9',
                    border: '1px solid #CBD5E1',
                    color: '#475569',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  style={{
                    flex: 1,
                    padding: 12,
                    borderRadius: 10,
                    background: 'var(--saas-brand-primary, #14263D)',
                    border: 'none',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(20, 38, 61, 0.15)',
                  }}
                >
                  {isPending ? 'Criando...' : 'Lançar Pedido'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
