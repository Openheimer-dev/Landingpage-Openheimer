const { chromium } = require("playwright"),
  fs = require("fs"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || (process.platform === 'win32' ? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" : "/usr/bin/chromium"),
    args: ["--no-sandbox"],
  });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  fs.mkdirSync("work/vision/regional", { recursive: true });
  await page.route("https://vision.test/**", (r) => {
    const path = new URL(r.request().url()).pathname;
    if (path.startsWith("/saas/"))
      return r.fulfill({
        contentType: "image/png",
        body: fs.readFileSync("public" + path),
      });
    return r.fulfill({
      contentType: "text/html",
      body: '<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box;margin:0}:root{--font-manrope:Arial}body{margin:0}</style></head><body><div id="root"></div></body></html>',
    });
  });
  async function open(query, width = 1440) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("https://vision.test/?populated=1&" + query);
    await page.addStyleTag({
      content: fs.readFileSync("app/globals.css", "utf8"),
    });
    await page.addStyleTag({
      content: fs.readFileSync("work/vision/after.css", "utf8"),
    });
    await page.addScriptTag({
      content: fs.readFileSync("work/vision/after.js", "utf8"),
    });
    await page.getByTestId("dashboard").waitFor();
    await page.waitForTimeout(300);
    await page.evaluate(() => window.scrollTo(0, 0));
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.equal(
      await page.evaluate(() =>
        [...document.querySelectorAll('[data-tone], [data-tone] *')].some((element) =>
          /(?:linear|radial|conic)-gradient\(/.test(getComputedStyle(element).backgroundImage)
        )
      ),
      false,
      "SaaS surfaces must have no computed CSS gradients",
    );
    assert.equal(
      await page.getByRole("button", { name: /^(PT|EN|ES|FR)$/ }).count(),
      0,
    );
    assert.equal(await page.locator("aside h4").count(), 0);
  }
  for (const niche of [
    "coffee_shop",
    "barbershop",
    "dentist",
    "clinic",
    "restaurant",
    "clothing_store",
  ])
    for (const width of [360, 390, 768, 1024, 1440, 1920]) {
      await open("niche=" + niche, width);
      if (width > 1024) {
        const sidebar = await page.locator("aside").first().boundingBox();
        assert.equal(Math.round(sidebar.x), 0, "sidebar must touch the viewport's left edge");
        assert.equal(Math.round(sidebar.y), 0, "sidebar must touch the viewport's top edge");
      }
      if (width <= 1024) {
        await page.getByRole("button", { name: "Abrir navegação" }).click();
        await page.keyboard.press("Escape");
      }
      if (width === 1440) {
        for (const tab of [
          "operations",
          "customers",
          "team",
          "catalog",
          "billing",
          "analytics",
          "diagnosis",
          "rescue",
          "settings",
          "support",
        ]) {
          await page.locator(`aside button[data-tab="${tab}"]`).click();
          await page.locator("[data-saas-view] h2").first().waitFor();
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            niche + " " + tab,
          );
        }
        let actionCount=0;
        for(const tab of ['customers','team','catalog']){
          await page.locator(`aside button[data-tab="${tab}"]`).click();
          await page.getByRole('button',{name:tab==='catalog'?'Adicionar +':'Adicionar',exact:true}).first().click();
          await page.getByLabel('Nome',{exact:true}).fill('Registro de teste');
          await page.getByRole('button',{name:'Salvar',exact:true}).click();
          await page.waitForFunction(n=>window.fixtureActions?.length===n,++actionCount);
        }
        await page.locator('aside button[data-tab="settings"]').click();
        await page.getByRole('button',{name:'Salvar',exact:true}).click();
        await page.waitForFunction(n=>window.fixtureActions?.length===n,++actionCount);
        await page.locator('aside button[data-tab="operations"]').click();
        await page.getByRole('button',{name:'Adicionar +',exact:true}).click();
        await page.getByLabel('Cliente',{exact:true}).fill('Cliente de teste');
        await page.getByLabel('Telefone',{exact:true}).fill('11900000000');
        if(['barbershop','dentist','clinic'].includes(niche))await page.getByLabel('Data e hora',{exact:true}).fill('2026-11-10T10:30');
        await page.getByRole('button',{name:'Salvar',exact:true}).click();
        await page.waitForFunction(n=>window.fixtureActions?.length===n,++actionCount);
        await page.getByRole('combobox',{name:'Status Cliente de teste',exact:true}).selectOption('cancelled');
        await page.waitForFunction(n=>window.fixtureActions?.length===n,++actionCount);
        assert(await page.evaluate(()=>window.fixtureActions.every(a=>a.tenantId==='00000000-0000-4000-8000-000000000001')));
        await page.locator('aside button[data-tab="dashboard"]').click();
        await page.getByRole("button", { name: "Mês", exact: true }).click();
        await page.getByRole("button", { name: "Hoje", exact: true }).click();
        await page.getByRole("button", { name: "Semana", exact: true }).click();
      }
      await page.screenshot({
        path: `work/vision/regional/${niche}-${width}.png`,
        fullPage: true,
      });
      console.log("PASS regional layout", niche, width);
    }
  for (const [locale, country, intlLocale, currency, heading] of [
    ["pt-br", "BR", "pt-BR", "BRL", "Receita registrada"],
    ["en", "US", "en-US", "USD", "Recorded revenue"],
    ["en", "CA", "en-CA", "CAD", "Recorded revenue"],
    ["fr-ca", "CA", "fr-CA", "CAD", "Revenus enregistrés"],
    ["es", "MX", "es-MX", "MXN", "Ingresos registrados"],
    ["es", "AR", "es-AR", "ARS", "Ingresos registrados"],
    ["es", "ES", "es-ES", "EUR", "Ingresos registrados"],
    ["en", "GB", "en-GB", "GBP", "Recorded revenue"],
  ]) {
    await open("locale=" + locale + "&country=" + country + "&niche=coffee_shop");
    await page.getByText(heading, { exact: true }).first().waitFor();
    const display = new Intl.NumberFormat(intlLocale,{style:'currency',currency,currencyDisplay:['CAD','MXN','ARS','AUD'].includes(currency)?'code':'symbol'}).format(25);
    const statText=(await page.locator("[class*=statCard]").first().innerText()).replace(/\s/g,'');
    assert(statText.includes(display.replace(/\s/g,'')), `${country}: ${statText} expected ${display}`);
    assert.equal(
      await page.locator('aside button[data-tab="customers"]').count(),
      1,
    );
  }
  for (const [color, tone] of [
    ["%236f4e37", "dark"],
    ["%2314263d", "dark"],
    ["%23e8d8be", "dark"],
  ]) {
    await open("niche=coffee_shop&primary=" + color);
    assert.equal(
      await page.locator("[data-tone]").getAttribute("data-tone"),
      tone,
    );
    await page.screenshot({
      path: `work/vision/regional/theme-${tone}-${color.slice(3)}.png`,
      fullPage: true,
    });
  }
  assert.deepEqual(errors, []);
  await browser.close();
  console.log(
    "PASS 36 responsive scenarios, 4 automatic locales/currencies, 10 tabs, 3 tone/palette cases. Component fixture; real auth not covered.",
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
