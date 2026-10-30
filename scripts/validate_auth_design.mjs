import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdir } from 'node:fs/promises';
const base = process.env.AUTH_DESIGN_BASE_URL || 'http://127.0.0.1:3002';
const browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium', args:['--no-sandbox']});
await mkdir('work/auth-captures', {recursive:true});
const page = await browser.newPage();
try {
  for (const width of [375,430,768,1024,1440]) {
    await page.setViewportSize({width,height:1000});
    for (const route of ['entrar','recuperar','confirmar','redefinir']) {
      await page.goto(`${base}/cliente/${route}`);
      await page.locator('h1').waitFor();
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),`Overflow ${width} ${route}`);
      assert.equal(await page.locator('h1').count(),1);
    }
    await page.goto(`${base}/cliente/entrar`);
    await page.screenshot({path:`work/auth-captures/login-${width}.png`,fullPage:true,animations:'disabled'});
  }
  await page.setViewportSize({width:1440,height:1000});
  await page.getByRole('button',{name:'Mostrar senha',exact:true}).click();
  assert.equal(await page.locator('input[name=password]').getAttribute('type'),'text');
  await page.getByRole('link',{name:'Esqueci minha senha',exact:true}).click();
  await page.getByRole('heading',{name:'Recuperar senha',exact:true}).waitFor();
  await page.route('**/api/auth/request-password-reset',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({status:true})}));
  await page.getByLabel('E-mail',{exact:true}).fill('test@example.invalid');
  await page.getByRole('button',{name:'Enviar instruções'}).click();
  await page.getByRole('status').filter({hasText:'Se houver uma conta habilitada'}).waitFor();
  await page.goto(`${base}/cliente/confirmar`);
  await page.route('**/api/auth/email-otp/send-verification-otp',r=>r.fulfill({status:200,contentType:'application/json',body:'{"success":true}'}));
  await page.route('**/api/auth/email-otp/verify-email',r=>r.fulfill({status:400,contentType:'application/json',body:'{"message":"Invalid OTP","code":"INVALID_OTP"}'}));
  await page.getByLabel('E-mail',{exact:true}).fill('test@example.invalid');
  await page.getByRole('button',{name:/Confirmar meu e-mail|Reenviar confirmação/}).first().click();
  await page.getByLabel('Código de confirmação').fill('123456');
  await page.getByRole('button',{name:'Confirmar meu e-mail'}).click();
  await page.getByRole('alert').filter({hasText:'Código inválido ou expirado'}).waitFor();
  await page.goto(`${base}/cliente/redefinir`);
  await page.getByRole('heading',{name:'Este link não está mais disponível.',exact:true}).waitFor();
  await page.getByRole('link',{name:'Solicitar novo link',exact:true}).waitFor();
  await page.goto(`${base}/cliente/redefinir?token=simulated-ui-token`);
  await page.getByLabel('Nova senha',{exact:true}).fill('test-long-password');
  await page.getByLabel('Confirmar nova senha').fill('test-wrong-password');
  await page.getByRole('button',{name:'Salvar nova senha'}).click();
  await page.getByText('As senhas precisam ser iguais.').waitFor();
  await page.getByLabel('Confirmar nova senha').fill('test-long-password');
  await page.route('**/api/auth/reset-password',r=>r.fulfill({status:200,contentType:'application/json',body:'{"status":true}'}));
  await page.getByRole('button',{name:'Salvar nova senha'}).click();
  await page.getByRole('heading',{name:'Senha atualizada!',exact:true}).waitFor();
  assert.equal(await page.locator('input[type=password]').count(),0);
  await page.getByRole('link',{name:'Ir para o login',exact:true}).waitFor();
  assert(!page.url().includes('token='));
  console.log('PASS: 20 responsive page checks; 5 captures; password visibility; recovery simulated success; OTP simulated error; missing reset token; mismatched passwords; simulated reset success removes form and token. No real emails or credentials used.');
} catch(error) { await page.screenshot({path:'work/auth-captures/failure.png',fullPage:true}); throw error; }
finally { await browser.close(); }
