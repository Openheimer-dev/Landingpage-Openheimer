import { sendMail, type SendMailOptions, type SendMailResult } from './mailer';

export type SendEmailParams = SendMailOptions;
export type SendEmailResult = {
  success: boolean;
  id?: string;
  transport?: string;
  error?: string;
  code?: string;
};

/**
 * Envia e-mail através da infraestrutura centralizada Nodemailer SMTP + Resend API.
 * Nunca retorna sucesso simulado.
 */
export async function sendEmail(params: SendEmailParams): Promise<SendEmailResult> {
  const result: SendMailResult = await sendMail(params);
  return {
    success: result.success,
    id: result.messageId,
    transport: result.transport,
    error: result.error,
    code: result.code,
  };
}
