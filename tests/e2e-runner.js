const { chromium } = require("playwright");

async function runTests() {
  console.log("Iniciando testes com Playwright no servidor local...");
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const routes = [
    { path: "/", name: "Início" },
    { path: "/servicos", name: "Serviços" },
    { path: "/planos", name: "Planos" },
    { path: "/sobre", name: "Sobre mim" },
    { path: "/certificados", name: "Certificados" },
    { path: "/contato", name: "Contato" },
  ];

  let errors = 0;

  for (const route of routes) {
    const consoleErrors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    const res = await page.goto(`http://localhost:3000${route.path}`, { waitUntil: "networkidle" });
    const status = res.status();

    if (status !== 200 || consoleErrors.length > 0) {
      console.error(`❌ Falha na rota ${route.path}: Status ${status}, Erros: ${consoleErrors.join(", ")}`);
      errors++;
    } else {
      console.log(`✅ Rota ${route.path} (${route.name}) carregada perfeitamente com status 200 sem erros.`);
    }

    const headerVisible = await page.locator("header").isVisible();
    const whatsappVisible = await page.locator('a[aria-label="Abrir conversa no WhatsApp comigo"]').isVisible();
    if (!headerVisible || !whatsappVisible) {
      console.error(`❌ Elementos globais ausentes na rota ${route.path}`);
      errors++;
    }
  }

  // Teste interativo de Planos
  console.log("Testando fluxo interativo de planos e WhatsApp...");
  await page.goto("http://localhost:3000/planos", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "2 anos de domínio" }).click();
  const price2Years = await page.getByText("R$ 550,00").first().isVisible();

  await page.getByRole("button", { name: "3 anos de domínio" }).click();
  const price3Years = await page.getByText("R$ 600,00").first().isVisible();

  if (price2Years && price3Years) {
    console.log("✅ Atualização de preço em tempo real no seletor de domínio validada com sucesso!");
  } else {
    console.error("❌ Falha na atualização do preço de domínio.");
    errors++;
  }

  // Teste interativo do Modal de Certificados
  console.log("Testando modal lightbox de certificados...");
  await page.goto("http://localhost:3000/certificados", { waitUntil: "networkidle" });
  const firstCert = page.locator(".cursor-pointer").first();
  await firstCert.click();
  const modalVisible = await page.locator("text=Certificado 1 de").isVisible();
  await page.keyboard.press("Escape");
  const modalClosed = !(await page.locator("text=Certificado 1 de").isVisible());

  if (modalVisible && modalClosed) {
    console.log("✅ Abertura de modal, visualização ampliada e fechamento com ESC funcionando perfeitamente.");
  } else {
    console.error("❌ Falha no comportamento do modal de certificados.");
    errors++;
  }

  // Teste de Navegação Sequencial
  console.log("Testando navegação sequencial entre páginas...");
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  await page.getByRole("link", { name: /Ver todos os serviços/i }).click();
  await page.waitForURL("http://localhost:3000/servicos");
  console.log("✅ Navegação sequencial Início -> Serviços OK");

  await page.getByRole("link", { name: /Ver meus planos e valores/i }).click();
  await page.waitForURL("http://localhost:3000/planos");
  console.log("✅ Navegação sequencial Serviços -> Planos OK");

  await browser.close();

  if (errors === 0) {
    console.log("\n🎉 TODOS OS TESTES PASSARAM COM 100% DE SUCESSO!");
    process.exit(0);
  } else {
    console.error(`\n❌ ${errors} teste(s) falharam.`);
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Erro na execução dos testes:", err);
  process.exit(1);
});
