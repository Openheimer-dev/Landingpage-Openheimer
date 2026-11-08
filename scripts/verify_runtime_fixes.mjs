import assert from 'node:assert/strict';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3009';

console.log('=== INICIANDO VALIDAÇÃO RUNTIME DOS FIXES ===');
console.log(`Testando contra: ${BASE_URL}\n`);

async function testPricing() {
  console.log('[1/3] Validando Planos e Remoção de Preços Fixos...');
  
  const expectations = [
    {
      locale: 'pt-br',
      cta: 'Faça um orçamento',
      badge: 'Sob consulta',
      planMsg: 'Gostaria de solicitar um orçamento para o Plano',
    },
    {
      locale: 'en',
      cta: 'Request a quote',
      badge: 'Custom quote',
      planMsg: 'request a quote for the',
    },
    {
      locale: 'es',
      cta: 'Solicita un presupuesto',
      badge: 'A medida',
      planMsg: 'solicitar un presupuesto para el Plan',
    },
    {
      locale: 'fr-ca',
      cta: 'Demander une soumission',
      badge: 'Sur mesure',
      planMsg: 'demander une soumission pour le forfait',
    },
  ];

  for (const exp of expectations) {
    const res = await fetch(`${BASE_URL}/${exp.locale}/planos`);
    assert.equal(res.status, 200, `Status inválido para /${exp.locale}/planos`);
    const html = await res.text();

    // 1. CTA "Faça um orçamento" localizado
    assert.ok(html.includes(exp.cta), `Falta CTA '${exp.cta}' em /${exp.locale}/planos`);
    
    // 2. Badge de orçamento ("Sob consulta", etc.)
    assert.ok(html.includes(exp.badge), `Falta badge '${exp.badge}' em /${exp.locale}/planos`);

    // 3. Ausência de preços predefinidos e parcelamentos antigos
    assert.ok(!html.includes('data-price'), `Encontrado 'data-price' em /${exp.locale}/planos`);
    assert.ok(!html.includes('R$ 799') && !html.includes('799/mês'), `Encontrado preço 799 em /${exp.locale}/planos`);
    assert.ok(!html.includes('R$ 680'), `Encontrado preço 680 em /${exp.locale}/planos`);
    assert.ok(!html.includes('R$ 49,99') && !html.includes('49,99/mês'), `Encontrado preço recorrente em /${exp.locale}/planos`);
    assert.ok(!html.includes('type="radio"') || !html.includes('name="plan-duration"'), `Radio selector de duração ainda presente em /${exp.locale}/planos`);

    // 4. WhatsApp link com mensagem de solicitação de orçamento
    assert.ok(html.includes('wa.me'), `Falta link do WhatsApp em /${exp.locale}/planos`);
    assert.ok(
      html.includes(encodeURIComponent(exp.planMsg)) || html.includes(exp.planMsg),
      `Mensagem do WhatsApp não reflete solicitação de orçamento em /${exp.locale}/planos`
    );

    console.log(`  ✓ /${exp.locale}/planos: CTA '${exp.cta}', Badge '${exp.badge}', Zero preços fixos.`);
  }
}

async function testNavbar() {
  console.log('\n[2/3] Validando Navbar e Seletor de Idiomas...');

  for (const loc of ['pt-br', 'en', 'es', 'fr-ca']) {
    const res = await fetch(`${BASE_URL}/${loc}`);
    assert.equal(res.status, 200, `Status inválido para /${loc}`);
    const html = await res.text();

    // 1. Verificar códigos curtos
    assert.ok(html.includes('PT') && html.includes('EN') && html.includes('ES') && html.includes('FR'), `Falta código curto no seletor em /${loc}`);

    // 2. Verificar ausência de emojis de bandeiras
    const flagEmojis = ['🇧🇷', '🇺🇸', '🇪🇸', '🇨🇦'];
    for (const flag of flagEmojis) {
      assert.ok(!html.includes(flag), `Emoji de bandeira '${flag}' encontrado em /${loc}`);
    }

    // 3. Verificar estrutura da navbar (.desktop-cta)
    assert.ok(html.includes('desktop-cta'), `Classe .desktop-cta não encontrada em /${loc}`);
    assert.ok(html.includes('lang-switcher'), `Seletor de idiomas não encontrado em /${loc}`);

    console.log(`  ✓ /${loc}: Códigos PT/EN/ES/FR presentes, Zero emojis de bandeira, .desktop-cta validado.`);
  }
}

async function testPasswordResetPage() {
  console.log('\n[3/3] Validando Rota e UI de Redefinição de Senha...');

  // 1. Acesso sem token deve exibir aviso de link inválido/expirado
  const resEmpty = await fetch(`${BASE_URL}/cliente/redefinir`);
  assert.equal(resEmpty.status, 200);
  const htmlEmpty = await resEmpty.text();
  assert.ok(
    htmlEmpty.includes('Este link não está mais disponível') || htmlEmpty.includes('Solicitar novo link'),
    'Página de redefinição sem token deve instruir o usuário'
  );
  console.log('  ✓ /cliente/redefinir (sem token): Estado de link inválido/expirado renderizado com segurança.');

  // 2. Acesso com token deve renderizar o formulário de nova senha e o checklist
  const resToken = await fetch(`${BASE_URL}/cliente/redefinir?token=test-valid-reset-token`);
  assert.equal(resToken.status, 200);
  const htmlToken = await resToken.text();
  assert.ok(
    htmlToken.includes('Nova senha') || htmlToken.includes('Redefinir senha'),
    'Página de redefinição com token deve renderizar os campos de senha'
  );
  console.log('  ✓ /cliente/redefinir?token=...: Formulário de nova senha renderizado com sucesso.');
}

async function run() {
  try {
    await testPricing();
    await testNavbar();
    await testPasswordResetPage();
    console.log('\n======================================================');
    console.log('TODOS OS TESTES DE RUNTIME PASSARAM COM 100% DE SUCESSO!');
    console.log('======================================================');
    process.exit(0);
  } catch (err) {
    console.error('\nFALHA NO TESTE DE RUNTIME:', err);
    process.exit(1);
  }
}

run();
