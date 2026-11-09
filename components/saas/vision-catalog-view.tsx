'use client';

import React, { useState } from 'react';
import { Plus, CheckCircle2, AlertCircle, Edit2, X, Package } from 'lucide-react';
import { SaasOperationalData, ProductRecord, ServiceRecord } from '@/lib/saas/types';
import { SaasSupportedLocale, formatSaasMoney } from '@/lib/saas/i18n';
import s from './vision-saas.module.css';

interface VisionCatalogViewProps {
  data: SaasOperationalData;
  locale: SaasSupportedLocale;
  searchQuery: string;
}

export function VisionCatalogView({
  data,
  locale,
  searchQuery,
}: VisionCatalogViewProps) {
  const { tenant, products: initialProducts, services: initialServices } = data;
  const isScheduling = ['barbershop', 'dentist', 'clinic'].includes(tenant.businessType);

  const [products, setProducts] = useState<ProductRecord[]>(initialProducts);
  const [services, setServices] = useState<ServiceRecord[]>(initialServices);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [itemPrice, setItemPrice] = useState(2500);
  const [itemDesc, setItemDesc] = useState('');

  function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    if (isScheduling) {
      const newSrv: ServiceRecord = {
        id: `srv_${Date.now()}`,
        tenantId: tenant.id,
        name: itemName,
        description: itemDesc,
        category: itemCategory || 'Geral',
        priceCents: itemPrice,
        durationMinutes: 45,
        bufferMinutes: 10,
        active: true,
      };
      setServices([newSrv, ...services]);
    } else {
      const newProd: ProductRecord = {
        id: `prd_${Date.now()}`,
        tenantId: tenant.id,
        name: itemName,
        description: itemDesc,
        category: itemCategory || 'Geral',
        priceCents: itemPrice,
        sku: `SKU-${Date.now().toString().slice(-4)}`,
        isAvailable: true,
        options: [],
      };
      setProducts([newProd, ...products]);
    }
    setIsModalOpen(false);
    setItemName('');
    setItemCategory('');
    setItemDesc('');
  }

  const filteredItems = isScheduling
    ? services.filter(
        s =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : products.filter(
        p =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
      );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Action Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#FFFFFF' }}>
            {isScheduling ? 'Catálogo de Serviços & Procedimentos' : 'Cardápio & Catálogo de Produtos'}
          </h2>
          <p style={{ fontSize: 13, color: 'var(--vision-muted, #A0AEC0)' }}>
            Gerenciamento de preços, categorias e disponibilidade no estilo Vision UI Tables.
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
          <span>{isScheduling ? 'Novo Serviço' : 'Novo Produto'}</span>
        </button>
      </div>

      {/* Vision UI Tables Screen (Node 580:3399) */}
      <div className={s.cardGlass}>
        <div style={{ overflowX: 'auto' }}>
          <table className={s.visionTable}>
            <thead>
              <tr>
                <th>Item / Descrição</th>
                <th>Categoria</th>
                <th>Preço</th>
                <th>{isScheduling ? 'Duração' : 'Variações'}</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--vision-muted, #A0AEC0)' }}>
                    Nenhum item localizado no catálogo
                  </td>
                </tr>
              ) : (
                filteredItems.map(item => {
                  const isSrv = 'durationMinutes' in item;
                  const price = item.priceCents;
                  const active = isSrv ? item.active : item.isAvailable;

                  return (
                    <tr key={item.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 10,
                              background: 'rgba(255, 255, 255, 0.08)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'var(--vision-brand-accent, #0075FF)',
                              flexShrink: 0,
                            }}
                          >
                            <Package size={18} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, color: '#FFFFFF' }}>{item.name}</div>
                            <div style={{ fontSize: 11, color: 'var(--vision-muted, #A0AEC0)', maxWidth: 280, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {item.description}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: 12, color: 'var(--vision-muted, #A0AEC0)' }}>
                          {item.category}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700, color: '#FFFFFF' }}>
                        {formatSaasMoney(price, tenant.currency, locale)}
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--vision-muted, #A0AEC0)' }}>
                        {isSrv ? `${(item as ServiceRecord).durationMinutes} min` : `${(item as ProductRecord).options.length || 'Padrão'} opções`}
                      </td>
                      <td>
                        {active ? (
                          <span className={`${s.badgePill} ${s.badgeSuccess}`}>
                            <CheckCircle2 size={12} />
                            <span>Ativo</span>
                          </span>
                        ) : (
                          <span className={`${s.badgePill} ${s.badgeDanger}`}>
                            <AlertCircle size={12} />
                            <span>Esgotado</span>
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--vision-muted, #A0AEC0)',
                            cursor: 'pointer',
                            padding: 6,
                          }}
                          title="Editar item"
                        >
                          <Edit2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Novo Item */}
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
            onSubmit={handleAddItem}
            className={s.cardGlass}
            style={{ width: '100%', maxWidth: 460, padding: 28 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: '#FFFFFF' }}>
                {isScheduling ? 'Adicionar Novo Serviço' : 'Adicionar Novo Produto'}
              </h3>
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
                  Nome do Item
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Espresso Especial Mantiqueira"
                  value={itemName}
                  onChange={e => setItemName(e.target.value)}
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
                  Categoria
                </label>
                <input
                  type="text"
                  placeholder="Ex: Cafés Quentes / Bebidas"
                  value={itemCategory}
                  onChange={e => setItemCategory(e.target.value)}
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
                  Preço em Centavos (ex: 2500 para R$ 25,00)
                </label>
                <input
                  type="number"
                  required
                  value={itemPrice}
                  onChange={e => setItemPrice(Number(e.target.value))}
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
                  Descrição
                </label>
                <input
                  type="text"
                  placeholder="Detalhes sobre preparo, ingredientes ou vantagens..."
                  value={itemDesc}
                  onChange={e => setItemDesc(e.target.value)}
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
                Salvar no Catálogo
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
