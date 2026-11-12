const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const base = process.env.OPENPAGE_TEST_URL || "http://127.0.0.1:3107";
const languages = [
  ["en", "Good to have you here.", "Reset your password", "This page wandered off."],
  ["es", "Qué bueno verte aquí.", "Recuperar contraseña", "Esta página se perdió."],
  ["fr-ca", "Heureux de vous retrouver.", "Réinitialiser le mot de passe", "Cette page s'est égarée."],
  ["pt-br", "Bom ter você aqui.", "Recuperar senha", "Opa, esta página se perdeu."],
];

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium", args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push({ url: page.url(), message: error.message }));
  fs.mkdirSync("work/vision/locale", { recursive: true });
  try {
    for (const [locale, loginTitle, recoverTitle, missingTitle] of languages) {
      const home = await page.goto(`${base}/${locale}`);
      assert.equal(home.status(), 200);
      assert.equal((await page.context().cookies()).find((cookie) => cookie.name === "NEXT_LOCALE")?.value, locale);

      await page.goto(`${base}/sobre`);
      assert.equal(new URL(page.url()).pathname, `/${locale}/sobre`);

      const login = await page.goto(`${base}/cliente/entrar`);
      assert.equal(login.status(), 200);
      await page.getByRole("heading", { name: loginTitle }).waitFor();
      await page.getByRole("link", { name: /Forgot password|Olvidé mi contraseña|Mot de passe oublié|Esqueci minha senha/ }).click();
      await page.getByRole("heading", { name: recoverTitle }).waitFor();
      if (locale === "en") await page.screenshot({ path: "work/vision/locale/login-recover-en.png" });

      const missing = await page.goto(`${base}/${locale}/pagina-inexistente-openpage`);
      assert.equal(missing.status(), 404);
      await page.getByRole("heading", { name: missingTitle }).waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      if (locale === "en") await page.screenshot({ path: "work/vision/locale/404-en-1440.png" });
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${base}/en/pagina-inexistente-openpage`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.screenshot({ path: "work/vision/locale/404-en-390.png", fullPage: true });
    assert.deepEqual(errors, []);
    console.log("PASS locale persists across site/login/recovery; localized 404 returns 404 in 4 languages; mobile/reduced-motion render.");
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
