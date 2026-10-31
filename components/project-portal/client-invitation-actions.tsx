'use client';

import { useState, useTransition } from 'react';
import { sendClientInvitation } from '@/lib/projects/invitations';
import { Mail, Send, Check, Copy, AlertCircle, RefreshCw } from 'lucide-react';
import s from './portal.module.css';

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
  const [isPending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string; url?: string } | null>(null);

  function handleSendInvite() {
    setFeedback(null);
    startTransition(async () => {
      try {
        const res = await sendClientInvitation(clientId);
        if (res.success) {
          setFeedback({
            type: 'success',
            message: 'Convite enviado com sucesso via Resend!',
            url: res.inviteUrl,
          });
        } else {
          setFeedback({
            type: 'error',
            message: res.error || 'Falha ao enviar convite por e-mail.',
            url: res.inviteUrl,
          });
        }
      } catch (err) {
        setFeedback({
          type: 'error',
          message: 'Erro inesperado ao despachar convite.',
        });
      }
    });
  }

  function handleCopy(url: string) {
    if (!url) return;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  if (isActivated) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#3b5534' }}>
        <Check size={14} />
        <span>Conta ativa e credenciais configuradas</span>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <button
          type="button"
          onClick={handleSendInvite}
          disabled={isPending}
          className="button"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            fontSize: 11,
            padding: '7px 13px',
            minHeight: 34,
          }}
        >
          {isPending ? (
            <>
              <RefreshCw size={13} className="spin-icon" style={{ animation: 'spin 1s linear infinite' }} />
              Enviando…
            </>
          ) : (
            <>
              <Send size={13} />
              {hasInvitation ? 'Reenviar convite por e-mail' : 'Enviar convite de ativação'}
            </>
          )}
        </button>

        {feedback?.url && (
          <button
            type="button"
            onClick={() => handleCopy(feedback.url!)}
            className="button secondary"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 11,
              padding: '7px 12px',
              minHeight: 34,
              background: '#f4eee5',
              border: '1px solid #14263D25',
              color: '#14263D',
            }}
          >
            {copied ? (
              <>
                <Check size={13} style={{ color: '#3b5534' }} />
                <span>Link copiado!</span>
              </>
            ) : (
              <>
                <Copy size={13} />
                <span>Copiar link de ativação</span>
              </>
            )}
          </button>
        )}
      </div>

      {feedback && (
        <div
          style={{
            fontSize: 11,
            padding: '8px 12px',
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: feedback.type === 'success' ? '#edf2e9' : '#fbefeb',
            color: feedback.type === 'success' ? '#3b5534' : '#853d34',
            border: `1px solid ${feedback.type === 'success' ? '#64815b30' : '#853d3430'}`,
          }}
        >
          {feedback.type === 'success' ? <Check size={14} /> : <AlertCircle size={14} />}
          <span>{feedback.message}</span>
        </div>
      )}
    </div>
  );
}
