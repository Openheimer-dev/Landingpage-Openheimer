import { NextRequest, NextResponse } from 'next/server';
import { sendEmail } from '@/lib/email/resend';
import {
  verificationOtpEmailTemplate,
  passwordResetEmailTemplate,
} from '@/lib/email/templates';

// In-memory replay protection cache for webhook requests
const processedEvents = new Map<string, number>();

function isReplay(eventId: string): boolean {
  const now = Date.now();
  // Clean entries older than 10 minutes
  for (const [id, timestamp] of processedEvents.entries()) {
    if (now - timestamp > 10 * 60 * 1000) {
      processedEvents.delete(id);
    }
  }

  if (processedEvents.has(eventId)) {
    return true;
  }
  processedEvents.set(eventId, now);
  return false;
}

export async function POST(request: NextRequest) {
  try {
    const secret = process.env.NEON_AUTH_WEBHOOK_SECRET;
    if (secret) {
      const headerSecret = request.headers.get('x-neon-auth-webhook-secret') || request.headers.get('x-webhook-secret');
      if (headerSecret !== secret) {
        return NextResponse.json({ error: 'Assinatura/Segredo inválido' }, { status: 401 });
      }
    }

    const rawBody = await request.text();
    if (!rawBody) {
      return NextResponse.json({ error: 'Corpo da requisição vazio' }, { status: 400 });
    }

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: 'JSON inválido' }, { status: 400 });
    }

    const eventType = String(payload.type || payload.event || '');
    const data = (payload.data && typeof payload.data === 'object' ? payload.data : payload) as Record<string, unknown>;
    const eventId = String(payload.id || payload.eventId || `${eventType}_${Date.now()}`);

    if (isReplay(eventId)) {
      return NextResponse.json({ received: true, deduplicated: true }, { status: 200 });
    }

    const email = typeof data.email === 'string' ? data.email.trim() : null;
    if (!email) {
      return NextResponse.json({ error: 'E-mail não fornecido' }, { status: 400 });
    }

    // 1. Neon Auth Send OTP Event
    if (eventType === 'send.otp') {
      const otp = String(data.otp || data.code || '');
      const otpType = String(data.type || 'email-verification');

      if (!otp) {
        return NextResponse.json({ error: 'Código OTP ausente' }, { status: 400 });
      }

      if (otpType === 'password-reset') {
        const { subject, html } = passwordResetEmailTemplate({
          resetUrl: `https://openpage-blush.vercel.app/cliente/redefinir?email=${encodeURIComponent(email)}&otp=${encodeURIComponent(otp)}`,
        });
        await sendEmail({
          to: email,
          subject,
          html,
          idempotencyKey: `otp-reset-${eventId}`,
        });
      } else {
        const { subject, html } = verificationOtpEmailTemplate({
          otp,
        });
        await sendEmail({
          to: email,
          subject,
          html,
          idempotencyKey: `otp-verify-${eventId}`,
        });
      }

      return NextResponse.json({ success: true, event: eventType }, { status: 200 });
    }

    // 2. Neon Auth Send Magic Link / Password Reset URL Event
    if (eventType === 'send.magic_link') {
      const url = String(data.url || data.link || '');
      if (!url) {
        return NextResponse.json({ error: 'URL do link ausente' }, { status: 400 });
      }

      const { subject, html } = passwordResetEmailTemplate({
        resetUrl: url,
      });

      await sendEmail({
        to: email,
        subject,
        html,
        idempotencyKey: `magic-link-${eventId}`,
      });

      return NextResponse.json({ success: true, event: eventType }, { status: 200 });
    }

    // Unknown event
    return NextResponse.json({ received: true, unhandledEvent: eventType }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[webhook/auth] Erro ao processar evento:', message);
    return NextResponse.json({ error: 'Erro interno ao processar evento de e-mail' }, { status: 500 });
  }
}
