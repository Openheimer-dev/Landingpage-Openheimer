import { requireUser } from '@/lib/auth/server';
import { Frame, s } from '@/components/project-portal/ui';
import { ClientForm } from '@/components/project-portal/forms';
import { ClientInvitationActions } from '@/components/project-portal/client-invitation-actions';
import { db } from '@/lib/db';
import { clients, invitations } from '@/lib/db/schema';
import { Users, Mail, UserCheck, Clock, AlertTriangle, ShieldCheck, Plus, MessageCircle, Check } from 'lucide-react';

export const metadata = {
  title: 'Gestão de Clientes — Painel Administrativo',
};

function isInvitationExpired(expiresAt: Date | string): boolean {
  return new Date(expiresAt).getTime() < Date.now();
}

export default async function AdminClientesPage() {
  await requireUser(true);
  const database = db();

  const [clientRows, invitationRows] = await Promise.all([
    database.select().from(clients).orderBy(clients.name),
    database.select().from(invitations),
  ]);

  const invitationByClientId = new Map(
    invitationRows.map((inv) => [inv.client_id, inv])
  );

  return (
    <Frame title="Gestão de Clientes" admin>
      <div style={{ display: 'grid', gap: 24 }}>
        {/* Card de Cadastro */}
        <article className={s.card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <Plus size={20} style={{ color: '#14263D' }} />
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Cadastrar novo cliente</h2>
          </div>
          <p style={{ fontSize: 13, color: '#657078', marginBottom: 20 }}>
            Adicione o nome, e-mail e WhatsApp do cliente para habilitar o acesso ao portal e vincular projetos.
          </p>
          <ClientForm />
        </article>

        {/* Lista de Clientes */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Users size={20} style={{ color: '#14263D' }} />
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
              Clientes cadastrados ({clientRows.length})
            </h2>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 16 }}>
          {clientRows.length === 0 ? (
            <article className={s.card}>
              <p style={{ color: '#657078', fontSize: 13, margin: 0 }}>
                Nenhum cliente cadastrado ainda.
              </p>
            </article>
          ) : (
            clientRows.map((client) => {
              const invitation = invitationByClientId.get(client.id);
              const isActivated = Boolean(client.user_id && client.enabled);
              const isExpired = Boolean(invitation && isInvitationExpired(invitation.expires_at));

              let badgeStyle = {
                background: '#f0ede8',
                color: '#5a685f',
                border: '1px solid #14263d20',
              };
              let badgeText = 'Não convidado';
              let badgeIcon = <Mail size={12} />;

              // Diferenciação dos 4 estados de ativação e convite
              if (isActivated || invitation?.status === 'accepted') {
                badgeStyle = {
                  background: '#edf2e9',
                  color: '#2d6a4f',
                  border: '1px solid #2d6a4f30',
                };
                badgeText = 'Conta ativada';
                badgeIcon = <UserCheck size={12} />;
              } else if (invitation) {
                if (isExpired) {
                  badgeStyle = {
                    background: '#fbefeb',
                    color: '#853d34',
                    border: '1px solid #853d3430',
                  };
                  badgeText = 'Convite expirado';
                  badgeIcon = <AlertTriangle size={12} />;
                } else if (invitation.whatsapp_confirmed_at) {
                  badgeStyle = {
                    background: '#edf2e9',
                    color: '#128C7E',
                    border: '1px solid #128C7E30',
                  };
                  badgeText = 'Envio confirmado no WhatsApp';
                  badgeIcon = <Check size={12} />;
                } else if (invitation.whatsapp_opened_at) {
                  badgeStyle = {
                    background: '#e9f0f8',
                    color: '#1e4a7a',
                    border: '1px solid #1e4a7a30',
                  };
                  badgeText = 'WhatsApp aberto';
                  badgeIcon = <MessageCircle size={12} />;
                } else if (invitation.status === 'sent') {
                  badgeStyle = {
                    background: '#e9f0f8',
                    color: '#1e4a7a',
                    border: '1px solid #1e4a7a30',
                  };
                  const dateStr = invitation.sent_at
                    ? new Date(invitation.sent_at).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                      })
                    : '';
                  badgeText = dateStr ? `E-mail enviado em ${dateStr}` : 'E-mail enviado';
                  badgeIcon = <Mail size={12} />;
                } else if (invitation.status === 'failed') {
                  badgeStyle = {
                    background: '#fbefeb',
                    color: '#853d34',
                    border: '1px solid #853d3430',
                  };
                  badgeText = 'Falha no envio';
                  badgeIcon = <AlertTriangle size={12} />;
                } else {
                  badgeStyle = {
                    background: '#fdf5e6',
                    color: '#8a5e12',
                    border: '1px solid #8a5e1230',
                  };
                  badgeText = 'Convite preparado';
                  badgeIcon = <Clock size={12} />;
                }
              }

              return (
                <article
                  key={client.id}
                  className={s.card}
                  style={{
                    padding: '24px 28px',
                    margin: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <div>
                      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#14263D' }}>
                        {client.name}
                      </h3>
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 4 }}>
                        <span style={{ fontSize: 12, color: '#657078' }}>{client.email}</span>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 11,
                            color: '#14263D',
                            fontWeight: 600,
                            background: 'rgba(20, 38, 61, 0.06)',
                            padding: '2px 8px',
                            borderRadius: 6,
                          }}
                          title={`País: ${client.country_code || 'BR'} | Idioma: ${(client.preferred_locale || 'pt-br').toUpperCase()}`}
                        >
                          {client.country_code || 'BR'} • {(client.preferred_locale || 'pt-br').toUpperCase()}
                        </span>
                        {client.phone ? (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              fontSize: 11,
                              color: '#128C7E',
                              fontWeight: 600,
                              background: 'rgba(18, 140, 126, 0.08)',
                              padding: '2px 8px',
                              borderRadius: 6,
                            }}
                            title={client.whatsapp_consent ? 'Consentimento WhatsApp registrado' : 'Consentimento pendente'}
                          >
                            <MessageCircle size={11} />
                            {client.phone}
                          </span>
                        ) : (
                          <span style={{ fontSize: 11, color: '#8A97A5', fontStyle: 'italic' }}>
                            (Sem WhatsApp cadastrado)
                          </span>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '5px 11px',
                          borderRadius: 20,
                          fontSize: 11,
                          fontWeight: 600,
                          ...badgeStyle,
                        }}
                      >
                        {badgeIcon}
                        {badgeText}
                      </span>
                    </div>
                  </div>

                  {/* Ações de convite e ativação */}
                  {client.enabled && (
                    <ClientInvitationActions
                      clientId={client.id}
                      clientName={client.name}
                      clientCountry={client.country_code}
                      clientLocale={client.preferred_locale}
                      clientPhone={client.phone}
                      clientConsent={client.whatsapp_consent}
                      isActivated={isActivated}
                      hasInvitation={Boolean(invitation)}
                      invitationStatus={invitation?.status}
                      lastSentAt={invitation?.sent_at?.toISOString()}
                      whatsappOpenedAt={invitation?.whatsapp_opened_at?.toISOString()}
                      whatsappConfirmedAt={invitation?.whatsapp_confirmed_at?.toISOString()}
                    />
                  )}

                  {!client.enabled && (
                    <p style={{ fontSize: 11, color: '#853d34', margin: 0 }}>
                      Acesso deste cliente está desabilitado. Habilite abaixo para enviar convite.
                    </p>
                  )}

                  <details style={{ marginTop: 8 }}>
                    <summary
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#14263D',
                        cursor: 'pointer',
                        padding: '6px 0',
                      }}
                    >
                      Editar dados do cliente e permissão de acesso
                    </summary>
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #14263D15' }}>
                      <ClientForm client={client} />
                    </div>
                  </details>
                </article>
              );
            })
          )}
        </div>
      </div>
    </Frame>
  );
}
