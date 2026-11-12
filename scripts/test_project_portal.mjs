import assert from 'node:assert/strict';
import { progress } from '../lib/projects/model.ts';
import { evaluatePassword } from '../lib/auth/password.ts';
import {
  inviteEmailTemplate,
  verificationOtpEmailTemplate,
  passwordResetEmailTemplate,
  accountActivatedEmailTemplate,
  projectUpdateEmailTemplate,
  supportReplyEmailTemplate,
} from '../lib/email/templates/index.ts';
import { isTestingRestrictionError, getAuthorizedTestEmail } from '../lib/email/mailer.ts';
import {
  validateAndFormatPhone,
  extractFirstName,
  buildPersonalizedWhatsAppMessage,
  buildClickToChatUrl,
} from '../lib/whatsapp/phone.ts';
import {
  getWhatsAppCloudApiConfig,
  mapLocaleToMetaLanguageCode,
} from '../lib/whatsapp/cloud-api.ts';
import {
  getCountryInfo,
  suggestLocaleForCountry,
  isValidCountryCode,
  COUNTRIES,
} from '../lib/whatsapp/countries.ts';

// 1. Progress calculation tests
assert.equal(progress([]), 0);
assert.equal(progress(Array.from({ length: 6 }, () => ({ status: 'pending' }))), 0);
assert.equal(progress([{ status: 'completed' }, ...Array.from({ length: 5 }, () => ({ status: 'pending' }))]), 17);
assert.equal(progress(Array.from({ length: 6 }, () => ({ status: 'completed' }))), 100);
console.log('✓ Testes de progresso de etapas: PASSOU');

// 2. Password validation tests
const emptyPass = evaluatePassword('');
assert.equal(emptyPass.isValid, false);
assert.equal(emptyPass.score, 0);

const weakPass = evaluatePassword('12345');
assert.equal(weakPass.isValid, false);
assert.equal(weakPass.score, 1);

const mediumPass = evaluatePassword('Abc12345');
assert.equal(mediumPass.hasMinLength, false);
assert.equal(mediumPass.hasUppercase, true);
assert.equal(mediumPass.hasLowercase, true);
assert.equal(mediumPass.hasNumber, true);
assert.equal(mediumPass.hasSpecial, false);
assert.equal(mediumPass.isValid, false);

const strongPass = evaluatePassword('S3cureP@ssword2026!');
assert.equal(strongPass.isValid, true);
assert.equal(strongPass.score, 4);

const commonPass = evaluatePassword('password123');
assert.equal(commonPass.isNotCommon, false);
assert.equal(commonPass.isValid, false);
console.log('✓ Testes de critérios e força de senha: PASSOU');

// 3. Email templates tests
const invite = inviteEmailTemplate({
  clientName: 'Miguel Cliente',
  inviteUrl: 'https://openpage-blush.vercel.app/cliente/ativar?token=test_token_123',
});
assert.ok(invite.subject.includes('OpenPage'));
assert.ok(invite.html.includes('https://openpage-blush.vercel.app/cliente/ativar?token=test_token_123'));
assert.ok(invite.html.includes('Miguel Cliente'));

const otp = verificationOtpEmailTemplate({
  clientName: 'Miguel',
  otp: '849201',
});
assert.ok(otp.html.includes('849201'));

const reset = passwordResetEmailTemplate({
  clientName: 'Miguel',
  resetUrl: 'https://openpage-blush.vercel.app/cliente/redefinir?token=xyz',
});
assert.ok(reset.html.includes('https://openpage-blush.vercel.app/cliente/redefinir?token=xyz'));

const activated = accountActivatedEmailTemplate({
  clientName: 'Miguel',
  portalUrl: 'https://openpage-blush.vercel.app/cliente/entrar',
});
assert.ok(activated.html.includes('https://openpage-blush.vercel.app/cliente/entrar'));

const update = projectUpdateEmailTemplate({
  clientName: 'Cliente VIP',
  projectName: 'Landing Page Advocacia',
  updateBody: 'Finalizada a diagramação das seções hero e depoimentos.',
  portalUrl: 'https://openpage-blush.vercel.app/cliente/projetos/123',
});
assert.ok(update.subject.includes('Landing Page Advocacia'));
assert.ok(update.html.includes('Finalizada a diagramação'));

