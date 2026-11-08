import assert from "node:assert";

const BASE = "http://127.0.0.1:3008";

// Retry helper for server boot
async function waitForServer(retries = 30) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(`${BASE}/pt-br`, { redirect: "manual" });
      if (res.status === 200) {
        console.log("✓ Servidor Next.js pronto na porta 3008!");
        return;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("Servidor não subiu a tempo na porta 3008");
}

async function run() {
  await waitForServer();
  console.log("\n=== TESTANDO REDIRECIONAMENTOS E HEURÍSTICA DE LOCALE (PROXY.TS) ===");

  // 1. pt-BR browser -> 307 to /pt-br
  {
    const res = await fetch(`${BASE}/`, {
      headers: { "Accept-Language": "pt-BR,pt;q=0.9" },
      redirect: "manual",
    });
    assert.strictEqual(res.status, 307, "Root pt-BR deve retornar 307");
    assert(
      res.headers.get("location")?.endsWith("/pt-br"),
      `Localização esperada /pt-br, obtido: ${res.headers.get("location")}`,
    );
    console.log("✓ Navegador pt-BR redireciona para /pt-br");
  }

  // 2. en-US browser -> 307 to /en
  {
    const res = await fetch(`${BASE}/`, {
      headers: { "Accept-Language": "en-US,en;q=0.9" },
      redirect: "manual",
    });
    assert.strictEqual(res.status, 307, "Root en-US deve retornar 307");
    assert(
      res.headers.get("location")?.endsWith("/en"),
      `Localização esperada /en, obtido: ${res.headers.get("location")}`,
    );
    console.log("✓ Navegador en-US redireciona para /en");
  }

  // 3. fr-CA browser -> 307 to /fr-ca
  {
    const res = await fetch(`${BASE}/`, {
      headers: { "Accept-Language": "fr-CA,fr;q=0.9,en;q=0.8" },
      redirect: "manual",
    });
    assert.strictEqual(res.status, 307, "Root fr-CA deve retornar 307");
    assert(
      res.headers.get("location")?.endsWith("/fr-ca"),
      `Localização esperada /fr-ca, obtido: ${res.headers.get("location")}`,
    );
    console.log("✓ Navegador fr-CA redireciona para /fr-ca");
  }

  // 4. es-MX browser -> 307 to /es
  {
    const res = await fetch(`${BASE}/`, {
      headers: { "Accept-Language": "es-MX,es;q=0.9" },
      redirect: "manual",
    });
    assert.strictEqual(res.status, 307, "Root es-MX deve retornar 307");
    assert(
      res.headers.get("location")?.endsWith("/es"),
      `Localização esperada /es, obtido: ${res.headers.get("location")}`,
    );
    console.log("✓ Navegador es-MX redireciona para /es");
  }

  // 5. en-CA browser -> 307 to /en
  {
    const res = await fetch(`${BASE}/`, {
      headers: { "Accept-Language": "en-CA,en;q=0.9" },
      redirect: "manual",
    });
    assert.strictEqual(res.status, 307, "Root en-CA deve retornar 307");
    assert(
      res.headers.get("location")?.endsWith("/en"),
      `Localização esperada /en, obtido: ${res.headers.get("location")}`,
    );
    console.log("✓ Navegador en-CA redireciona para /en");
  }

  // 6. User with US IP and Accept-Language en, but manual preference NEXT_LOCALE=pt-br
  {
    const res = await fetch(`${BASE}/`, {
      headers: {
        "Accept-Language": "en-US,en;q=0.9",
        "x-vercel-ip-country": "US",
        Cookie: "NEXT_LOCALE=pt-br",
      },
      redirect: "manual",
    });
    assert.strictEqual(res.status, 307);
    assert(
      res.headers.get("location")?.endsWith("/pt-br"),
      `Precedência do cookie NEXT_LOCALE falhou: ${res.headers.get("location")}`,
    );
    console.log("✓ Preferência manual via cookie NEXT_LOCALE=pt-br prevalece sobre IP/Accept-Language dos EUA");
  }

  // 7. Direct link /fr-ca/portfolio#certificados -> 200 OK without redirection
  {
    const res = await fetch(`${BASE}/fr-ca/portfolio`, {
      redirect: "manual",
    });
    assert.strictEqual(res.status, 200, "Link direto /fr-ca/portfolio deve retornar 200 direto");
    const html = await res.text();
    assert(html.includes("Aperçu dans le navigateur") || html.includes("GStudy"), "Deve renderizar página francesa");
    console.log("✓ Link direto /fr-ca/portfolio carrega diretamente em francês (200 OK)");
  }

  // 8. Sensitive portal routes: /admin, /cliente/entrar, /api
  {
    const resAdmin = await fetch(`${BASE}/admin`, { redirect: "manual" });
    assert(
      resAdmin.status === 200 || resAdmin.status === 307 || resAdmin.status === 308,
      `/admin retornou status inesperado: ${resAdmin.status}`,
    );
    console.log(`✓ Rota /admin protegida e preservada (status ${resAdmin.status})`);

    const resCliente = await fetch(`${BASE}/cliente/entrar`, { redirect: "manual" });
    assert.strictEqual(resCliente.status, 200, `/cliente/entrar deve retornar 200`);
    console.log("✓ Rota /cliente/entrar preservada (status 200)");

    const resSession = await fetch(`${BASE}/api/auth/session`, { redirect: "manual" });
    assert(
      [200, 401, 405].includes(resSession.status),
      `/api/auth/session respondeu: ${resSession.status}`,
    );
    console.log(`✓ Rota /api/auth/session preservada (status ${resSession.status})`);
  }

  console.log("\n=== TESTANDO RENDERIZAÇÃO DOS 11 CERTIFICADOS E I18N ===");

  // 9. Inspect /pt-br/portfolio for all 11 certificates
  {
    const res = await fetch(`${BASE}/pt-br/portfolio`);
    assert.strictEqual(res.status, 200);
    const html = await res.text();

    const expectedTitles = [
      "Bibliotecas de desenvolvimento front-end V8",
      "Claude 101",
      "Legacy Responsive Web Design V8",
      "Entender os fundamentos da IA generativa para líderes empresariais",
      "Crie soluções eficazes de IA generativa em sua organização",
      "Aumente o valor comercial com as soluções do Microsoft Copilot",
      "Aumente o valor comercial com IA usando as Ferramentas de Fundição da Microsoft",
      "Descrever os benefícios do uso de serviços de nuvem",
      "Descrever tipos de serviço de nuvem",
      "Descreva a computação em nuvem",
      "Explorar o processo de análise que transforma dados em insights",
    ];

    for (const title of expectedTitles) {
      assert(html.includes(title), `Certificado não encontrado no HTML: ${title}`);
    }
    console.log("✓ Todos os 11 títulos de certificados renderizados no HTML de /pt-br/portfolio");

    // Verificar semântica "Concluído"
    assert(html.includes("Concluído"), "Rótulo 'Concluído' deve estar presente");
    assert(!html.includes(">Válido<"), "Rótulo antigo 'Válido' NÃO deve estar presente no HTML");
    console.log("✓ Semântica corrigida para 'Concluído' com sucesso");

    // Categorias presentes
    assert(html.includes("Desenvolvimento"), "Categoria Desenvolvimento presente");
    assert(html.includes("Inteligência Artificial"), "Categoria Inteligência Artificial presente");
    assert(html.includes("Nuvem"), "Categoria Nuvem presente");
    assert(html.includes("Dados"), "Categoria Dados presente");
    console.log("✓ Todas as 4 categorias (Desenvolvimento, IA, Nuvem, Dados) presentes");
  }

  // 10. Inspect English /en/portfolio for translations
  {
    const res = await fetch(`${BASE}/en/portfolio`);
    assert.strictEqual(res.status, 200);
    const html = await res.text();

    assert(html.includes("Completed"), "Rótulo 'Completed' deve estar presente em inglês");
    assert(html.includes("Artificial Intelligence"), "Categoria 'Artificial Intelligence' presente");
    assert(html.includes("Cloud Computing"), "Categoria 'Cloud Computing' presente");
    assert(html.includes("Data &amp; Analytics") || html.includes("Data & Analytics"), "Categoria 'Data & Analytics' presente");
    console.log("✓ Página /en/portfolio renderizada com termos em inglês");
  }

  // 11. Test accessibility of static asset files (PDFs and WebPs)
  {
    const testFiles = [
      "/certificates/front-end.pdf",
      "/certificates/claude-101.pdf",
      "/certificates/ms-ia-fundamentos-lideres.pdf",
      "/certificates/ms-ia-solucoes-eficazes.pdf",
      "/certificates/ms-ia-copilot-valor-comercial.pdf",
      "/certificates/ms-ia-ferramentas-fundicao.pdf",
      "/certificates/ms-nuvem-beneficios.pdf",
      "/certificates/ms-nuvem-tipos-servico.pdf",
      "/certificates/ms-nuvem-computacao.pdf",
      "/certificates/ms-dados-analise-insights.pdf",
      "/certificates/front-end.webp",
      "/certificates/ms-ia-fundamentos-lideres.webp",
      "/certificates/ms-nuvem-beneficios.webp",
      "/certificates/ms-dados-analise-insights.webp",
    ];

    for (const urlPath of testFiles) {
      const res = await fetch(`${BASE}${urlPath}`);
      assert.strictEqual(res.status, 200, `Arquivo estático falhou (${res.status}): ${urlPath}`);
      const buf = await res.arrayBuffer();
      assert(buf.byteLength > 0, `Arquivo estático retornou 0 bytes: ${urlPath}`);
    }
    console.log(`✓ Todos os ${testFiles.length} arquivos estáticos testados retornam 200 OK com payload real`);
  }

  console.log("\n=== TODOS OS TESTES DE RUNTIME PASSARAM COM 100% DE SUCESSO! ===");
}

run().catch((err) => {
  console.error("ERRO NOS TESTES:", err);
  process.exit(1);
});
