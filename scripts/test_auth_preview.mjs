import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const base = process.env.AUTH_TEST_BASE_URL;
if (!base || process.env.AUTH_TEST_CONFIRM_ISOLATED !== 'yes') throw new Error('Set AUTH_TEST_BASE_URL and AUTH_TEST_CONFIRM_ISOLATED=yes for an isolated preview');
if (new URL(base).hostname === 'openpage-blush.vercel.app') throw new Error('Production is forbidden');
const accounts = ['A','B'].map(suffix => {
  const email = process.env[`AUTH_TEST_${suffix}_EMAIL`];
  const password = process.env[`AUTH_TEST_${suffix}_PASSWORD`];
  const project = process.env[`AUTH_TEST_${suffix}_PROJECT_ID`];
  if (!email || !password || !project) throw new Error(`Missing account ${suffix} configuration`);
  return { email, password, project };
});
assert.notEqual(accounts[0].email, accounts[1].email);
assert.notEqual(accounts[0].project, accounts[1].project);
const browser = await chromium.launch({ headless: true });
async function protectedContext() {
  const context = await browser.newContext();
  const token = process.env.VERCEL_OIDC_TOKEN;
  if (token) {
    const origin = new URL(base).origin;
    // Keep the short-lived Vercel credential restricted to the preview origin.
    await context.route('**/*', async route => {
      const request = route.request();
      if (new URL(request.url()).origin !== origin) return route.continue();
      return route.continue({ headers: { ...request.headers(), 'x-vercel-trusted-oidc-idp-token': token } });
    });
  }
  return context;
}
try {
  for (let i=0;i<accounts.length;i++) {
    const account = accounts[i]; const other = accounts[1-i];
    const context = await protectedContext(); const page = await context.newPage();
    await page.goto(`${base}/admin`); assert.match(new URL(page.url()).pathname, /cliente\/entrar/);
    await page.getByLabel('E-mail', {exact:true}).fill(account.email);
    await page.getByLabel('Senha', {exact:true}).fill(account.password);
    await page.getByRole('button', {name:'Entrar', exact:true}).click();
    await page.waitForURL(url => url.pathname === '/cliente');
    await page.reload(); assert.equal(new URL(page.url()).pathname, '/cliente');
    const own = await page.goto(`${base}/cliente/projetos/${account.project}`); assert.equal(own.status(),200);
    const forbidden = await page.goto(`${base}/cliente/projetos/${other.project}`); assert.equal(forbidden.status(),404);
    await page.goto(`${base}/admin`); assert.equal(new URL(page.url()).pathname, '/cliente');
    const cookies = await context.cookies();
    assert(cookies.some(cookie => cookie.httpOnly), 'Expected HttpOnly session cookie');
    await page.getByRole('button', {name:'Sair da conta'}).click();
    await page.waitForURL(url => url.pathname === '/cliente/entrar');
    await page.goto(`${base}/cliente`); assert.equal(new URL(page.url()).pathname,'/cliente/entrar');
    await context.close(); console.log(`Account ${i+1}: login, reload, ownership, IDOR rejection, admin denial, logout passed`);
  }
  // Sending mail is an explicit opt-in and uses only the test account mailbox.
  if (process.env.AUTH_TEST_SEND_RESET === 'yes') {
    const resetContext = await protectedContext(); const page = await resetContext.newPage(); await page.goto(`${base}/cliente/entrar`);
    await page.getByLabel('E-mail', {exact:true}).fill(accounts[0].email);
    const responsePromise = page.waitForResponse(r => r.url().includes('/api/auth/request-password-reset') && r.request().method()==='POST');
    await page.getByRole('button', {name:'Esqueci minha senha'}).click();
    assert((await responsePromise).ok());
    console.log('Reset API accepted request; mailbox delivery and reset-link completion still require verification');
    await resetContext.close();
  } else console.log('Password reset not tested: AUTH_TEST_SEND_RESET is disabled');
} finally { await browser.close(); }
