'use client';

import { useState, useTransition } from 'react';
import { sendClientInvitation, generateClientActivationLink } from '@/lib/projects/invitations';
import { Send, Check, Copy, AlertCircle, RefreshCw, Link as LinkIcon, ExternalLink } from 'lucide-react';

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
  const [copied, setCopied] = useState(false);
  const [activeUrl, setActiveUrl] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    message: string;
    details?: string;
  } | null>(null);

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
            message: 'Convite enviado com sucesso por e-mail!',
            details: 'O link de ativação também está disponível para cópia caso necessário.',
          });
        } else {
          setFeedback({
            type: 'warning',
            message: 'E-mail não entregue (falha no envio).',
            details: res.error || 'Verifique as credenciais de SMTP. O link de ativação foi gerado abaixo para envio manual.',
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

  function handleCopyActivationLink() {
    if (activeUrl) {
      navigator.clipboard.writeText(activeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
      return;
    }

    setFeedback(null);
    startLinkTransition(async () => {
      try {
        const res = await generateClientActivationLink(clientId);
        if (res.success && res.inviteUrl) {
          setActiveUrl(res.inviteUrl);
          navigator.clipboard.writeText(res.inviteUrl);
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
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

  if (isActivated) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#2d6a4f', fontWeight: 600 }}>
        <Check size={14} />
        <span>Conta ativa e credenciais configuradas</span>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        {/* Enviar por e-mail */}
        <button
          type="button"
          onClick={handleSendInvite}
          disabled={isPendingEmail || isPendingLink}
          className="button"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            fontSize: 12,
            fontWeight: 600,
            padding: '8px 14px',
            minHeight: 36,
            background: '#14263D',
            color: '#FFFFFF',
            borderRadius: 8,
            border: 'none',
            cursor: isPendingEmail ? 'wait' : 'pointer',
          }}
        >
          {isPendingEmail ? (
            <>
              <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} />
              <span>Enviando por e-mail…</span>
            </>
          ) : (
            <>
              <Send size={13} />
              <span>{hasInvitation ? 'Reenviar por e-mail' : 'Enviar convite por e-mail'}</span>
            </>
          )}
        </button>

        {/* Copiar link direto */}
        <button
          type="button"
          onClick={handleCopyActivationLink}
          disabled={isPendingEmail || isPendingLink}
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
            cursor: isPendingLink ? 'wait' : 'pointer',
          }}
        >
          {isPendingLink ? (
            <>
              <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} />
              <span>Gerando link…</span>
            </>
          ) : copied ? (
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
      </div>

      {/* Caixa do link ativo se disponível */}
      {activeUrl && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 12px',
            background: 'rgba(20, 38, 61, 0.04)',
            border: '1px dashed rgba(20, 38, 61, 0.2)',
            borderRadius: 8,
            fontSize: 11,
            color: '#14263D',
            wordBreak: 'break-all',
          }}
        >
          <LinkIcon size={13} style={{ flexShrink: 0, opacity: 0.7 }} />
          <span style={{ flex: 1, fontFamily: 'monospace' }}>{activeUrl}</span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(activeUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 2500);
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
            {copied ? <Check size={14} style={{ color: '#2d6a4f' }} /> : <Copy size={14} />}
          </button>
        </div>
      )}

      {/* Mensagem de Feedback */}
      {feedback && (
        <div
          style={{
            fontSize: 12,
            padding: '10px 14px',
            borderRadius: 8,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            background:
              feedback.type === 'success'
                ? 'rgba(45, 106, 79, 0.08)'
                : feedback.type === 'warning'
                ? 'rgba(180, 83, 9, 0.08)'
                : 'rgba(185, 28, 28, 0.08)',
            color:
              feedback.type === 'success'
                ? '#1b4332'
                : feedback.type === 'warning'
                ? '#92400e'
                : '#991b1b',
            border: `1px solid ${
              feedback.type === 'success'
                ? 'rgba(45, 106, 79, 0.25)'
                : feedback.type === 'warning'
                ? 'rgba(180, 83, 9, 0.25)'
                : 'rgba(185, 28, 28, 0.25)'
            }`,
          }}
        >
          <div style={{ marginTop: 2, flexShrink: 0 }}>
            {feedback.type === 'success' ? (
              <Check size={15} />
            ) : (
              <AlertCircle size={15} />
            )}
          </div>
          <div style={{ display: 'grid', gap: 3 }}>
            <span style={{ fontWeight: 600 }}>{feedback.message}</span>
            {feedback.details && (
              <span style={{ fontSize: 11, opacity: 0.9 }}>{feedback.details}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
