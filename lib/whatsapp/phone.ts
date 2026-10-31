/**
 * Módulo de validação, formatação e sanitização de telefones e mensagens para WhatsApp.
 * Suporta padrão brasileiro (+55 DDD 9XXXX-XXXX) e números internacionais (E.164).
 */

export interface PhoneValidationResult {
  valid: boolean;
  cleanDigits: string;
  e164: string;
  formatted: string;
  error?: string;
  isBrazilian: boolean;
}

// Lista oficial de códigos DDD válidos pela Anatel no Brasil
export const VALID_BRAZILIAN_DDDS = new Set([
  '11', '12', '13', '14', '15', '16', '17', '18', '19',
  '21', '22', '24', '27', '28',
  '31', '32', '33', '34', '35', '37', '38',
  '41', '42', '43', '44', '45', '46', '47', '48', '49',
  '51', '53', '54', '55',
  '61', '62', '63', '64', '65', '66', '67', '68', '69',
  '71', '73', '74', '75', '77', '79',
  '81', '82', '83', '84', '85', '86', '87', '88', '89',
  '91', '92', '93', '94', '95', '96', '97', '98', '99',
]);

/**
 * Extrai o primeiro nome de forma elegante e respeitosa.
 * Ex: "Miguel de Cassio Openheimer" -> "Miguel"
 */
export function extractFirstName(fullName: string): string {
  if (!fullName || typeof fullName !== 'string') return 'Cliente';
  const trimmed = fullName.trim();
  const firstWord = trimmed.split(/\s+/)[0] || 'Cliente';
  return firstWord.charAt(0).toUpperCase() + firstWord.slice(1).toLowerCase();
}

/**
 * Limpa e valida número de telefone para o WhatsApp.
 * Remove caracteres especiais, valida DDDs oficiais e padroniza em E.164.
 */
export function validateAndFormatPhone(rawPhone: string, defaultCountryCode = '55'): PhoneValidationResult {
  if (!rawPhone || typeof rawPhone !== 'string') {
    return {
      valid: false,
      cleanDigits: '',
      e164: '',
      formatted: '',
      error: 'Número de telefone não informado.',
      isBrazilian: false,
    };
  }

  const trimmed = rawPhone.trim();
  const hasExplicitPlus = trimmed.startsWith('+');

  // Remove tudo que não for dígito
  let digits = trimmed.replace(/\D/g, '');

  // Trata zero à esquerda digitado antes de DDD (ex: 011988887777 -> 11 dígitos vira 10)
  if (digits.startsWith('0') && (digits.length === 11 || digits.length === 12)) {
    digits = digits.slice(1);
  }

  if (digits.length === 0) {
    return {
      valid: false,
      cleanDigits: '',
      e164: '',
      formatted: '',
      error: 'Telefone precisa conter dígitos válidos.',
      isBrazilian: false,
    };
  }

  // Se NÃO tinha '+' e tem 10 ou 11 dígitos, é número nacional brasileiro (DDD + número)
  if (!hasExplicitPlus && (digits.length === 10 || digits.length === 11)) {
    digits = `${defaultCountryCode}${digits}`;
  }

  const isBrazilian = digits.startsWith('55');

  if (isBrazilian) {
    const ddd = digits.slice(2, 4);

    if (!VALID_BRAZILIAN_DDDS.has(ddd)) {
      return {
        valid: false,
        cleanDigits: digits,
        e164: `+${digits}`,
        formatted: rawPhone,
        error: `DDD (${ddd}) inválido no Brasil.`,
        isBrazilian: true,
      };
    }

    // 55 + DDD (2) + 8 dígitos (fixo) = 12 dígitos
    if (digits.length === 12) {
      const part1 = digits.slice(4, 8);
      const part2 = digits.slice(8, 12);
      return {
        valid: true,
        cleanDigits: digits,
        e164: `+${digits}`,
        formatted: `+55 (${ddd}) ${part1}-${part2}`,
        isBrazilian: true,
      };
    }

    // 55 + DDD (2) + 9 dígitos (celular) = 13 dígitos
    if (digits.length === 13) {
      const ninthDigit = digits.charAt(4);
      if (ninthDigit !== '9') {
        return {
          valid: false,
          cleanDigits: digits,
          e164: `+${digits}`,
          formatted: rawPhone,
          error: 'Celulares brasileiros devem iniciar com o dígito 9 após o DDD.',
          isBrazilian: true,
        };
      }

      const part1 = digits.slice(4, 9);
      const part2 = digits.slice(9, 13);
      return {
        valid: true,
        cleanDigits: digits,
        e164: `+${digits}`,
        formatted: `+55 (${ddd}) ${part1}-${part2}`,
        isBrazilian: true,
      };
    }

    return {
      valid: false,
      cleanDigits: digits,
      e164: `+${digits}`,
      formatted: rawPhone,
      error: 'Número brasileiro incompleto. Informe DDD com 2 dígitos e celular com 9 dígitos.',
      isBrazilian: true,
    };
  }

  // Número internacional (entre 10 e 15 dígitos conforme ITU E.164)
  if (digits.length >= 10 && digits.length <= 15) {
    return {
      valid: true,
      cleanDigits: digits,
      e164: `+${digits}`,
      formatted: `+${digits}`,
      isBrazilian: false,
    };
  }

  return {
    valid: false,
    cleanDigits: digits,
    e164: `+${digits}`,
    formatted: rawPhone,
    error: 'Número de telefone internacional inválido (deve ter entre 10 e 15 dígitos).',
    isBrazilian: false,
  };
}

/**
 * Gera a mensagem personalizada de convite em primeira pessoa ("Eu desenvolvo", "Meu trabalho").
 */
export function buildPersonalizedWhatsAppMessage({
  clientName,
  inviteUrl,
}: {
  clientName: string;
  inviteUrl: string;
}): string {
  const firstName = extractFirstName(clientName);
  return (
    `Olá, ${firstName}! Aqui é o Miguel de Cassio Openheimer.\n\n` +
    `Preparei o seu acesso exclusivo ao portal do cliente OpenPage para acompanharmos o desenvolvimento do seu projeto com total transparência.\n\n` +
    `Para ativar sua conta e definir sua senha segura, utilize o link oficial abaixo (válido por 7 dias):\n${inviteUrl}\n\n` +
    `Qualquer dúvida, estou à disposição por aqui!`
  );
}

/**
 * Cria a URL do Click-to-Chat oficial do WhatsApp (wa.me).
 * O wa.me prepara a conversa e requer que o administrador envie manualmente.
 */
export function buildClickToChatUrl(phoneCleanDigits: string, message: string): string {
  const encoded = encodeURIComponent(message);
  if (!phoneCleanDigits) {
    return `https://api.whatsapp.com/send?text=${encoded}`;
  }
  return `https://wa.me/${phoneCleanDigits}?text=${encoded}`;
}
