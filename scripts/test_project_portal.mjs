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

console.log('\nTODOS OS TESTES AUTOMATIZADOS DO PORTAL PASSARAM COM SUCESSO!');
