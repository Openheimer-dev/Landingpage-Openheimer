import { Resend } from 'resend';

let resendInstance: Resend | null = null;

export function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!resendInstance) {
    resendInstance = new Resend(apiKey);
  }
  return resendInstance;
}

export type SendEmailParams = {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  idempotencyKey?: string;
};

export type SendEmailResult = {
  success: boolean;
  id?: string;
  simulated?: boolean;
  error?: string;
};

export async function sendEmail(params: SendEmailParams): Promise<SendEmailResult> {
  const client = getResendClient();
  const defaultFrom = process.env.RESEND_FROM_EMAIL || 'Miguel de Cassio Openheimer <contato@openheimer.com.br>';
  const from = params.from || defaultFrom;
  const toList = Array.isArray(params.to) ? params.to : [params.to];

  if (!client) {
    console.warn(`[email] RESEND_API_KEY não configurada no ambiente. E-mail simulado com sucesso para: ${toList.map(m => m.replace(/(?<=.{2}).(?=[^@]*?@)/g, '*')).join(', ')} | Assunto: "${params.subject}"`);
    return {
      success: true,
      simulated: true,
      id: `sim_${Date.now()}`,
    };
  }

  try {
    const { data, error } = await client.emails.send(
      {
        from,
        to: toList,
        subject: params.subject,
        html: params.html,
        text: params.text,
      },
      params.idempotencyKey ? { idempotencyKey: params.idempotencyKey } : undefined
    );

    if (error) {
      console.error('[email] Erro retornado pela API do Resend:', error.name, error.message);
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      id: data?.id,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[email] Falha inesperada ao disparar e-mail:', message);
    return {
      success: false,
      error: message,
    };
  }
}
