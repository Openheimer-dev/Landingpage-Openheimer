'use client';

import { useState, useTransition } from 'react';
import { sendClientInvitation, generateClientActivationLink } from '@/lib/projects/invitations';
import { Send, Check, Copy, AlertCircle, RefreshCw, Link as LinkIcon, MessageCircle, ExternalLink, ShieldAlert } from 'lucide-react';

interface ClientInvitationActionsProps {
  clientId: string;
  clientName: string;
  isActivated: boolean;
  hasInvitation: boolean;
  invitationStatus?: string;
  lastSentAt?: string | null;
}

export function ClientInvitationActions({
  clientId,
  clientName,
  isActivated,
  hasInvitation,
  invitationStatus,
  lastSentAt,
}: ClientInvitationActionsProps) {
  const [isPendingEmail, startEmailTransition] = useTransition();
  const [isPendingLink, startLinkTransition] = useTransition();
  const [isPendingWhatsApp, startWhatsAppTransition] = useTransition();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [activeUrl, setActiveUrl] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'warning' | 'error' | 'test-mode';
    message: string;
    details?: string;
  } | null>(null);

  function getWhatsAppMessage(url: string) {
    return (
      `Olá, ${clientName}! Aqui é o Miguel de Cassio Openheimer.\n\n` +
      `Preparei o seu acesso exclusivo ao portal do cliente OpenPage para acompanharmos o desenvolvimento do seu projeto com total transparência.\n\n` +
      `Para ativar sua conta e definir sua senha segura, utilize o link oficial abaixo (válido por 7 dias):\n${url}\n\n` +
      `Qualquer dúvida, estou à disposição por aqui!`
    );
  }

  function handleSendInvite() {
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
            details: `O envio automático por e-mail está restrito ao seu endereço autorizado (${res.authorizedTestEmail || 'mi.c.openheimer@gmail.com'}). Para este cliente, utilize o botão verde abaixo para enviar o convite com link seguro pelo WhatsApp.`,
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

  function handleWhatsAppInvite() {
    if (activeUrl) {
      const msg = getWhatsAppMessage(activeUrl);
      const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      setFeedback({
        type: 'success',
        message: 'Link de ativação pronto e mensagem aberta para envio no WhatsApp!',
      });
      return;
    }

    setFeedback(null);
    startWhatsAppTransition(async () => {
      try {
        const res = await generateClientActivationLink(clientId);
        if (res.success && res.inviteUrl) {
          setActiveUrl(res.inviteUrl);
          const msg = getWhatsAppMessage(res.inviteUrl);
          const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
          window.open(waUrl, '_blank', 'noopener,noreferrer');
          setFeedback({
            type: 'success',
            message: 'Link de ativação gerado e WhatsApp aberto para envio!',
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
          message: 'Erro ao gerar link para o WhatsApp.',
          details: err instanceof Error ? err.message : String(err),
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
            message: 'Link de ativação gerado e copiado para a área de transferência!',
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
          details: err instanceof Error ? err.message : String(err),
        });
      }
    });
  }

  function handleCopyWhatsAppMessage() {
    if (!activeUrl) return;
    const msg = getWhatsAppMessage(activeUrl);
    navigator.clipboard.writeText(msg);
    setCopiedMessage(true);
    setTimeout(() => setCopiedMessage(false), 2500);
  }

  if (isActivated) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#2d6a4f', fontWeight: 600 }}>
        <Check size={14} />
        <span>Conta ativa e credenciais configuradas</span>
      </div>
    );
  }

  const isBusy = isPendingEmail || isPendingLink || isPendingWhatsApp;

  return (
    <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        {/* Convidar via WhatsApp (Ação Principal no Modo de Testes) */}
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
        >
          {isPendingWhatsApp ? (
            <>
              <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} />
              <span>Preparando WhatsApp…</span>
            </>
          ) : (
            <>
              <MessageCircle size={14} />
              <span>Convidar via WhatsApp</span>
            </>
          )}
        </button>

        {/* Copiar link direto */}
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
            padding: '8px 14px',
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
              <span>{activeUrl ? 'Copiar link de ativação' : 'Gerar e copiar link'}</span>
            </>
          )}
        </button>

        {/* Enviar por e-mail (Preservado para testes e futuro domínio verificado) */}
        <button
          type="button"
          onClick={handleSendInvite}
          disabled={isBusy}
          className="button secondary"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            fontSize: 12,
            fontWeight: 500,
            padding: '8px 13px',
            minHeight: 36,
            background: 'transparent',
            border: '1px solid rgba(20, 38, 61, 0.16)',
            color: '#556575',
            borderRadius: 8,
            cursor: isBusy ? 'wait' : 'pointer',
          }}
          title="Envia e-mail se o destinatário for o e-mail autorizado ou quando o domínio estiver verificado."
        >
          {isPendingEmail ? (
            <>
              <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} />
              <span>Enviando…</span>
            </>
          ) : (
            <>
              <Send size={13} />
              <span>{hasInvitation ? 'Testar reenvio por e-mail' : 'Testar envio por e-mail'}</span>
            </>
          )}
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
              <span>{copiedMessage ? 'Mensagem completa do WhatsApp copiada!' : 'Copiar texto formatado para o WhatsApp'}</span>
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
    </div>
  );
}
