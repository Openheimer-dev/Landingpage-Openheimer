import nodemailer, { Transporter } from 'nodemailer';
import type SMTPTransport from 'nodemailer/lib/smtp-transport';
import { Resend } from 'resend';

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  configured: boolean;
  from: string;
}

export interface SendMailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string;
  idempotencyKey?: string;
}

export interface SendMailResult {
  success: boolean;
  messageId?: string;
  transport: 'smtp' | 'resend_api';
  error?: string;
  code?: string;
  accepted?: string[];
  rejected?: string[];
  isTestingRestriction?: boolean;
  authorizedTestEmail?: string;
}

let cachedTransporter: Transporter<SMTPTransport.SentMessageInfo> | null = null;
let cachedResend: Resend | null = null;

export function getAuthorizedTestEmail(): string {
  return process.env.AUTHORIZED_TEST_EMAIL || 'mi.c.openheimer@gmail.com';
}

export function isTestingRestrictionError(message: string, code?: string): boolean {
  const m = (message || '').toLowerCase();
  const c = (code || '').toLowerCase();
  return (
    m.includes('only send testing emails') ||
    m.includes('verify your domain') ||
    m.includes('resend.com/domains') ||
    m.includes('testing emails to your own email address') ||
    c.includes('testing') ||
    (c === 'smtp_rejected' && m.includes('testing'))
  );
}

export function getSmtpConfig(): SmtpConfig {
  const host = process.env.SMTP_HOST || 'smtp.resend.com';
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE === 'false' ? false : port === 465;
  const user = process.env.SMTP_USER || (host.includes('resend') ? 'resend' : '');
  const pass = process.env.SMTP_PASSWORD || process.env.RESEND_API_KEY || '';
  const from = process.env.SMTP_FROM || process.env.RESEND_FROM_EMAIL || 'Miguel de Cassio Openheimer <contato@openheimer.com.br>';

  return {
    host,
    port,
    secure,
    user,
    configured: Boolean(pass && (user || host)),
    from,
  };
}

export function getSmtpTransporter(): Transporter<SMTPTransport.SentMessageInfo> | null {
  const config = getSmtpConfig();
  const pass = process.env.SMTP_PASSWORD || process.env.RESEND_API_KEY || '';

  if (!pass) {
    return null;
  }

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.user,
        pass,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      tls: {
        rejectUnauthorized: true,
      },
    });
  }

  return cachedTransporter;
}

function getResendApiClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY || process.env.SMTP_PASSWORD;
  if (!apiKey || !apiKey.startsWith('re_')) {
    return null;
  }
  if (!cachedResend) {
    cachedResend = new Resend(apiKey);
  }
  return cachedResend;
}

/**
 * Verifica a conectividade real do transporter SMTP.
 */
