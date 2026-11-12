const { chromium } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.route('https://vision.test/**', route => route.fulfill({
    contentType: 'text/html', body: '<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box;margin:0}:root{--font-manrope:Arial}</style></head><body><div id="root"></div></body></html>',
  }));
  await page.goto('https://vision.test/?populated=1&niche=coffee_shop');
  await page.addStyleTag({ content: fs.readFileSync('app/globals.css', 'utf8') });
  await page.addStyleTag({ content: fs.readFileSync('work/vision/after.css', 'utf8') });
  await page.addScriptTag({ content: fs.readFileSync('work/vision/after.js', 'utf8') });
  await page.getByTestId('dashboard').waitFor();
  fs.mkdirSync('work/vision/editing', { recursive: true });
  for (const tab of ['team', 'customers', 'operations']) {
    await page.locator(`aside button[data-tab="${tab}"]`).click();
    const addButton = page.getByRole('button', { name: tab === 'operations' ? 'Adicionar +' : 'Adicionar', exact: true }).first();
    await addButton.click();
    const form = page.locator('form[class*="recordForm"]').first();
    await form.waitFor();
    await page.waitForTimeout(280);
    const metrics = await page.evaluate(() => {
      const root = document.querySelector('[data-saas-view]');
      const form = root.querySelector('form[class*="recordForm"]');
      const panel = form.closest('[id^="person-editor"]');
      const add = root.querySelector('button[class*="editorAddButton"]');
      const heading = root.querySelector('[class*="recordsHeading"] h2, [class*="recordsView"] > div:first-child > h2');
      return {
        headingSize: parseFloat(getComputedStyle(heading).fontSize),
        panelTransition: panel ? getComputedStyle(panel).transitionProperty : 'not-applicable',
        buttonBackground: add ? getComputedStyle(add).backgroundColor : 'not-applicable',
        formWidth: form.getBoundingClientRect().width,
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    assert(metrics.headingSize <= 30, `${tab}: heading too large`);
    if (tab !== 'operations') assert(metrics.panelTransition.includes('grid-template-rows'), `${tab}: no panel opening transition`);
    if (tab !== 'operations') assert.notEqual(metrics.buttonBackground, 'rgba(0, 0, 0, 0)', `${tab}: add button has no surface`);
    assert(metrics.formWidth > 400 && !metrics.overflow, `${tab}: dispersed or overflowing form`);
    await page.screenshot({ path: `work/vision/editing/${tab}-add-1440.png` });
    if (tab === 'team') {
      await addButton.click();
      await page.waitForTimeout(360);
      const closed = await page.locator('[id^="person-editor"]').first().evaluate(el => ({ height: el.getBoundingClientRect().height, hidden: el.getAttribute('aria-hidden') }));
      assert(closed.height < 2 && closed.hidden === 'true', 'team: editor did not animate closed');
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Abrir navegação' }).click();
  await page.locator('aside button[data-tab="customers"]').click();
  await page.getByRole('button', { name: 'Adicionar', exact: true }).first().click();
  await page.waitForTimeout(280);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await page.screenshot({ path: 'work/vision/editing/customers-add-390.png' });
  await browser.close();
  console.log('PASS editing: team, customers and operations forms are compact, animated and within desktop/mobile viewports.');
})().catch(error => { console.error(error); process.exit(1); });
