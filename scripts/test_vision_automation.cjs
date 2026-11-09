const { chromium } = require("playwright"),
  fs = require("fs"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || (process.platform === 'win32' ? undefined : "/usr/bin/chromium"),
    args: ["--no-sandbox"],
  });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("https://vision.test/**", (r) => {
    const path = new URL(r.request().url()).pathname;
    return r.fulfill(
      path.startsWith("/saas/")
        ? { contentType: "image/png", body: fs.readFileSync("public" + path) }
        : {
            contentType: "text/html",
            body: '<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div></body></html>',
          },
    );
  });
  for (const niche of [
    "barbershop",
    "dentist",
    "clinic",
    "coffee_shop",
    "restaurant",
    "clothing_store",
  ])
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(
        `https://vision.test/?automation=1&populated=1&niche=${niche}`,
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
      if (width === 390 && (await page.locator('[data-tone="light"]').count()))
        assert.notEqual(
          await page
            .getByRole("button", { name: "Abrir navegação" })
            .evaluate((el) => getComputedStyle(el).color),
          "rgb(255, 255, 255)",
        );
      async function tab(id) {
        if (width < 1100)
          await page.getByRole("button", { name: "Abrir navegação" }).click();
        await page.locator(`aside button[data-tab="${id}"]`).click();
        await page.keyboard.press("Escape");
      }
      for (const id of [
        "billing",
        "settings",
        "rescue",
        "diagnosis",
        ...(["barbershop", "dentist", "clinic"].includes(niche)
          ? ["queue"]
          : []),
      ]) {
        await tab(id);
        await page.locator("[data-saas-view] h2").first().waitFor();
        if (
          niche === "barbershop" &&
          ["settings", "billing", "diagnosis"].includes(id)
        ) {
          fs.mkdirSync("work/vision/automation", { recursive: true });
          await page.screenshot({
            path: `work/vision/automation/${id}-${width}.png`,
            fullPage: true,
          });
        }
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${niche} ${width} ${id}`,
        );
      }
      if (width === 1440) {
        await tab("billing");
        await page
          .getByLabel("Descrição", { exact: true })
          .fill("TESTE material");
        await page.getByLabel("Categoria", { exact: true }).fill("Material");
        await page.getByLabel("Valor", { exact: true }).fill("25.50");
        await page.getByRole("button", { name: "Salvar", exact: true }).click();
        await page.waitForFunction(() => window.fixtureActions?.length === 1);
        const action = await page.evaluate(() => window.fixtureActions[0]);
        assert.equal(action.amountCents, 2550);
        assert.equal(action.tenantId, "00000000-0000-4000-8000-000000000001");
        assert.equal(action.status, "pending");
        await tab("diagnosis");
        await page
          .getByRole("button", { name: "Resumo de abertura", exact: true })
          .click();
        await page.waitForFunction(() => window.fixtureActions?.length === 2);
        await tab("settings");
        const form = page
          .locator("form")
          .filter({ has: page.getByLabel("Meta diária", { exact: true }) });
        await form.getByLabel("Meta diária", { exact: true }).fill("100.25");
        await form.getByRole("button", { name: "Salvar", exact: true }).click();
        await page.waitForFunction(() => window.fixtureActions?.length === 3);
        assert.equal(
          await page.evaluate(() => window.fixtureActions[2].dailyGoalCents),
          10025,
        );
      }
      console.log("PASS automation UI", niche, width);
    }
  for (const [locale, heading] of [
    ["en", "Financial ledger"],
    ["es", "Libro financiero"],
    ["fr-ca", "Grand livre"],
  ]) {
    await page.setViewportSize({ width: 390, height: 1000 });
    await page.goto(
      `https://vision.test/?automation=1&populated=1&niche=barbershop&locale=${locale}`,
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
    await page
      .locator('header button[aria-controls="saas-navigation"]')
      .click();
    await page.locator('aside button[data-tab="billing"]').click();
    await page.getByRole("heading", { name: heading, exact: true }).waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    console.log("PASS automation locale", locale);
  }
  assert.deepEqual(errors, []);
  await browser.close();
  console.log(
    "PASS 12 responsive automation scenarios and tenant-scoped form payloads. Fixture transport; authenticated persistence is separate.",
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
