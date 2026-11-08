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
    if (!customerName || !customerPhone) return;

    const itemsToSubmit = Object.entries(selectedItems).map(([pId, qty]) => {
      const prod = products.find(p => p.id === pId);
      return {
        name: prod?.name || 'Item',
        quantity: qty,
        unitPriceCents: prod?.priceCents || 0,
      };
    });

    if (itemsToSubmit.length === 0) {
      alert('Selecione pelo menos 1 item para o pedido.');
      return;
    }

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
              background: 'rgba(232, 216, 190, 0.1)',
              border: '1px solid rgba(232, 216, 190, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--saas-accent, #E8D8BE)',
            }}
          >
            {nicheIcon}
          </div>
          <div>
            <h2 className={s.sectionTitle}>{nicheTitle}</h2>
            <p style={{ fontSize: 13, color: '#94A3B8', marginTop: 2 }}>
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
              background: 'var(--saas-accent, #E8D8BE)',
              color: '#0F172A',
              fontWeight: 700,
              fontSize: 13,
              border: 'none',
              cursor: 'pointer',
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
                background: 'rgba(245, 158, 11, 0.2)',
                color: '#FBBF24',
                padding: '2px 8px',
                borderRadius: 9999,
                fontSize: 11,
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
                  <span style={{ fontSize: 11, color: '#94A3B8' }}>{formatDate(order.createdAt)}</span>
                </div>
                <div className={s.orderCust}>{order.customerName}</div>
                {order.orderType === 'dine_in' && order.tableNumber && (
                  <div style={{ fontSize: 11, color: '#38BDF8', fontWeight: 600 }}>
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
                <div style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF', marginTop: 4 }}>
                  {formatMoney(order.totalCents, currency)}
                </div>
                {order.notes && (
                  <div style={{ fontSize: 11, color: '#94A3B8', fontStyle: 'italic' }}>
                    &ldquo;{order.notes}&rdquo;
                  </div>
                )}
                <div className={s.orderActions}>
                  <button
                    disabled={isPending}
                    onClick={() => handleStatusChange(order.id, 'preparing')}
                    className={`${s.btnSmall} ${s.btnAdvance}`}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                  >
                    Iniciar <ArrowRight size={13} />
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

        {/* Coluna 2: Preparando */}
        <div className={s.kanbanCol}>
          <div className={s.kanbanColTitle}>
            <span>2. Em Preparo</span>
            <span
              style={{
                background: 'rgba(56, 189, 248, 0.2)',
                color: '#38BDF8',
                padding: '2px 8px',
                borderRadius: 9999,
                fontSize: 11,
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
              <div key={order.id} className={s.orderCard} style={{ borderColor: 'rgba(56, 189, 248, 0.3)' }}>
                <div className={s.orderHead}>
                  <span className={s.orderNumber}>#{order.orderNumber || 'PED'}</span>
                  <span style={{ fontSize: 11, color: '#94A3B8' }}>{formatDate(order.createdAt)}</span>
                </div>
                <div className={s.orderCust}>{order.customerName}</div>
                {order.orderType === 'dine_in' && order.tableNumber && (
                  <div style={{ fontSize: 11, color: '#38BDF8', fontWeight: 600 }}>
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
                <div style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF', marginTop: 4 }}>
                  {formatMoney(order.totalCents, currency)}
                </div>
                <div className={s.orderActions}>
                  <button
                    disabled={isPending}
                    onClick={() => handleStatusChange(order.id, 'ready')}
                    className={`${s.btnSmall} ${s.btnAdvance}`}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                  >
                    Pronto <Check size={13} />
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

        {/* Coluna 3: Prontos */}
        <div className={s.kanbanCol}>
          <div className={s.kanbanColTitle}>
            <span>3. Prontos para Retirada</span>
            <span
              style={{
                background: 'rgba(52, 211, 153, 0.2)',
                color: '#34D399',
                padding: '2px 8px',
                borderRadius: 9999,
                fontSize: 11,
              }}
            >
              {readyOrders.length}
            </span>
          </div>

          {readyOrders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 12px', color: '#64748B', fontSize: 13 }}>
              Nenhum pronto aguardando
            </div>
          ) : (
            readyOrders.map(order => (
              <div key={order.id} className={s.orderCard} style={{ borderColor: 'rgba(52, 211, 153, 0.3)' }}>
                <div className={s.orderHead}>
                  <span className={s.orderNumber}>#{order.orderNumber || 'PED'}</span>
                  <span style={{ fontSize: 11, color: '#94A3B8' }}>{formatDate(order.createdAt)}</span>
                </div>
                <div className={s.orderCust}>{order.customerName}</div>
                {order.orderType === 'dine_in' && order.tableNumber && (
                  <div style={{ fontSize: 11, color: '#38BDF8', fontWeight: 600 }}>
                    🍽️ {order.tableNumber}
                  </div>
                )}
                <div style={{ fontSize: 13, fontWeight: 700, color: '#34D399', marginTop: 4 }}>
                  {formatMoney(order.totalCents, currency)}
                </div>
                <div className={s.orderActions}>
                  <button
                    disabled={isPending}
                    onClick={() => handleStatusChange(order.id, 'completed')}
                    className={`${s.btnSmall} ${s.btnAdvance}`}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                  >
                    Concluir Entrega <Check size={13} />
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
                background: 'rgba(148, 163, 184, 0.2)',
                color: '#94A3B8',
                padding: '2px 8px',
                borderRadius: 9999,
                fontSize: 11,
              }}
            >
              {completedOrders.length}
            </span>
          </div>

          {completedOrders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 12px', color: '#64748B', fontSize: 13 }}>
              Histórico recente vazio
            </div>
          ) : (
            completedOrders.slice(0, 5).map(order => (
              <div key={order.id} className={s.orderCard} style={{ opacity: 0.85 }}>
                <div className={s.orderHead}>
                  <span className={s.orderNumber}>#{order.orderNumber || 'PED'}</span>
                  <span style={{ fontSize: 11, color: '#34D399', fontWeight: 600 }}>Entregue ✓</span>
                </div>
                <div className={s.orderCust}>{order.customerName}</div>
                <div style={{ fontSize: 12, color: '#94A3B8' }}>
                  {formatMoney(order.totalCents, currency)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Catálogo de Produtos e Cardápio */}
      <div className={s.saasPanel}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#FFFFFF' }}>
              Catálogo de Produtos & Opções
            </h3>
            <p style={{ fontSize: 13, color: '#94A3B8', marginTop: 2 }}>
              Itens disponíveis para pedidos, com variações e adicionais específicos do nicho.
            </p>
          </div>
          <span className={s.badge} style={{ background: 'rgba(232, 216, 190, 0.1)', color: '#E8D8BE' }}>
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
                background: 'rgba(15, 29, 46, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: 14,
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      color: 'var(--saas-accent, #E8D8BE)',
                      background: 'rgba(232, 216, 190, 0.1)',
                      padding: '2px 8px',
                      borderRadius: 6,
                    }}
                  >
                    {prod.category || 'Geral'}
                  </span>
                  <span style={{ fontSize: 11, color: '#34D399', fontWeight: 600 }}>Ativo</span>
                </div>
                <h4 style={{ fontSize: 15, fontWeight: 700, color: '#FFFFFF', marginBottom: 4 }}>
                  {prod.name}
                </h4>
                <p style={{ fontSize: 12, color: '#94A3B8', lineHeight: 1.4, marginBottom: 12 }}>
                  {prod.description}
                </p>

                {prod.options && prod.options.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
                    {prod.options.map((opt, i) => (
                      <span
                        key={i}
                        style={{
                          fontSize: 10,
                          background: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#CBD5E1',
                          padding: '2px 6px',
                          borderRadius: 4,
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
                  borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                }}
              >
                <span style={{ fontSize: 16, fontWeight: 700, color: '#FFFFFF' }}>
                  {formatMoney(prod.priceCents, currency)}
                </span>
                <span style={{ fontSize: 11, color: '#64748B' }}>{prod.sku}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal: Novo Pedido */}
      {showNewModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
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
              background: '#0F1D2E',
              border: '1px solid rgba(232, 216, 190, 0.3)',
              borderRadius: 20,
              padding: 28,
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: '#FFFFFF' }}>Registrar Novo Pedido</h3>
              <button
                onClick={() => setShowNewModal(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateOrder}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#CBD5E1', marginBottom: 6 }}>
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
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#FFFFFF',
                    outline: 'none',
                    fontSize: 14,
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#CBD5E1', marginBottom: 6 }}>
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
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#FFFFFF',
                      outline: 'none',
                      fontSize: 14,
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#CBD5E1', marginBottom: 6 }}>
                    Tipo de Entrega
                  </label>
                  <select
                    value={orderType}
                    onChange={e => setOrderType(e.target.value as any)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 10,
                      background: '#14263D',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#FFFFFF',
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
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#CBD5E1', marginBottom: 6 }}>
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
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#FFFFFF',
                      outline: 'none',
                      fontSize: 14,
                    }}
                  />
                </div>
              )}

              {/* Seleção de Produtos */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#CBD5E1', marginBottom: 6 }}>
                  Itens do Pedido *
                </label>
                <div
                  style={{
                    maxHeight: 180,
                    overflowY: 'auto',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: 10,
                    background: 'rgba(0, 0, 0, 0.2)',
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
                          borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#FFFFFF' }}>{prod.name}</div>
                          <div style={{ fontSize: 11, color: '#94A3B8' }}>{formatMoney(prod.priceCents, currency)}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(prod.id, -1)}
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: 6,
                              background: 'rgba(255, 255, 255, 0.1)',
                              border: 'none',
                              color: '#FFFFFF',
                              cursor: 'pointer',
                            }}
                          >
                            -
                          </button>
                          <span style={{ fontSize: 13, fontWeight: 700, minWidth: 20, textAlign: 'center' }}>{qty}</span>
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(prod.id, 1)}
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: 6,
                              background: 'var(--saas-accent, #E8D8BE)',
                              border: 'none',
                              color: '#0F172A',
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
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#CBD5E1', marginBottom: 6 }}>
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
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#FFFFFF',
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
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#CBD5E1',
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
                    background: 'var(--saas-accent, #E8D8BE)',
                    border: 'none',
                    color: '#0F172A',
                    fontWeight: 700,
                    cursor: 'pointer',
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
