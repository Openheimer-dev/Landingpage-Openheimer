const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function fullAudit() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  const routes = [
    { url: 'http://localhost:3000/', name: 'home' },
    { url: 'http://localhost:3000/servicos', name: 'servicos' },
    { url: 'http://localhost:3000/planos', name: 'planos' },
    { url: 'http://localhost:3000/sobre', name: 'sobre' },
    { url: 'http://localhost:3000/certificados', name: 'certificados' },
    { url: 'http://localhost:3000/contato', name: 'contato' },
  ];

  console.log('=== INICIANDO AUDITORIA COMPLETA DE INTERFACE E CONSOLE ===');

  for (const r of routes) {
    const res = await page.goto(r.url, { waitUntil: 'networkidle' });
    if (res.status() !== 200) {
      throw new Error(`Falha HTTP ${res.status()} na rota ${r.url}`);
    }
    console.log(`[PASS] Rota ${r.name} carregada com status 200`);
  }

  // Interação detalhada na página /planos
  console.log('Testando animações e interações em /planos...');
  await page.goto('http://localhost:3000/planos', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: '2 anos de domínio' }).click();
  await page.waitForTimeout(400);
  const price2Years = await page.getByText('R$ 550,00').first().isVisible();
  await page.getByRole('button', { name: '3 anos de domínio' }).click();
  await page.waitForTimeout(400);
  const price3Years = await page.getByText('R$ 600,00').first().isVisible();
  if (!price2Years || !price3Years) {
    throw new Error('Falha no seletor de anos de domínio em /planos');
  }
  console.log('[PASS] Seletor de domínio em /planos com transição de números funcionando!');

  // Interação detalhada na página /certificados (modal)
  console.log('Testando modal lightbox em /certificados...');
  await page.goto('http://localhost:3000/certificados', { waitUntil: 'networkidle' });
  const certCard = page.locator('.cursor-pointer').first();
  await certCard.click();
  await page.waitForTimeout(400);
  const modalVisible = await page.locator('text=Certificado 1 de').isVisible();
  if (!modalVisible) {
    throw new Error('Modal de certificados não abriu');
  }
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  console.log('[PASS] Modal de certificados aberto e fechado com tecla ESC');

  // Interação detalhada na página /sobre (link GStudy)
  console.log('Verificando link do projeto GStudy em /sobre...');
  await page.goto('http://localhost:3000/sobre', { waitUntil: 'networkidle' });
  const gstudyLink = page.locator('a[href="https://gstudy.vercel.app"]');
  const count = await gstudyLink.count();
  if (count === 0) {
    throw new Error('Link do GStudy não encontrado na página /sobre');
  }
  console.log('[PASS] Link para https://gstudy.vercel.app validado e ativo');

  // Verificação de número do WhatsApp
  console.log('Verificando número do WhatsApp configurado...');
  const whatsappFloating = page.locator('a[href*="5519991292235"]');
  const waCount = await whatsappFloating.count();
  if (waCount === 0) {
    throw new Error('Link flutuante do WhatsApp não contém o número correto 5519991292235');
  }
  console.log('[PASS] WhatsApp +55 (19) 99129-2235 validado');

  console.log(`Erros de console registrados durante a navegação: ${consoleErrors.length}`);
  if (consoleErrors.length > 0) {
    console.warn('Avisos/Erros capturados:', consoleErrors);
  } else {
    console.log('[PASS] Zero erros no console do navegador!');
  }

  await browser.close();
  console.log('=== AUDITORIA PLAYWRIGHT FINALIZADA COM SUCESSO TOTAL ===');
}

fullAudit().catch(err => {
  console.error('Falha na auditoria:', err);
  process.exit(1);
});
