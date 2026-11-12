const { chromium } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  await page.route('https://vision.test/**', route => route.fulfill({contentType:'text/html',body:'<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box;margin:0}:root{--font-manrope:Arial}</style></head><body><div id="root"></div></body></html>'}));
  async function open(query, width) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('https://vision.test/?populated=1&' + query);
    await page.addStyleTag({ content: fs.readFileSync('app/globals.css','utf8') });
    await page.addStyleTag({ content: fs.readFileSync('work/vision/after.css','utf8') });
    await page.addScriptTag({ content: fs.readFileSync('work/vision/after.js','utf8') });
    await page.getByTestId('dashboard').waitFor();
  }
  fs.mkdirSync('work/vision/notifications',{recursive:true});
  for (const niche of ['barbershop','coffee_shop','restaurant','dentist','clinic','clothing_store']) {
    for (const width of [390,1440]) {
      await open('niche='+niche+'&country=MX&locale=es', width);
      await page.getByRole('button',{name:/Notificaciones: 1/}).click();
      const expected = ['barbershop','dentist','clinic'].includes(niche) ? 'Nueva cita registrada' : 'Nuevo pedido registrado';
      await page.getByText(expected,{exact:true}).waitFor();
      await page.waitForTimeout(240);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      const panelBounds = await page.locator('[class*="notificationPanel"]').boundingBox();
      assert(panelBounds && panelBounds.x >= 0 && panelBounds.x + panelBounds.width <= width, `notification panel clipped at ${width}px`);
      if(niche==='coffee_shop') await page.screenshot({path:`work/vision/notifications/${width}-mx.png`});
      await page.getByRole('button',{name:new RegExp(expected)}).click();
      assert.equal(await page.locator('aside button[data-tab="operations"]').getAttribute('aria-current'),'page');
      assert.equal(await page.evaluate(()=>window.fixtureActions?.length),1);
    }
  }
  for (const [locale,label] of [['pt-br','Notificações'],['en','Notifications'],['es','Notificaciones'],['fr-ca','Notifications']]) {
    await open('niche=coffee_shop&locale='+locale,1440);
    await page.getByRole('button',{name:new RegExp(label+': 1')}).click();
    assert(await page.getByText(label,{exact:true}).count());
    await page.locator('[class*="notificationPreferences"] input').first().click();
    assert.equal(await page.evaluate(()=>window.fixtureActions?.length),1);
  }
  await page.emulateMedia({ reducedMotion:'reduce' });
  await open('niche=barbershop&locale=pt-br',390);
  await page.getByRole('button',{name:/Notificações: 1/}).click();
  assert.equal(await page.locator('[class*="notificationPanel"]').evaluate(el=>getComputedStyle(el).animationDuration),'1e-05s');
  await browser.close();
  console.log('PASS notification center: six niches, two widths, four languages, preferences, navigation and reduced motion. Fixture actions only.');
})().catch(error=>{console.error(error);process.exit(1)});
