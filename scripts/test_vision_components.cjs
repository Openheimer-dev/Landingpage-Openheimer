// Actual React components; fixture data and action transport. Not an authenticated E2E test.
const { chromium } = require("playwright");
const fs = require("fs");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error("BROWSER", e.message);
  });
  fs.mkdirSync("work/vision/after", { recursive: true });
  await page.route("https://vision.test/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.startsWith("/saas/"))
      return route.fulfill({
        contentType: "image/png",
        body: fs.readFileSync("public" + path),
      });
    return route.fulfill({
      contentType: "text/html",
      body: '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box;margin:0}body{margin:0;font-family:Arial}:root{--font-manrope:Arial}</style></head><body><div id="root"></div></body></html>',
    });
  });
  for (const niche of [
    "coffee_shop",
    "barbershop",
    "dentist",
    "clinic",
    "restaurant",
    "clothing_store",
  ])
    for (const width of [360, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(
        "https://vision.test/?" +
          (process.env.VISION_TEST_EMPTY ? "" : "populated=1&") +
          "niche=" +
          niche,
      );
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
      await page.waitForTimeout(250);
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "overflow " + niche + " " + width,
      );
      assert.equal(await page.locator("[class*=statCard]").count(), 4);
      assert.equal(await page.locator("[class*=cardGlass]").count(), 7);
      if (width > 1024) {
        const box = await page.locator("aside").boundingBox();
        assert(box.x >= 0 && box.width > 200, "desktop sidebar");
      } else {
        await page.getByRole("button", { name: "Abrir navegação" }).click();
        await page
          .locator("aside")
          .getByRole("button", { name: "Dashboard", exact: true })
          .waitFor();
        await page.keyboard.press("Escape");
      }
      await page.screenshot({
        path: `work/vision/after/${niche}-${width}.png`,
        fullPage: true,
      });
      if (width === 1440) {
        for (const language of ["EN", "ES", "FR", "PT"]) {
          await page
            .getByRole("button", { name: language, exact: true })
            .click();
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            "locale overflow",
          );
        }
        const buttons = page.locator("aside nav button");
        for (let i = 1; i < 5; i++) {
          await buttons.nth(i).click();
          await page.locator("[class*=recordsView]").first().waitFor();
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            "view overflow",
          );
        }
        await buttons.nth(1).click();
        if(!process.env.VISION_TEST_EMPTY){
          await page.getByRole('button',{name:'Adicionar +',exact:true}).click();
          await page.getByLabel('Cliente',{exact:true}).fill('Cliente de teste novo');
          await page.getByLabel('Telefone',{exact:true}).fill('11900000000');
          if(['barbershop','dentist','clinic'].includes(niche))await page.getByLabel('Data e hora',{exact:true}).fill('2026-11-10T10:30');
          await page.getByRole('button',{name:'Salvar',exact:true}).click();
          await page.waitForFunction(()=>window.fixtureActions?.length===1);
          await page.getByRole('combobox',{name:'Status Cliente de teste',exact:true}).selectOption('cancelled');
          await page.waitForFunction(()=>window.fixtureActions?.length===2);
        }
        await buttons.nth(2).click();
        await page
          .getByRole("button", { name: "Adicionar +", exact: true })
          .first()
          .click();
        await page.getByLabel("Nome", { exact: true }).fill("Item de teste");
        await page.getByRole("button", { name: "Salvar", exact: true }).click();
        await page.waitForFunction(() => window.fixtureActions?.length >= 1);
        assert(await page.evaluate(()=>window.fixtureActions.every(a=>a.tenantId==='00000000-0000-4000-8000-000000000001')));
        await page.screenshot({path:`work/vision/after/${niche}-catalog.png`,fullPage:true});
      }
      console.log("PASS", niche, width);
    }
  assert.deepEqual(errors, []);
  await browser.close();
  console.log(
    "PASS actual components: six niches x six widths; tabs, locales, drawer/Escape, catalog submission transport. Auth, DB persistence and isolation not covered.",
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
