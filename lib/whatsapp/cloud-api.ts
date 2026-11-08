/**
 * Módulo de integração com a WhatsApp Business Platform / Cloud API Oficial (Meta Graph API).
 * 
 * Regras Oficiais do WhatsApp:
 * 1. Conversas iniciadas pela empresa (fora da janela de atendimento de 24 horas) exigem
 *    obrigatoriamente o envio de um Template pré-aprovado pela Meta (Categoria: UTILITY ou AUTHENTICATION).
 * 2. O destinatário precisa ter concedido consentimento prévio (opt-in / consentimento registrado).
 * 3. Envio direto sem simulação de navegador ou bots não oficiais.
 * 4. Fallback automático para o modo Click-to-Chat (wa.me) quando a API não estiver configurada.
 */

import type { SupportedLocale } from './countries';

export interface WhatsAppCloudApiConfig {
  configured: boolean;
  phoneNumberId?: string;
  templateName?: string;
  templateLang?: string;
  reason?: string;
}

export interface SendCloudApiResult {
  success: boolean;
  messageId?: string;
  available: boolean;
  fallbackToWaMe: boolean;
  error?: string;
  details?: string;
}

export function mapLocaleToMetaLanguageCode(locale?: string): string {
  const norm = (locale || 'pt-br').toLowerCase();
  switch (norm) {
    case 'en':
      return 'en_US';
    case 'es':
      return 'es_LA';
    case 'fr-ca':
    case 'fr':
      return 'fr_CA';
    case 'pt-br':
    case 'pt':
    default:
      return 'pt_BR';
  }
}

export function getWhatsAppCloudApiConfig(locale?: SupportedLocale | string): WhatsAppCloudApiConfig {
  const token = process.env.WHATSAPP_ACCESS_TOKEN || process.env.META_WHATSAPP_TOKEN || '';
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID || '';
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME || 'openpage_client_invite';
  const metaLang = mapLocaleToMetaLanguageCode(locale);
  const templateLang = process.env.WHATSAPP_TEMPLATE_LANG || metaLang;

  if (!token || !phoneNumberId) {
    return {
      configured: false,
      templateName,
      templateLang,
      reason:
        'WhatsApp Cloud API não configurada. Defina WHATSAPP_ACCESS_TOKEN e WHATSAPP_PHONE_NUMBER_ID nas variáveis de ambiente.',
    };
  }

  return {
    configured: true,
    phoneNumberId,
    templateName,
    templateLang,
  };
}

/**
 * Envia o convite através da Cloud API oficial caso configurada.
 * Se a API não estiver configurada ou falhar na validação da Meta,
 * indica claramente fallbackToWaMe para uso do link wa.me.
 */
export async function sendWhatsAppCloudApiInvitation({
  toCleanPhone,
  clientFirstName,
  inviteUrl,
  hasConsent,
  locale = 'pt-br',
}: {
  toCleanPhone: string;
  clientFirstName: string;
  inviteUrl: string;
  hasConsent: boolean;
  locale?: SupportedLocale | string;
}): Promise<SendCloudApiResult> {
  const config = getWhatsAppCloudApiConfig(locale);

  if (!config.configured || !config.phoneNumberId) {
    return {
      success: false,
      available: false,
      fallbackToWaMe: true,
      error: 'WhatsApp Cloud API não configurada no servidor.',
      details: config.reason,
    };
  }

  if (!hasConsent) {
    return {
      success: false,
      available: true,
      fallbackToWaMe: true,
      error: 'Consentimento ausente.',
      details: 'As diretrizes da Meta exigem opt-in prévio do cliente para mensagens automáticas.',
    };
  }

  const token = process.env.WHATSAPP_ACCESS_TOKEN || process.env.META_WHATSAPP_TOKEN || '';
  const endpoint = `https://graph.facebook.com/v21.0/${config.phoneNumberId}/messages`;

  // Payload oficial de template Meta WhatsApp
  const payload = {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: toCleanPhone,
    type: 'template',
    template: {
      name: config.templateName,
      language: {
        code: config.templateLang,
      },
      components: [
        {
          type: 'body',
          parameters: [
            {
              type: 'text',
              text: clientFirstName,
            },
            {
              type: 'text',
              text: inviteUrl,
            },
          ],
        },
      ],
    },
  };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const metaError = data?.error?.message || `HTTP ${res.status} da Meta Graph API`;
      console.warn('[WhatsApp Cloud API] Erro retornado pela Meta:', metaError, data?.error);
      return {
        success: false,
        available: true,
        fallbackToWaMe: true,
        error: `Meta API: ${metaError}`,
        details:
          data?.error?.error_user_msg ||
          'Verifique se o template está aprovado na Meta e se a conta comercial possui limites ativos.',
      };
    }

    const messageId = data?.messages?.[0]?.id;
    console.log(`[WhatsApp Cloud API] Convite enviado via Meta (ID: ${messageId}) para ${toCleanPhone}`);

    return {
      success: true,
      available: true,
      fallbackToWaMe: false,
      messageId,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[WhatsApp Cloud API] Exceção na requisição:', msg);
    return {
      success: false,
      available: true,
      fallbackToWaMe: true,
      error: `Falha de conexão com a Meta: ${msg}`,
    };
  }
}
