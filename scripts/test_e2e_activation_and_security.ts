import Module from 'module';

// Mock server-only in CJS loader
const originalRequire = (Module.prototype as any).require;
(Module.prototype as any).require = function (id: string) {
  if (id === 'server-only') return {};
  return originalRequire.apply(this, arguments);
};

process.loadEnvFile('.env.local');

import assert from 'node:assert/strict';
import { randomBytes, createHash } from 'node:crypto';

async function runE2E() {
  console.log('=== TESTE E2E DE ATIVAÇÃO, PAÍS, WHATSAPP E SEGURANÇA ===\n');

  // Dynamic imports after mocking server-only
  const { db, getPool } = await import('../lib/db');
  const { clients, invitations } = await import('../lib/db/schema');
  const { eq } = await import('drizzle-orm');
  const {
    validateInvitationToken,
    activateClientAccount,
  } = await import('../lib/projects/invitations');
  const {
    validateAndFormatPhone,
    buildPersonalizedWhatsAppMessage,
  } = await import('../lib/whatsapp/phone');
  const { suggestLocaleForCountry } = await import('../lib/whatsapp/countries');

  const pool = getPool();
  const database = db();
  const testSuffix = randomBytes(4).toString('hex');
  const testEmail = `fictitious_client_${testSuffix}@example.com`;
  const testName = `Cliente Fictício ${testSuffix}`;

  let createdClientId: string | null = null;
  let createdUserId: string | null = null;

  try {
    // ----------------------------------------------------
    // 1. Cadastrar cliente com país estrangeiro (EUA) e locale sugerido (EN)
    // ----------------------------------------------------
    console.log('[1] Cadastrando cliente de teste (País: US, Locale: en)...');
    const country = 'US';
    const suggestedLocale = suggestLocaleForCountry(country);
    assert.equal(suggestedLocale, 'en');

    const phoneValidation = validateAndFormatPhone('4155552671', country);
    assert.equal(phoneValidation.valid, true);
    assert.equal(phoneValidation.e164, '+14155552671');
    assert.equal(phoneValidation.isBrazilian, false);

    const [newClient] = await database
      .insert(clients)
      .values({
        name: testName,
        email: testEmail,
        country_code: country,
        preferred_locale: suggestedLocale,
        phone: phoneValidation.e164,
        whatsapp_consent: false,
      })
      .returning();

    createdClientId = newClient.id;
    assert.ok(createdClientId);
    assert.equal(newClient.country_code, 'US');
    assert.equal(newClient.preferred_locale, 'en');
    assert.equal(newClient.whatsapp_consent, false);
    console.log('✓ Cliente cadastrado com sucesso no banco Neon (ID:', createdClientId, ')');

    // ----------------------------------------------------
    // 2. Preparar convite e link seguro oficial de ativação
    // ----------------------------------------------------
    console.log('\n[2] Gerando link de ativação oficial e mensagem WhatsApp...');
    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://openpage-blush.vercel.app';
    const inviteUrl = `${siteUrl.replace(/\/$/, '')}/cliente/ativar?token=${rawToken}`;

    await database.insert(invitations).values({
      client_id: createdClientId,
      token_hash: tokenHash,
      expires_at: expiresAt,
      status: 'pending',
    });
    console.log('✓ Link de ativação gerado com sucesso (token temporário de 7 dias)');

    // Testar mensagem WhatsApp nativa em inglês
    const waMessage = buildPersonalizedWhatsAppMessage({
      clientName: testName,
      inviteUrl,
      locale: 'en',
    });
    assert.ok(waMessage.includes('Hello, Cliente!'));
    assert.ok(waMessage.includes('This is Miguel de Cassio Openheimer.'));
    assert.ok(waMessage.includes('valid for 7 days'));
    assert.ok(waMessage.includes(inviteUrl));
    console.log('✓ Mensagem nativa em inglês verificada com sucesso');

    // ----------------------------------------------------
    // 3. Testes de segurança: token inválido e expirado
    // ----------------------------------------------------
    console.log('\n[3] Validando regras de segurança do token...');
    const invalidCheck = await validateInvitationToken('invalid_token_1234567890');
    assert.equal(invalidCheck.valid, false);
    console.log('✓ Token adulterado rejeitado corretamente');

    // Simular expiração
    await pool.query(
      "UPDATE openpage_invitations SET expires_at = now() - interval '1 day' WHERE client_id = $1",
      [createdClientId]
    );
    const expiredCheck = await validateInvitationToken(rawToken);
    assert.equal(expiredCheck.valid, false);
    assert.equal(expiredCheck.expired, true);
    console.log('✓ Token expirado rejeitado corretamente');

    // Restaurar validade para teste de ativação
    await pool.query(
      "UPDATE openpage_invitations SET expires_at = now() + interval '7 days' WHERE client_id = $1",
      [createdClientId]
    );
    const validCheck = await validateInvitationToken(rawToken);
    assert.equal(validCheck.valid, true);
    console.log('✓ Token restaurado e validado');

    // ----------------------------------------------------
    // 4. Testes de ativação e criação de senha segura
    // ----------------------------------------------------
    console.log('\n[4] Testando submissão de senha e ativação da conta...');

    // 4.1 Senha fraca -> deve rejeitar
    const weakFormData = new FormData();
    weakFormData.set('token', rawToken);
    weakFormData.set('password', '12345');
    weakFormData.set('confirmPassword', '12345');
    const weakRes = await activateClientAccount(weakFormData);
    assert.equal(weakRes.success, false);
    assert.ok(weakRes.error?.includes('segurança'));
    console.log('✓ Senha fraca rejeitada');

    // 4.2 Senhas divergentes -> deve rejeitar
    const mismatchFormData = new FormData();
    mismatchFormData.set('token', rawToken);
    mismatchFormData.set('password', 'S3cureP@ssword2026!');
    mismatchFormData.set('confirmPassword', 'DifferentP@ssword2026!');
    const mismatchRes = await activateClientAccount(mismatchFormData);
    assert.equal(mismatchRes.success, false);
    assert.ok(mismatchRes.error?.includes('coincidem'));
    console.log('✓ Senhas divergentes rejeitadas');

    // 4.3 Senha válida -> ativação bem-sucedida!
    const strongPassword = 'S3cureP@ssword2026!';
    const validFormData = new FormData();
    validFormData.set('token', rawToken);
    validFormData.set('password', strongPassword);
    validFormData.set('confirmPassword', strongPassword);

    const activateRes = await activateClientAccount(validFormData);
    assert.equal(activateRes.success, true);
    console.log('✓ Ativação concluída com sucesso!');

    // ----------------------------------------------------
    // 5. Verificar consistência no banco Neon
    // ----------------------------------------------------
    console.log('\n[5] Verificando consistência no Neon Auth e no banco...');
    const [updatedClient] = await database
      .select()
      .from(clients)
      .where(eq(clients.id, createdClientId));

    assert.ok(updatedClient.user_id, 'client.user_id deve estar preenchido');
    assert.equal(updatedClient.enabled, true);
    createdUserId = updatedClient.user_id;

    // Verificar se o usuário existe em neon_auth.user
    const neonUserRes = await pool.query(
      'SELECT id, email, "emailVerified" FROM neon_auth.user WHERE id = $1',
      [createdUserId]
    );
    assert.equal(neonUserRes.rows.length, 1);
    console.log('✓ Usuário criado e vinculado no Neon Auth (User ID:', createdUserId, ')');

    // Verificar se o convite foi marcado como accepted
    const [updatedInvite] = await database
      .select()
      .from(invitations)
      .where(eq(invitations.client_id, createdClientId));
    assert.equal(updatedInvite.status, 'accepted');
    assert.ok(updatedInvite.accepted_at);
    console.log('✓ Convite marcado como accepted com timestamp');

    // ----------------------------------------------------
    // 6. Teste de Idempotência e Replay (Dupla submissão)
    // ----------------------------------------------------
    console.log('\n[6] Testando tentativa de reativação com o mesmo convite...');
    const replayRes = await activateClientAccount(validFormData);
    assert.equal(replayRes.success, false);
    assert.ok(replayRes.error?.includes('já foi utilizado'));
    console.log('✓ Re-ativação com convite já aceito prevenida com sucesso');

    // ----------------------------------------------------
    // 7. Teste de login com a nova senha criada
    // ----------------------------------------------------
    console.log('\n[7] Testando autenticação upstream com as credenciais criadas...');
    const baseUrl = process.env.NEON_AUTH_BASE_URL;
    const loginRes = await fetch(`${baseUrl}/sign-in/email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://openpage-blush.vercel.app',
        'x-neon-auth-proxy': 'nextjs',
      },
      body: JSON.stringify({
        email: testEmail,
        password: strongPassword,
      }),
    });
    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    assert.equal(loginData.user.id, createdUserId);
    console.log('✓ Login com a nova senha efetuado com sucesso upstream no Neon Auth!');

    console.log('\n=== TODOS OS TESTES E2E PASSARAM COM 100% DE SUCESSO! ===');
  } finally {
    // Limpeza completa e segura dos dados de teste
    console.log('\nLimpando registros temporários de teste...');
    if (createdClientId) {
      await pool.query('DELETE FROM openpage_audit WHERE target_id = $1', [createdClientId]);
      await pool.query('DELETE FROM openpage_invitations WHERE client_id = $1', [createdClientId]);
      await pool.query('DELETE FROM openpage_clients WHERE id = $1', [createdClientId]);
    }
    if (createdUserId) {
      await pool.query('DELETE FROM neon_auth.session WHERE "userId" = $1', [createdUserId]);
      await pool.query('DELETE FROM neon_auth.account WHERE "userId" = $1', [createdUserId]);
      await pool.query('DELETE FROM neon_auth.user WHERE id = $1', [createdUserId]);
    }
    console.log('✓ Ambiente de teste higienizado.');
    await pool.end();
  }
}

runE2E().catch(err => {
  console.error('\n❌ ERRO NO TESTE E2E:', err);
  process.exit(1);
});
