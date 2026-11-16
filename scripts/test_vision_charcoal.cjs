const { chromium } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  fs.mkdirSync('work/vision/charcoal', { recursive: true });
  await page.route('https://vision.test/**', route => route.fulfill({ contentType: 'text/html', body: '<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box;margin:0}body{margin:0}</style></head><body><div id="root"></div></body></html>' }));
  const font = fs.readFileSync('public/brand/Manrope-variable.ttf').toString('base64');
  async function open(query, width = 1440, before = false) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('https://vision.test/?' + query);
    await page.addStyleTag({ content: fs.readFileSync('app/globals.css', 'utf8') });
    await page.addStyleTag({ content: `@font-face{font-family:Manrope;src:url(data:font/ttf;base64,${font});font-weight:200 800}:root{--font-manrope:Manrope}` });
    await page.addStyleTag({ content: fs.readFileSync(before ? '/tmp/openpage-before.css' : 'work/vision/after.css', 'utf8') });
    await page.addScriptTag({ content: fs.readFileSync(before ? '/tmp/openpage-before.js' : 'work/vision/after.js', 'utf8') });
    await page.getByTestId('dashboard').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
  }
  if (fs.existsSync('/tmp/openpage-before.css') && fs.existsSync('/tmp/openpage-before.js')) {
    await open('populated=1&niche=coffee_shop', 1440, true);
    await page.screenshot({ path: 'work/vision/charcoal/before-dashboard-1440.png', fullPage: true });
  }
  for (const width of [390, 768, 1440]) {
    await open('populated=1&niche=coffee_shop', width);
    assert.equal(await page.locator('[data-tone]').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(20, 20, 20)');
    await page.screenshot({ path: `work/vision/charcoal/dashboard-${width}.png`, fullPage: true });
    if (width <= 1024) await page.getByRole('button', { name: 'Abrir navegação' }).click();
    await page.locator('aside button[data-tab="team"]').click();
    const add = page.getByRole('button', { name: 'Adicionar', exact: true }).first();
    await page.keyboard.press('Tab');
    await add.focus();
    assert.equal(await add.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
    assert.equal(await add.evaluate(el => getComputedStyle(el).borderRadius), '12px');
    await add.hover();
    await add.click();
    await page.waitForTimeout(350);
    assert.equal(await add.getAttribute('aria-expanded'), 'true');
    assert.equal(await add.evaluate(el => getComputedStyle(el).color), 'rgb(22, 22, 22)', 'Expanded add button needs dark text on its light brand surface, including hover');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.screenshot({ path: `work/vision/charcoal/team-${width}.png`, fullPage: true });
    if (width <= 1024) await page.getByRole('button', { name: 'Abrir navegação' }).click();
    await page.locator('aside button[data-tab="analytics"]').click();
    await page.getByRole('group', { name: 'Filtro de período analítico' }).waitFor();
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Analytics overflow at ${width}`);
    const chart = page.getByLabel('Gráfico analítico de evolução temporal com curvas Bézier');
    await chart.focus();
    await page.keyboard.press('ArrowLeft');
    const chartBounds = await chart.boundingBox();
    const logicalWidth = await chart.getAttribute('viewBox');
    assert(Math.abs(Number(logicalWidth.split(' ')[2]) - chartBounds.width) < 2, 'Graph must keep labels at readable size within the card');
    await page.keyboard.press('Tab');
    await page.mouse.move(0, 0);
    await page.screenshot({ path: `work/vision/charcoal/analytics-${width}.png`, fullPage: true });
  }
  await open('niche=clothing_store', 390);
  assert(await page.locator('[class*="chartEmpty"]').count());
  await page.screenshot({ path: 'work/vision/charcoal/empty-390.png', fullPage: true });
  await page.getByRole('button', { name: /Notificações:/ }).click();
  const close = page.getByRole('button', { name: 'Fechar', exact: true });
  assert(await close.evaluate(el => el === document.activeElement));
  await page.keyboard.press('Escape');
  assert(await page.getByRole('button', { name: /Notificações:/ }).evaluate(el => el === document.activeElement));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: /Notificações:/ }).click();
  assert.equal(await page.locator('[class*="notificationPanel"]').evaluate(el => getComputedStyle(el).animationDuration), '1e-05s');
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS charcoal surfaces, actual Manrope font, populated/empty states, responsive Analytics, add/focus/click, notification keyboard focus and reduced motion. Component fixture, no auth changes.');
})().catch(error => { console.error(error); process.exit(1); });
