'use client';

import { useState, useTransition, useEffect, useRef } from 'react';
import { COUNTRIES, getCountryInfo } from '@/lib/whatsapp/countries';
import { validateAndFormatPhone, buildPersonalizedWhatsAppMessage } from '@/lib/whatsapp/phone';
import {
  sendClientInvitation,
  generateClientActivationLink,
  updateClientWhatsAppPhone,
  prepareWhatsAppInvitation,
  confirmWhatsAppSent,
} from '@/lib/projects/invitations';
import {
  Send,
  Check,
  Copy,
  AlertCircle,
  RefreshCw,
  Link as LinkIcon,
  MessageCircle,
  ExternalLink,
  ShieldAlert,
  Phone,
  X,
  Edit2,
  CheckCircle2,
} from 'lucide-react';

interface ClientInvitationActionsProps {
  clientId: string;
  clientName: string;
  clientCountry?: string;
  clientLocale?: string;
  clientPhone?: string | null;
  clientConsent?: boolean;
  isActivated: boolean;
  hasInvitation: boolean;
  invitationStatus?: string;
  lastSentAt?: string | null;
  whatsappOpenedAt?: string | null;
  whatsappConfirmedAt?: string | null;
}

function applyPhoneMask(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function ClientInvitationActions({
  clientId,
  clientName,
  clientCountry = 'BR',
  clientLocale = 'pt-br',
  clientPhone,
  clientConsent = false,
  isActivated,
  hasInvitation,
  invitationStatus,
  lastSentAt,
  whatsappOpenedAt,
  whatsappConfirmedAt,
}: ClientInvitationActionsProps) {
  const [isPendingEmail, startEmailTransition] = useTransition();
  const [isPendingLink, startLinkTransition] = useTransition();
  const [isPendingWhatsApp, startWhatsAppTransition] = useTransition();
  const [isPendingConfirm, startConfirmTransition] = useTransition();
  const [isSavingPhone, startSavingPhoneTransition] = useTransition();

  const [currentPhone, setCurrentPhone] = useState<string | null>(clientPhone || null);
  const [currentConsent, setCurrentConsent] = useState(Boolean(clientConsent));
  const [hasOpenedWa, setHasOpenedWa] = useState(Boolean(whatsappOpenedAt));
  const [hasConfirmedWa, setHasConfirmedWa] = useState(Boolean(whatsappConfirmedAt));

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [activeUrl, setActiveUrl] = useState<string | null>(null);

  // Modal de Telefone
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalCountry, setModalCountry] = useState(clientCountry || 'BR');
  const [phoneInputValue, setPhoneInputValue] = useState(clientPhone || '');
  const [consentCheckbox, setConsentCheckbox] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'warning' | 'error' | 'test-mode';
    message: string;
    details?: string;
  } | null>(null);

  const phoneInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isModalOpen) {
      setTimeout(() => {
        phoneInputRef.current?.focus();
      }, 50);
    }
  }, [isModalOpen]);

  // Fechar modal com tecla Esc
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isModalOpen) {
        setIsModalOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  function getFormattedMessage(url: string) {
    return buildPersonalizedWhatsAppMessage({
      clientName,
      inviteUrl: url,
      locale: clientLocale || 'pt-br',
    });
  }

  function handleSendInviteEmail() {
    setFeedback(null);
    startEmailTransition(async () => {
      try {
        const res = await sendClientInvitation(clientId);
        if (res.inviteUrl) {
          setActiveUrl(res.inviteUrl);
        }

        if (res.success) {
          setFeedback({
            type: 'success',
            message: 'E-mail enviado com sucesso!',
            details: 'O convite foi despachado para a caixa de entrada do destinatário.',
          });
        } else if (res.isTestingRestriction) {
          setFeedback({
            type: 'test-mode',
            message: 'Modo de testes do Resend ativo (domínio não verificado)',
            details: `O envio automático por e-mail está restrito ao seu endereço autorizado (${res.authorizedTestEmail || 'mi.c.openheimer@gmail.com'}). Para este cliente, utilize o botão do WhatsApp abaixo.`,
          });
        } else {
          setFeedback({
            type: 'warning',
            message: 'E-mail não entregue.',
            details: res.error || 'O link de ativação foi gerado abaixo para envio manual via WhatsApp.',
          });
        }
      } catch (err) {
        setFeedback({
          type: 'error',
          message: 'Erro inesperado ao despachar convite.',
          details: err instanceof Error ? err.message : String(err),
        });
      }
    });
  }

  /**
   * Executa a preparação do envio por WhatsApp:
   * - Se o cliente não tem telefone, abre o modal.
   * - Se tem, gera o link seguro, formata a mensagem e abre o WhatsApp Web / App.
   */
  function handleWhatsAppInvite() {
    if (!currentPhone) {
      setModalError(null);
      setIsModalOpen(true);
      return;
    }

    setFeedback(null);
    startWhatsAppTransition(async () => {
      try {
        const res = await prepareWhatsAppInvitation({ clientId });
        if (res.needsPhone) {
          setModalError(null);
          setIsModalOpen(true);
          return;
        }

        if (res.success && res.clickToChatUrl) {
          if (res.inviteUrl) {
            setActiveUrl(res.inviteUrl);
          }
          setHasOpenedWa(true);
          // Abre o wa.me em nova janela
          window.open(res.clickToChatUrl, '_blank', 'noopener,noreferrer');
          setFeedback({
            type: 'success',
            message: `WhatsApp preparado e aberto para ${res.formattedPhone || currentPhone}!`,
            details:
              'A conversa oficial foi iniciada com a mensagem personalizada e o link seguro de 7 dias. Lembre-se de confirmar o envio no aplicativo do WhatsApp.',
          });
        } else {
          setFeedback({
            type: 'error',
            message: res.error || 'Não foi possível preparar o convite para o WhatsApp.',
            details: res.details,
          });
        }
      } catch (err) {
        setFeedback({
          type: 'error',
          message: 'Erro ao conectar ao WhatsApp.',
          details: err instanceof Error ? err.message : String(err),
        });
      }
    });
  }

  function handleSavePhoneAndContinue(e: React.FormEvent) {
    e.preventDefault();
    setModalError(null);

    const phoneValidation = validateAndFormatPhone(phoneInputValue, modalCountry);
    if (!phoneValidation.valid) {
      setModalError(phoneValidation.error || 'Número de telefone inválido para o país selecionado.');
      return;
    }

    startSavingPhoneTransition(async () => {
      try {
        const res = await updateClientWhatsAppPhone({
          clientId,
          phone: phoneInputValue,
          whatsappConsent: consentCheckbox,
          countryCode: modalCountry,
        });

        if (!res.success) {
          setModalError(res.error || 'Não foi possível salvar o telefone.');
          return;
        }

        setCurrentPhone(res.formattedPhone || phoneInputValue);
        setCurrentConsent(consentCheckbox);
        setIsModalOpen(false);

        // Prossegue automaticamente com o envio pelo WhatsApp
        const inviteRes = await prepareWhatsAppInvitation({ clientId });
        if (inviteRes.success && inviteRes.clickToChatUrl) {
          if (inviteRes.inviteUrl) {
            setActiveUrl(inviteRes.inviteUrl);
          }
          setHasOpenedWa(true);
          window.open(inviteRes.clickToChatUrl, '_blank', 'noopener,noreferrer');
          setFeedback({
            type: 'success',
            message: `Telefone salvo e WhatsApp aberto para ${res.formattedPhone}!`,
            details: 'A conversa oficial foi iniciada com o link de ativação seguro.',
          });
        }
      } catch (err) {
        setModalError('Erro inesperado ao salvar telefone.');
      }
    });
  }

  function handleConfirmManualSent() {
    startConfirmTransition(async () => {
      try {
        await confirmWhatsAppSent(clientId);
        setHasConfirmedWa(true);
        setFeedback({
          type: 'success',
          message: 'Envio registrado como confirmado no WhatsApp!',
          details: 'Aguardando o cliente acessar o link e criar sua senha para ativação da conta.',
        });
      } catch (err) {
        setFeedback({
          type: 'error',
          message: 'Não foi possível registrar a confirmação.',
        });
      }
    });
  }

  function handleCopyActivationLink() {
    if (activeUrl) {
      navigator.clipboard.writeText(activeUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
      return;
    }

    setFeedback(null);
    startLinkTransition(async () => {
      try {
        const res = await generateClientActivationLink(clientId);
        if (res.success && res.inviteUrl) {
          setActiveUrl(res.inviteUrl);
          navigator.clipboard.writeText(res.inviteUrl);
          setCopiedLink(true);
          setTimeout(() => setCopiedLink(false), 2500);
          setFeedback({
            type: 'success',
            message: 'Link de ativação oficial gerado e copiado para a área de transferência!',
          });
        } else {
          setFeedback({
            type: 'error',
            message: res.error || 'Não foi possível gerar o link de ativação.',
          });
        }
      } catch (err) {
        setFeedback({
          type: 'error',
          message: 'Erro ao gerar link de ativação.',
        });
      }
    });
  }

  function handleCopyWhatsAppMessage() {
    if (!activeUrl) return;
    const msg = getFormattedMessage(activeUrl);
    navigator.clipboard.writeText(msg);
    setCopiedMessage(true);
    setTimeout(() => setCopiedMessage(false), 2500);
  }

  if (isActivated) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#2d6a4f', fontWeight: 600 }}>
        <CheckCircle2 size={15} />
        <span>Conta ativada via Neon Auth com credenciais configuradas</span>
      </div>
    );
  }

  const isBusy = isPendingEmail || isPendingLink || isPendingWhatsApp || isPendingConfirm;

  return (
    <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
      {/* Linha de Ações Principais */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        {/* Botão de Envio via WhatsApp */}
        <button
          type="button"
          onClick={handleWhatsAppInvite}
          disabled={isBusy}
          className="button"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            fontSize: 12,
            fontWeight: 600,
            padding: '8px 14px',
            minHeight: 36,
            background: '#128C7E',
            color: '#FFFFFF',
            borderRadius: 8,
            border: 'none',
            cursor: isBusy ? 'wait' : 'pointer',
            boxShadow: '0 2px 8px rgba(18, 140, 126, 0.25)',
          }}
          title={currentPhone ? `Enviar para ${currentPhone}` : 'Cadastrar telefone e abrir WhatsApp'}
        >
          {isPendingWhatsApp ? (
            <>
              <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} />
              <span>Preparando conversa…</span>
            </>
          ) : (
            <>
              <MessageCircle size={14} />
              <span>{currentPhone ? 'Enviar convite por WhatsApp' : 'Informar WhatsApp e convidar'}</span>
            </>
          )}
        </button>

        {/* Botão de Editar Telefone (se já cadastrado) */}
        {currentPhone && (
          <button
            type="button"
            onClick={() => {
              setPhoneInputValue(applyPhoneMask(currentPhone));
              setModalError(null);
              setIsModalOpen(true);
            }}
            disabled={isBusy}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 11,
              padding: '6px 10px',
              minHeight: 32,
              background: 'rgba(20, 38, 61, 0.05)',
              border: '1px solid rgba(20, 38, 61, 0.12)',
              borderRadius: 6,
              color: '#14263D',
              cursor: 'pointer',
            }}
            title="Alterar número de WhatsApp cadastrado"
          >
            <Edit2 size={11} />
            <span>Editar número</span>
          </button>
        )}

        {/* Botão de Confirmar Envio Manual */}
        {hasOpenedWa && !hasConfirmedWa && (
          <button
            type="button"
            onClick={handleConfirmManualSent}
            disabled={isPendingConfirm}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 11,
              fontWeight: 600,
              padding: '7px 11px',
              minHeight: 34,
              background: 'rgba(232, 216, 190, 0.4)',
              border: '1px solid rgba(180, 83, 9, 0.3)',
              color: '#78350f',
              borderRadius: 7,
              cursor: isPendingConfirm ? 'wait' : 'pointer',
            }}
          >
            {isPendingConfirm ? (
              <RefreshCw size={12} style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              <Check size={13} />
            )}
            <span>Marcar como enviado no WhatsApp</span>
          </button>
        )}

        {/* Copiar Link de Ativação Seguro */}
        <button
          type="button"
          onClick={handleCopyActivationLink}
          disabled={isBusy}
          className="button secondary"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            fontSize: 12,
            fontWeight: 600,
            padding: '8px 13px',
            minHeight: 36,
            background: 'rgba(232, 216, 190, 0.35)',
            border: '1px solid rgba(20, 38, 61, 0.18)',
            color: '#14263D',
            borderRadius: 8,
            cursor: isBusy ? 'wait' : 'pointer',
          }}
        >
          {isPendingLink ? (
            <>
              <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} />
              <span>Gerando link…</span>
            </>
          ) : copiedLink ? (
            <>
              <Check size={14} style={{ color: '#2d6a4f' }} />
              <span style={{ color: '#2d6a4f' }}>Link copiado!</span>
            </>
          ) : (
            <>
              <Copy size={13} />
              <span>{activeUrl ? 'Copiar link' : 'Gerar e copiar link'}</span>
            </>
          )}
        </button>

        {/* Disparo por E-mail (Preservado para testes e futuro domínio verificado) */}
        <button
          type="button"
          onClick={handleSendInviteEmail}
          disabled={isBusy}
          className="button secondary"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 11.5,
            fontWeight: 500,
            padding: '7px 11px',
            minHeight: 34,
            background: 'transparent',
            border: '1px solid rgba(20, 38, 61, 0.14)',
            color: '#556575',
            borderRadius: 7,
            cursor: isBusy ? 'wait' : 'pointer',
          }}
          title="Dispara e-mail se for o endereço de teste autorizado ou quando o domínio estiver verificado."
        >
          {isPendingEmail ? (
            <RefreshCw size={12} style={{ animation: 'spin 1s linear infinite' }} />
          ) : (
            <Send size={12} />
          )}
          <span>{hasInvitation ? 'Testar e-mail' : 'Disparar e-mail'}</span>
        </button>
      </div>

      {/* Caixa do link ativo e botão de cópia de mensagem WhatsApp */}
      {activeUrl && (
        <div
          style={{
            display: 'grid',
            gap: 6,
            padding: '10px 14px',
            background: 'rgba(20, 38, 61, 0.04)',
            border: '1px dashed rgba(20, 38, 61, 0.2)',
            borderRadius: 10,
            fontSize: 12,
            color: '#14263D',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, wordBreak: 'break-all' }}>
            <LinkIcon size={14} style={{ flexShrink: 0, opacity: 0.7 }} />
            <span style={{ flex: 1, fontFamily: 'monospace', fontSize: 11 }}>{activeUrl}</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(activeUrl);
                setCopiedLink(true);
                setTimeout(() => setCopiedLink(false), 2500);
              }}
              title="Copiar URL"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#14263D',
                padding: 4,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {copiedLink ? <Check size={14} style={{ color: '#2d6a4f' }} /> : <Copy size={14} />}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 4 }}>
            <button
              type="button"
              onClick={handleCopyWhatsAppMessage}
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: '#128C7E',
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              {copiedMessage ? <Check size={12} /> : <Copy size={12} />}
              <span>{copiedMessage ? 'Mensagem copiada!' : 'Copiar mensagem completa formatada para o WhatsApp'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Mensagem de Feedback Contextual */}
      {feedback && (
        <div
          style={{
            fontSize: 12,
            padding: '11px 14px',
            borderRadius: 10,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            background:
              feedback.type === 'success'
                ? 'rgba(45, 106, 79, 0.08)'
                : feedback.type === 'test-mode' || feedback.type === 'warning'
                ? 'rgba(180, 83, 9, 0.09)'
                : 'rgba(185, 28, 28, 0.08)',
            color:
              feedback.type === 'success'
                ? '#1b4332'
                : feedback.type === 'test-mode' || feedback.type === 'warning'
                ? '#78350f'
                : '#991b1b',
            border: `1px solid ${
              feedback.type === 'success'
                ? 'rgba(45, 106, 79, 0.25)'
                : feedback.type === 'test-mode' || feedback.type === 'warning'
                ? 'rgba(180, 83, 9, 0.30)'
                : 'rgba(185, 28, 28, 0.25)'
            }`,
          }}
        >
          <div style={{ marginTop: 2, flexShrink: 0 }}>
            {feedback.type === 'success' ? (
              <Check size={16} />
            ) : feedback.type === 'test-mode' ? (
              <ShieldAlert size={16} style={{ color: '#b45309' }} />
            ) : (
              <AlertCircle size={16} />
            )}
          </div>
          <div style={{ display: 'grid', gap: 4 }}>
            <span style={{ fontWeight: 700 }}>{feedback.message}</span>
            {feedback.details && (
              <span style={{ fontSize: 11.5, lineHeight: 1.5, opacity: 0.95 }}>{feedback.details}</span>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: "Qual é o WhatsApp deste cliente?"
          Padrão Apple Design, Liquid Glass, Acessível e Responsivo
          ========================================================================= */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-whatsapp-title"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'grid',
            placeItems: 'center',
            padding: 16,
            background: 'rgba(20, 38, 61, 0.48)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            animation: 'fadeIn 180ms ease forwards',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSavingPhone) {
              setIsModalOpen(false);
            }
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 460,
              background: '#FFFFFF',
              borderRadius: 22,
              padding: '28px 24px',
              border: '1px solid rgba(20, 38, 61, 0.12)',
              boxShadow: '0 24px 64px rgba(20, 38, 61, 0.24)',
              color: '#14263D',
              fontFamily: 'inherit',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Botão Fechar */}
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              disabled={isSavingPhone}
              style={{
                position: 'absolute',
                top: 18,
                right: 18,
                background: 'rgba(20, 38, 61, 0.06)',
                border: 'none',
                borderRadius: '50%',
                width: 30,
                height: 30,
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer',
                color: '#14263D',
              }}
              title="Fechar"
            >
              <X size={16} />
            </button>

            {/* Cabeçalho */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: 'rgba(18, 140, 126, 0.12)',
                  color: '#128C7E',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Phone size={18} />
              </div>
              <h3 id="modal-whatsapp-title" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                Qual é o WhatsApp deste cliente?
              </h3>
            </div>

            <p style={{ margin: '0 0 20px', fontSize: 13, color: '#556575', lineHeight: 1.5 }}>
              Informe o número de <strong>{clientName}</strong> com DDD. O contato será salvo no cadastro
              e o WhatsApp Web abrirá imediatamente com o link oficial de ativação.
            </p>

            <form onSubmit={handleSavePhoneAndContinue} style={{ display: 'grid', gap: 16 }}>
              {/* Seletor de país e campo de telefone */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 7, color: '#14263D' }}>
                  País e WhatsApp / Celular
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: 8 }}>
                  <select
                    value={modalCountry}
                    onChange={(e) => setModalCountry(e.target.value)}
                    disabled={isSavingPhone}
                    aria-label="País para o número do WhatsApp"
                    style={{
                      padding: '11px 8px',
                      background: '#FAF7F2',
                      border: '1px solid rgba(20, 38, 61, 0.16)',
                      borderRadius: 12,
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#14263D',
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                    }}
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} (+{c.dialCode})
                      </option>
                    ))}
                  </select>

                  <input
                    ref={phoneInputRef}
                    type="tel"
                    inputMode="tel"
                    required
                    value={phoneInputValue}
                    onChange={(e) => setPhoneInputValue(e.target.value)}
                    placeholder={getCountryInfo(modalCountry).phonePlaceholder}
                    disabled={isSavingPhone}
                    style={{
                      padding: '11px 14px',
                      background: '#FAF7F2',
                      border: '1px solid rgba(20, 38, 61, 0.16)',
                      borderRadius: 12,
                      fontSize: 15,
                      fontFamily: 'inherit',
                      color: '#14263D',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Checkbox de Consentimento */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  fontSize: 12,
                  color: '#475467',
                  cursor: 'pointer',
                  lineHeight: 1.45,
                }}
              >
                <input
                  type="checkbox"
                  checked={consentCheckbox}
                  onChange={(e) => setConsentCheckbox(e.target.checked)}
                  disabled={isSavingPhone}
                  style={{ marginTop: 2, accentColor: '#128C7E', width: 16, height: 16 }}
                />
                <span>
                  Registrar que o cliente <strong>autorizou o contato</strong> e o envio de notificações sobre o projeto via WhatsApp.
                </span>
              </label>

              {/* Erro no Modal */}
              {modalError && (
                <div
                  style={{
                    padding: '9px 12px',
                    borderRadius: 8,
                    background: 'rgba(185, 28, 28, 0.08)',
                    border: '1px solid rgba(185, 28, 28, 0.25)',
                    color: '#991b1b',
                    fontSize: 12,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <AlertCircle size={15} />
                  <span>{modalError}</span>
                </div>
              )}

              {/* Botões do Modal */}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 10 }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSavingPhone}
                  style={{
                    padding: '9px 16px',
                    fontSize: 13,
                    fontWeight: 500,
                    borderRadius: 10,
                    background: 'transparent',
                    border: '1px solid rgba(20, 38, 61, 0.16)',
                    color: '#556575',
                    cursor: 'pointer',
                  }}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={isSavingPhone}
                  style={{
                    padding: '9px 18px',
                    fontSize: 13,
                    fontWeight: 600,
                    borderRadius: 10,
                    background: '#128C7E',
                    color: '#FFFFFF',
                    border: 'none',
                    cursor: isSavingPhone ? 'wait' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    boxShadow: '0 2px 8px rgba(18, 140, 126, 0.3)',
                  }}
                >
                  {isSavingPhone ? (
                    <>
                      <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} />
                      <span>Salvando…</span>
                    </>
                  ) : (
                    <>
                      <Check size={14} />
                      <span>Salvar e abrir WhatsApp</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