const reply = supportReplyEmailTemplate({
  clientName: 'Cliente VIP',
  messageExcerpt: 'Já ajustei as cores conforme solicitado no chamado.',
  portalUrl: 'https://openpage-blush.vercel.app/cliente/suporte',
});
assert.ok(reply.html.includes('Já ajustei as cores'));
console.log('✓ Testes dos 6 templates transacionais de e-mail (Resend): PASSOU');

// 4. Test Resend testing mode restriction detection & authorized email
assert.equal(
  isTestingRestrictionError('You can only send testing emails to your own email address (mi.c.openheimer@gmail.com).'),
  true
);
assert.equal(
  isTestingRestrictionError('To send to other addresses, please verify your domain at resend.com/domains.'),
  true
);
assert.equal(isTestingRestrictionError('Connection timeout to SMTP server'), false);
assert.equal(getAuthorizedTestEmail(), 'mi.c.openheimer@gmail.com');
console.log('✓ Testes de detecção de modo de testes do Resend e e-mail autorizado: PASSOU');

// 5. WhatsApp & Internacionalização Tests
// 5.1 Validação e normalização de telefones brasileiros
const validSpCell = validateAndFormatPhone('(11) 98765-4321', 'BR');
assert.equal(validSpCell.valid, true);
assert.equal(validSpCell.cleanDigits, '5511987654321');
assert.equal(validSpCell.e164, '+5511987654321');
assert.equal(validSpCell.formatted, '+55 (11) 98765-4321');
assert.equal(validSpCell.isBrazilian, true);

const validRaw = validateAndFormatPhone('21999998888', 'BR');
assert.equal(validRaw.valid, true);
assert.equal(validRaw.cleanDigits, '5521999998888');

const validWithZero = validateAndFormatPhone('011988887777', 'BR');
assert.equal(validWithZero.valid, true);
assert.equal(validWithZero.cleanDigits, '5511988887777');

const validFixed = validateAndFormatPhone('1134567890', 'BR');
assert.equal(validFixed.valid, true);
assert.equal(validFixed.cleanDigits, '551134567890');

const invalidDdd = validateAndFormatPhone('(05) 99999-9999', 'BR');
assert.equal(invalidDdd.valid, false);

const invalidCellMissing9 = validateAndFormatPhone('(11) 88765-4321', 'BR');
assert.equal(invalidCellMissing9.valid, false);

const emptyPhone = validateAndFormatPhone('');
assert.equal(emptyPhone.valid, false);

// 5.2 Validação internacional sem prefixação forçada de +55
// EUA / Canadá (+1)
const validUS = validateAndFormatPhone('4155552671', 'US');
assert.equal(validUS.valid, true);
assert.equal(validUS.cleanDigits, '14155552671');
assert.equal(validUS.e164, '+14155552671');
assert.equal(validUS.formatted, '+1 (415) 555-2671');
assert.equal(validUS.isBrazilian, false);

// Portugal (+351)
const validPT = validateAndFormatPhone('912345678', 'PT');
assert.equal(validPT.valid, true);
assert.equal(validPT.cleanDigits, '351912345678');
assert.equal(validPT.e164, '+351912345678');
assert.equal(validPT.isBrazilian, false);

// Espanha (+34)
const validES = validateAndFormatPhone('612345678', 'ES');
assert.equal(validES.valid, true);
assert.equal(validES.cleanDigits, '34612345678');
assert.equal(validES.e164, '+34612345678');
assert.equal(validES.isBrazilian, false);

// México (+52)
const validMX = validateAndFormatPhone('5512345678', 'MX');
assert.equal(validMX.valid, true);
assert.equal(validMX.cleanDigits, '525512345678');
assert.equal(validMX.isBrazilian, false);

// França (+33) com 0 à esquerda
const validFR = validateAndFormatPhone('0612345678', 'FR');
assert.equal(validFR.valid, true);
assert.equal(validFR.cleanDigits, '33612345678');
assert.equal(validFR.isBrazilian, false);

// Entrada já com '+' explícito não deve duplicar DDI
const validInternationalPlus = validateAndFormatPhone('+1 415 555 2671', 'BR');
assert.equal(validInternationalPlus.valid, true);
assert.equal(validInternationalPlus.cleanDigits, '14155552671');
assert.equal(validInternationalPlus.isBrazilian, false);

// 5.3 Diretório de países e heurística de locale
assert.equal(isValidCountryCode('BR'), true);
assert.equal(isValidCountryCode('US'), true);
assert.equal(isValidCountryCode('CA'), true);
assert.equal(isValidCountryCode('PT'), true);
assert.equal(isValidCountryCode('ES'), true);
assert.equal(isValidCountryCode('FR'), true);
assert.equal(isValidCountryCode('XX'), false);

