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
import { getWhatsAppCloudApiConfig } from '../lib/whatsapp/cloud-api.ts';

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
assert.equal(mediumPass.hasMinLength, true);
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

// 5. WhatsApp Integration Tests
// 5.1 Validação e normalização de telefones
const validSpCell = validateAndFormatPhone('(11) 98765-4321');
assert.equal(validSpCell.valid, true);
assert.equal(validSpCell.cleanDigits, '5511987654321');
assert.equal(validSpCell.e164, '+5511987654321');
assert.equal(validSpCell.formatted, '+55 (11) 98765-4321');

const validRaw = validateAndFormatPhone('21999998888');
assert.equal(validRaw.valid, true);
assert.equal(validRaw.cleanDigits, '5521999998888');

const validWithZero = validateAndFormatPhone('011988887777');
assert.equal(validWithZero.valid, true);
assert.equal(validWithZero.cleanDigits, '5511988887777');

const validFixed = validateAndFormatPhone('1134567890');
assert.equal(validFixed.valid, true);
assert.equal(validFixed.cleanDigits, '551134567890');

const invalidDdd = validateAndFormatPhone('(05) 99999-9999');
assert.equal(invalidDdd.valid, false);

const invalidCellMissing9 = validateAndFormatPhone('(11) 88765-4321');
assert.equal(invalidCellMissing9.valid, false);

const emptyPhone = validateAndFormatPhone('');
assert.equal(emptyPhone.valid, false);

const validInternational = validateAndFormatPhone('+1 415 555 2671');
assert.equal(validInternational.valid, true);
assert.equal(validInternational.isBrazilian, false);

// 5.2 Extração do primeiro nome
assert.equal(extractFirstName('Miguel de Cassio Openheimer'), 'Miguel');
assert.equal(extractFirstName('ana beatriz costa'), 'Ana');

// 5.3 Mensagem personalizada de WhatsApp
const waMsg = buildPersonalizedWhatsAppMessage({
  clientName: 'Roberto Carlos',
  inviteUrl: 'https://openpage-blush.vercel.app/cliente/ativar?token=xyz123',
});
assert.ok(waMsg.includes('Olá, Roberto!'));
assert.ok(waMsg.includes('Miguel de Cassio Openheimer'));
assert.ok(waMsg.includes('https://openpage-blush.vercel.app/cliente/ativar?token=xyz123'));
assert.ok(waMsg.includes('7 dias'));

// 5.4 URL Click-to-chat do wa.me
const waUrl = buildClickToChatUrl('5511987654321', waMsg);
assert.ok(waUrl.startsWith('https://wa.me/5511987654321?text='));
assert.ok(waUrl.includes(encodeURIComponent('Olá, Roberto!')));

// 5.5 Arquitetura WhatsApp Cloud API
const cloudConfig = getWhatsAppCloudApiConfig();
assert.equal(typeof cloudConfig.configured, 'boolean');
console.log('✓ Testes de validação de telefone, wa.me e WhatsApp Cloud API: PASSOU');

console.log('\nTODOS OS TESTES AUTOMATIZADOS DO PORTAL PASSARAM COM SUCESSO!');