export async function verifySmtpConnection(): Promise<{ ok: boolean; error?: string; config: Omit<SmtpConfig, 'configured'> }> {
  const config = getSmtpConfig();
  const transporter = getSmtpTransporter();

  if (!transporter) {
    return {
      ok: false,
      error: 'Credenciais SMTP não configuradas. Defina SMTP_PASSWORD ou RESEND_API_KEY no ambiente.',
      config: {
        host: config.host,
        port: config.port,
        secure: config.secure,
        user: config.user,
        from: config.from,
      },
    };
  }

  try {
    await transporter.verify();
    return {
      ok: true,
      config: {
        host: config.host,
        port: config.port,
        secure: config.secure,
        user: config.user,
        from: config.from,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[mailer] Falha na verificação SMTP:', message);
    return {
      ok: false,
      error: message,
      config: {
        host: config.host,
        port: config.port,
        secure: config.secure,
        user: config.user,
        from: config.from,
      },
    };
  }
}

/**
 * Envia e-mail via Nodemailer SMTP (com fallback automático para API Resend em caso de bloqueio de portas em serverless).
 * Detecta explicitamente a restrição de modo de testes do Resend (quando o domínio ainda não foi verificado),
 * preservando o envio de testes para o endereço autorizado da conta e sinalizando a restrição para os demais.
 */
export async function sendMail(options: SendMailOptions): Promise<SendMailResult> {
  const config = getSmtpConfig();
  const from = options.from || config.from;
  const toList = Array.isArray(options.to) ? options.to : [options.to];
  const transporter = getSmtpTransporter();
  const resendApi = getResendApiClient();
  const authorizedTestEmail = getAuthorizedTestEmail();

  if (!transporter && !resendApi) {
    const errorMsg = 'Nenhum provedor de e-mail configurado (defina SMTP_PASSWORD ou RESEND_API_KEY).';
    console.error(`[mailer] ${errorMsg}`);
    return {
      success: false,
      transport: 'smtp',
      error: errorMsg,
      code: 'NO_CONFIG',
      authorizedTestEmail,
    };
  }

  // 1. Tentar primeiro via Nodemailer SMTP
  if (transporter) {
    try {
      const textContent =
        options.text ||
        options.html
          .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

      const info = await transporter.sendMail({
        from,
        to: toList,
        subject: options.subject,
        html: options.html,
        text: textContent,
        replyTo: options.replyTo,
        headers: options.idempotencyKey
          ? { 'X-Idempotency-Key': options.idempotencyKey }
          : undefined,
      });

      const accepted = (info.accepted || []).map(String);
      const rejected = (info.rejected || []).map(String);

      if (rejected.length > 0 && accepted.length === 0) {
        const isRestricted = isTestingRestrictionError(rejected.join(' '), 'SMTP_REJECTED');
        return {
          success: false,
          transport: 'smtp',
          error: isRestricted
            ? `O Resend está em modo de testes e permite envio apenas para o e-mail autorizado (${authorizedTestEmail}).`
            : `Destinatários rejeitados pelo servidor SMTP: ${rejected.join(', ')}`,
          code: isRestricted ? 'TEST_MODE_RESTRICTION' : 'SMTP_REJECTED',
          isTestingRestriction: isRestricted,
          authorizedTestEmail,
          rejected,
        };
      }

      console.log(`[mailer] E-mail enviado com sucesso via SMTP (ID: ${info.messageId}) para ${accepted.join(', ')}`);
      return {
        success: true,
        transport: 'smtp',
        messageId: info.messageId,
        accepted,
        rejected,
        authorizedTestEmail,
      };
    } catch (smtpErr) {
      const smtpMessage = smtpErr instanceof Error ? smtpErr.message : String(smtpErr);
      const isRestrictedSmtp = isTestingRestrictionError(smtpMessage);

      if (isRestrictedSmtp) {
        return {
          success: false,
          transport: 'smtp',
          error: `O Resend está em modo de testes (domínio não verificado) e permite envio apenas para o e-mail autorizado (${authorizedTestEmail}).`,
          code: 'TEST_MODE_RESTRICTION',
          isTestingRestriction: true,
          authorizedTestEmail,
        };
      }

      console.warn(`[mailer] Falha no envio SMTP (${smtpMessage}).`);

      // Se tivermos a API Resend como fallback (ex: em Vercel Functions onde portas SMTP são restritas)
      if (resendApi) {
        console.log('[mailer] Tentando fallback para Resend REST API...');
        try {
          const apiRes = await resendApi.emails.send({
            from,
            to: toList,
            subject: options.subject,
            html: options.html,
            text: options.text,
            replyTo: options.replyTo,
          });

          if (apiRes.error) {
            const isRestrictedApi = isTestingRestrictionError(apiRes.error.message, apiRes.error.name);
            return {
              success: false,
              transport: 'resend_api',
              error: isRestrictedApi
                ? `O Resend está em modo de testes e permite envio apenas para o e-mail autorizado (${authorizedTestEmail}).`
                : apiRes.error.message,
              code: isRestrictedApi ? 'TEST_MODE_RESTRICTION' : apiRes.error.name,
              isTestingRestriction: isRestrictedApi,
              authorizedTestEmail,
            };
          }

          console.log(`[mailer] E-mail enviado com sucesso via Resend API (ID: ${apiRes.data?.id})`);
          return {
            success: true,
            transport: 'resend_api',
            messageId: apiRes.data?.id,
            accepted: toList,
            authorizedTestEmail,
          };
        } catch (apiErr) {
          const apiMessage = apiErr instanceof Error ? apiErr.message : String(apiErr);
          const isRestrictedApi = isTestingRestrictionError(apiMessage);
          return {
            success: false,
            transport: 'resend_api',
            error: isRestrictedApi
              ? `O Resend está em modo de testes e permite envio apenas para o e-mail autorizado (${authorizedTestEmail}).`
              : `Falha SMTP (${smtpMessage}) e falha Resend API (${apiMessage})`,
            code: isRestrictedApi ? 'TEST_MODE_RESTRICTION' : 'ALL_TRANSPORTS_FAILED',
            isTestingRestriction: isRestrictedApi,
            authorizedTestEmail,
          };
        }
      }

      return {
        success: false,
        transport: 'smtp',
        error: `Falha no servidor SMTP: ${smtpMessage}`,
        code: 'SMTP_ERROR',
        authorizedTestEmail,
      };
    }
  }

  // 2. Se apenas Resend API estiver configurado
  if (resendApi) {
    try {
      const apiRes = await resendApi.emails.send({
        from,
        to: toList,
        subject: options.subject,
        html: options.html,
        text: options.text,
        replyTo: options.replyTo,
      });

      if (apiRes.error) {
        const isRestricted = isTestingRestrictionError(apiRes.error.message, apiRes.error.name);
        return {
          success: false,
          transport: 'resend_api',
          error: isRestricted
            ? `O Resend está em modo de testes e permite envio apenas para o e-mail autorizado (${authorizedTestEmail}).`
            : apiRes.error.message,
          code: isRestricted ? 'TEST_MODE_RESTRICTION' : apiRes.error.name,
          isTestingRestriction: isRestricted,
          authorizedTestEmail,
        };
      }

      return {
        success: true,
        transport: 'resend_api',
        messageId: apiRes.data?.id,
        accepted: toList,
        authorizedTestEmail,
      };
    } catch (apiErr) {
      const apiMessage = apiErr instanceof Error ? apiErr.message : String(apiErr);
      const isRestricted = isTestingRestrictionError(apiMessage);
      return {
        success: false,
        transport: 'resend_api',
        error: isRestricted
          ? `O Resend está em modo de testes e permite envio apenas para o e-mail autorizado (${authorizedTestEmail}).`
          : apiMessage,
        code: isRestricted ? 'TEST_MODE_RESTRICTION' : 'API_ERROR',
        isTestingRestriction: isRestricted,
        authorizedTestEmail,
      };
    }
  }

  return {
    success: false,
    transport: 'smtp',
    error: 'Configuração de transporte de e-mail não encontrada.',
    code: 'NOT_CONFIGURED',
    authorizedTestEmail,
  };
}
