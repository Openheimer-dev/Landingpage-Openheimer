/**
 * Módulo de validação, formatação e sanitização de telefones e mensagens para WhatsApp.
 * Suporta padrão brasileiro (+55 DDD 9XXXX-XXXX) e números internacionais (ITU E.164)
 * com mensagens nativas em 4 idiomas: PT-BR, EN, ES e FR-CA.
 */

import { getCountryInfo, type SupportedLocale } from './countries';

export interface PhoneValidationResult {
  valid: boolean;
  cleanDigits: string;
  e164: string;
  formatted: string;
  error?: string;
  isBrazilian: boolean;
  countryCode?: string;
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
 * Remove caracteres especiais, valida DDDs e padroniza em formato E.164.
 *
 * @param rawPhone Número bruto digitado
 * @param countryCode Código ISO do país selecionado (ex: 'BR', 'US', 'PT', 'CA')
 */
export function validateAndFormatPhone(rawPhone: string, countryCode = 'BR'): PhoneValidationResult {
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

  const country = getCountryInfo(countryCode);
  const targetDial = country.dialCode; // ex: '55', '1', '351', '34', '33'

  // Trata zero à esquerda digitado antes de DDD / código regional (ex: 011988887777 -> 11988887777)
  if (digits.startsWith('0') && digits.length >= 10 && digits.length <= 12) {
    digits = digits.slice(1);
  }

  // Normalização do código de país quando o usuário NÃO digitou '+'
  if (!hasExplicitPlus) {
    // Se o país for Brasil ('BR' ou dialCode '55')
    if (country.code === 'BR') {
      if (digits.length === 10 || digits.length === 11) {
        digits = `55${digits}`;
      }
    } else {
      // Para países estrangeiros:
      // Se não começa com o DDI do país selecionado, prefixa o DDI
      if (!digits.startsWith(targetDial)) {
        digits = `${targetDial}${digits}`;
      }
    }
  }

  // Identifica se é brasileiro (DDI 55)
  const isBrazilian = digits.startsWith('55') && (hasExplicitPlus ? true : country.code === 'BR' || countryCode === '55');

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
        countryCode: 'BR',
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
        countryCode: 'BR',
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
          countryCode: 'BR',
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
        countryCode: 'BR',
      };
    }

    return {
      valid: false,
      cleanDigits: digits,
      e164: `+${digits}`,
      formatted: rawPhone,
      error: 'Número brasileiro incompleto. Informe DDD com 2 dígitos e celular com 9 dígitos.',
      isBrazilian: true,
      countryCode: 'BR',
    };
  }

  // Validação para Estados Unidos e Canadá (+1, 10 dígitos nacionais -> 11 dígitos total)
  if (digits.startsWith('1') && digits.length === 11) {
    const areaCode = digits.slice(1, 4);
    const prefix = digits.slice(4, 7);
    const line = digits.slice(7, 11);
    return {
      valid: true,
      cleanDigits: digits,
      e164: `+${digits}`,
      formatted: `+1 (${areaCode}) ${prefix}-${line}`,
      isBrazilian: false,
      countryCode: country.code === 'CA' ? 'CA' : 'US',
    };
  }

  // Número internacional genérico (entre 8 e 15 dígitos conforme recomendação ITU-T E.164)
  if (digits.length >= 8 && digits.length <= 15) {
    return {
      valid: true,
      cleanDigits: digits,
      e164: `+${digits}`,
      formatted: `+${digits}`,
      isBrazilian: false,
      countryCode: country.code,
    };
  }

  return {
    valid: false,
    cleanDigits: digits,
    e164: `+${digits}`,
    formatted: rawPhone,
    error: 'Número de telefone internacional inválido (deve ter entre 8 e 15 dígitos).',
    isBrazilian: false,
    countryCode: country.code,
  };
}

export interface PersonalizedMessageOptions {
  clientName: string;
  inviteUrl: string;
  locale?: SupportedLocale | string;
}

/**
 * Gera a mensagem personalizada de convite no WhatsApp nativamente nos 4 idiomas:
 * - Português brasileiro (pt-br)
 * - Inglês (en)
 * - Espanhol (es)
 * - Francês canadense (fr-ca)
 *
 * Tom pessoal e direto do desenvolvedor ("Aqui é o Miguel de Cassio Openheimer"),
 * explicação clara sobre o portal OpenPage, validade de 7 dias e link de uso único.
 */
export function buildPersonalizedWhatsAppMessage({
  clientName,
  inviteUrl,
  locale = 'pt-br',
}: PersonalizedMessageOptions): string {
  const firstName = extractFirstName(clientName);
  const normalizedLocale = (locale || 'pt-br').toLowerCase();

  switch (normalizedLocale) {
    case 'en':
      return (
        `Hello, ${firstName}! This is Miguel de Cassio Openheimer.\n\n` +
        `I have prepared your private access to the OpenPage client portal so we can follow the progress of your project with complete transparency.\n\n` +
        `To activate your account and choose your secure password, please use the official link below (valid for 7 days):\n${inviteUrl}\n\n` +
        `If you have any questions, feel free to reach out to me here!`
      );

    case 'es':
      return (
        `¡Hola, ${firstName}! Aquí Miguel de Cassio Openheimer.\n\n` +
        `He preparado tu acceso exclusivo al portal de clientes OpenPage para que podamos dar seguimiento al desarrollo de tu proyecto con total transparencia.\n\n` +
        `Para activar tu cuenta y configurar tu contraseña segura, utiliza el siguiente enlace oficial (válido por 7 días):\n${inviteUrl}\n\n` +
        `¡Cualquier duda, estoy a tu entera disposición por aquí!`
      );

    case 'fr-ca':
    case 'fr':
      return (
        `Bonjour ${firstName}! Ici Miguel de Cassio Openheimer.\n\n` +
        `J'ai préparé votre accès exclusif au portail client OpenPage afin de suivre l'avancement de votre projet en toute transparence.\n\n` +
        `Pour activer votre compte et créer votre mot de passe sécurisé, veuillez utiliser le lien officiel ci-dessous (valide pendant 7 jours) :\n${inviteUrl}\n\n` +
        `N'hésitez pas si vous avez la moindre question, je reste à votre disposition ici!`
      );

    case 'pt-br':
    case 'pt':
    default:
      return (
        `Olá, ${firstName}! Aqui é o Miguel de Cassio Openheimer.\n\n` +
        `Preparei o seu acesso exclusivo ao portal do cliente OpenPage para acompanharmos o desenvolvimento do seu projeto com total transparência.\n\n` +
        `Para ativar sua conta e definir sua senha segura, utilize o link oficial abaixo (válido por 7 dias):\n${inviteUrl}\n\n` +
        `Qualquer dúvida, estou à disposição por aqui!`
      );
  }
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