assert.equal(suggestLocaleForCountry('BR'), 'pt-br');
assert.equal(suggestLocaleForCountry('PT'), 'pt-br');
assert.equal(suggestLocaleForCountry('US'), 'en');
assert.equal(suggestLocaleForCountry('GB'), 'en');
assert.equal(suggestLocaleForCountry('ES'), 'es');
assert.equal(suggestLocaleForCountry('MX'), 'es');
assert.equal(suggestLocaleForCountry('FR'), 'fr-ca');
assert.equal(suggestLocaleForCountry('CA'), 'en'); // Canadá sugere 'en' mas permite 'fr-ca'

// 5.4 Mensagens multilíngues nativas do WhatsApp (PT, EN, ES, FR-CA)
const waMsgPT = buildPersonalizedWhatsAppMessage({
  clientName: 'Roberto Carlos',
  inviteUrl: 'https://openpage-blush.vercel.app/cliente/ativar?token=xyz123',
  locale: 'pt-br',
});
assert.ok(waMsgPT.includes('Olá, Roberto!'));
assert.ok(waMsgPT.includes('Miguel de Cassio Openheimer'));
assert.ok(waMsgPT.includes('https://openpage-blush.vercel.app/cliente/ativar?token=xyz123'));
assert.ok(waMsgPT.includes('7 dias'));

const waMsgEN = buildPersonalizedWhatsAppMessage({
  clientName: 'John Smith',
  inviteUrl: 'https://openpage-blush.vercel.app/cliente/ativar?token=xyz123',
  locale: 'en',
});
assert.ok(waMsgEN.includes('Hello, John!'));
assert.ok(waMsgEN.includes('This is Miguel de Cassio Openheimer.'));
assert.ok(waMsgEN.includes('valid for 7 days'));
assert.ok(waMsgEN.includes('https://openpage-blush.vercel.app/cliente/ativar?token=xyz123'));

const waMsgES = buildPersonalizedWhatsAppMessage({
  clientName: 'Carlos Santana',
  inviteUrl: 'https://openpage-blush.vercel.app/cliente/ativar?token=xyz123',
  locale: 'es',
});
assert.ok(waMsgES.includes('¡Hola, Carlos!'));
assert.ok(waMsgES.includes('Aquí Miguel de Cassio Openheimer.'));
assert.ok(waMsgES.includes('válido por 7 días'));
assert.ok(waMsgES.includes('https://openpage-blush.vercel.app/cliente/ativar?token=xyz123'));

const waMsgFR = buildPersonalizedWhatsAppMessage({
  clientName: 'Pierre Dubois',
  inviteUrl: 'https://openpage-blush.vercel.app/cliente/ativar?token=xyz123',
  locale: 'fr-ca',
});
assert.ok(waMsgFR.includes('Bonjour Pierre!'));
assert.ok(waMsgFR.includes('Ici Miguel de Cassio Openheimer.'));
assert.ok(waMsgFR.includes('valide pendant 7 jours'));
assert.ok(waMsgFR.includes('https://openpage-blush.vercel.app/cliente/ativar?token=xyz123'));

// 5.5 URL Click-to-chat do wa.me
const waUrl = buildClickToChatUrl('5511987654321', waMsgPT);
assert.ok(waUrl.startsWith('https://wa.me/5511987654321?text='));
assert.ok(waUrl.includes(encodeURIComponent('Olá, Roberto!')));

// 5.6 WhatsApp Cloud API e mapeamento de idiomas da Meta
assert.equal(mapLocaleToMetaLanguageCode('pt-br'), 'pt_BR');
assert.equal(mapLocaleToMetaLanguageCode('en'), 'en_US');
assert.equal(mapLocaleToMetaLanguageCode('es'), 'es_LA');
assert.equal(mapLocaleToMetaLanguageCode('fr-ca'), 'fr_CA');

const cloudConfig = getWhatsAppCloudApiConfig('en');
assert.equal(typeof cloudConfig.configured, 'boolean');
assert.equal(cloudConfig.templateLang, 'en_US');

console.log('✓ Testes de validação de telefone internacional, wa.me, países e WhatsApp Cloud API: PASSOU');

console.log('\nTODOS OS TESTES AUTOMATIZADOS DO PORTAL PASSARAM COM SUCESSO!');
