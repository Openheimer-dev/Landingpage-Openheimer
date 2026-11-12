const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || (process.platform === 'win32' ? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" : "/usr/bin/chromium"),
    args: ["--no-sandbox"],
  });

  const page = await browser.newPage();
  const afterDir = path.resolve("work/vision/after_screenshots");
  fs.mkdirSync(afterDir, { recursive: true });

  await page.route("https://vision.test/**", (r) => {
    const p = new URL(r.request().url()).pathname;
    if (p.startsWith("/saas/")) {
      return r.fulfill({
        contentType: "image/png",
        body: fs.readFileSync("public" + p),
      });
    }
    return r.fulfill({
      contentType: "text/html",
      body: '<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box;margin:0}:root{--font-manrope:Arial}body{margin:0}</style></head><body><div id="root"></div></body></html>',
    });
  });

  async function open(query, width = 1440) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("https://vision.test/?populated=1&automation=1&" + query);
    await page.addStyleTag({ content: fs.readFileSync("app/globals.css", "utf8") });
    await page.addStyleTag({ content: fs.readFileSync("work/vision/after.css", "utf8") });
    await page.addScriptTag({ content: fs.readFileSync("work/vision/after.js", "utf8") });
    await page.getByTestId("dashboard").waitFor({ timeout: 10000 });
    await page.waitForTimeout(300);
  }

  const niches = ["coffee_shop", "barbershop", "clothing_store"];
  const tabs = [
    "dashboard",
    "analytics",
    "operations",
    "catalog",
    "team",
    "customers",
    "billing",
    "diagnosis",
    "rescue",
    "settings",
    "support",
  ];

  for (const niche of niches) {
    console.log(`Capturing AFTER screenshots for niche: ${niche}...`);
    await open(`niche=${niche}`, 1440);

    for (const tab of tabs) {
      const tabBtn = page.locator(`aside button[data-tab="${tab}"]`);
      if (await tabBtn.count() > 0) {
        await tabBtn.click();
        await page.waitForTimeout(350);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({
          path: `${afterDir}/after-${niche}-${tab}-1440.png`,
          fullPage: true,
        });
      }
    }

    // Mobile viewports (390px)
    await open(`niche=${niche}`, 390);
    for (const tab of ["dashboard", "analytics", "operations"]) {
      const tabBtn = page.locator(`aside button[data-tab="${tab}"]`);
      if (await tabBtn.count() > 0) {
        await page.getByRole("button", { name: "Abrir navegação" }).click();
        await tabBtn.click();
        await page.waitForTimeout(350);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({
          path: `${afterDir}/after-${niche}-${tab}-390.png`,
          fullPage: true,
        });
      }
    }
  }

  await browser.close();
  console.log("Successfully captured all AFTER screenshots into work/vision/after_screenshots/");
})().catch((err) => {
  console.error("After capture error:", err);
  process.exit(1);
});
