import { test, expect } from "@playwright/test";

const routes = [
  { path: "/", title: "Início" },
  { path: "/servicos", title: "Serviços" },
  { path: "/planos", title: "Planos" },
  { path: "/sobre", title: "Sobre mim" },
  { path: "/certificados", title: "Certificados" },
  { path: "/contato", title: "Contato" },
];

test.describe("Miguel Openheimer Portfolio - Testes Automatizados", () => {
  for (const route of routes) {
    test(`Rota ${route.path} deve carregar sem erros de console ou 404`, async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") {
          consoleErrors.push(msg.text());
        }
      });

      const response = await page.goto(`http://localhost:3000${route.path}`);
      expect(response?.status()).toBe(200);

      // Header visível em todas as rotas
      await expect(page.locator("header")).toBeVisible();

      // Botão flutuante de WhatsApp presente
      await expect(page.locator('a[aria-label="Abrir conversa no WhatsApp comigo"]')).toBeVisible();

      // Sem erros no console
      expect(consoleErrors).toHaveLength(0);
    });
  }

  test("Fluxo de escolha de planos e WhatsApp na página /planos", async ({ page }) => {
    await page.goto("http://localhost:3000/planos");

    // Preço inicial de 1 ano
    await expect(page.getByText("R$ 500,00")).toBeVisible();

    // Clica em '2 anos de domínio'
    await page.getByRole("button", { name: "2 anos de domínio" }).click();
    await expect(page.getByText("R$ 550,00")).toBeVisible();

    // Clica em '3 anos de domínio'
    await page.getByRole("button", { name: "3 anos de domínio" }).click();
    await expect(page.getByText("R$ 600,00")).toBeVisible();

    // Verifica se o link do WhatsApp foi atualizado corretamente
    const proButton = page.getByRole("link", { name: /no WhatsApp/i }).nth(1);
    const href = await proButton.getAttribute("href");
    expect(href).toContain("wa.me");
    expect(href).toContain("3%20anos");
  });

  test("Página de certificados deve abrir modal e fechar com ESC", async ({ page }) => {
    await page.goto("http://localhost:3000/certificados");

    // Clica no primeiro card de certificado
    const firstCard = page.locator(".cursor-pointer").first();
    await firstCard.click();

    // Modal deve estar visível
    const modal = page.locator("text=Certificado 1 de");
    await expect(modal).toBeVisible();

    // Pressiona ESC para fechar
    await page.keyboard.press("Escape");
    await expect(modal).not.toBeVisible();
  });

  test("Navegação sequencial de próxima página funciona", async ({ page }) => {
    await page.goto("http://localhost:3000/");
    await page.getByRole("link", { name: /Ver todos os serviços/i }).click();
    await expect(page).toHaveURL("http://localhost:3000/servicos");

    await page.getByRole("link", { name: /Ver meus planos e valores/i }).click();
    await expect(page).toHaveURL("http://localhost:3000/planos");
  });
});
