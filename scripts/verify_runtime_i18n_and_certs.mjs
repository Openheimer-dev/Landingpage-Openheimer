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

  // 4. es-ES browser -> 307 to /es
  {
    const res = await fetch(`${BASE}/`, {
      headers: { "Accept-Language": "es-ES,es;q=0.9" },
      redirect: "manual",
    });
    assert.strictEqual(res.status, 307, "Root es-ES deve retornar 307");
    assert(
      res.headers.get("location")?.endsWith("/es"),
      `Localização esperada /es, obtido: ${res.headers.get("location")}`,
    );
    console.log("✓ Navegador es-ES redireciona para /es");
  }

  // 5. Geolocation header x-vercel-ip-country fallback (BR -> pt-br)
  {
    const res = await fetch(`${BASE}/`, {
      headers: { "x-vercel-ip-country": "BR" },
      redirect: "manual",
    });
    assert.strictEqual(res.status, 307);
    assert(res.headers.get("location")?.endsWith("/pt-br"));
    console.log("✓ Header x-vercel-ip-country: BR redireciona para /pt-br");
  }

  // 6. Cookie persistence OPENPAGE_LOCALE=en overrides Accept-Language
  {
    const res = await fetch(`${BASE}/`, {
      headers: {
        "Accept-Language": "pt-BR,pt;q=0.9",
        Cookie: "OPENPAGE_LOCALE=en",
      },
      redirect: "manual",
    });
    assert.strictEqual(res.status, 307);
    assert(res.headers.get("location")?.endsWith("/en"));
    console.log("✓ Cookie OPENPAGE_LOCALE prevalece sobre Accept-Language");
  }

  // 7. Sitemap XML validation
  {
    const res = await fetch(`${BASE}/sitemap.xml`);
    assert.strictEqual(res.status, 200);
    const text = await res.text();
    assert(text.includes("<loc>https://openheimer.com.br/pt-br</loc>"));
    assert(text.includes("<loc>https://openheimer.com.br/en</loc>"));
    assert(text.includes("<loc>https://openheimer.com.br/es</loc>"));
    assert(text.includes("<loc>https://openheimer.com.br/fr-ca</loc>"));
    assert(text.includes('hreflang="pt-BR"'));
    assert(text.includes('hreflang="en"'));
    assert(text.includes('hreflang="es"'));
    assert(text.includes('hreflang="fr-CA"'));
    console.log("✓ sitemap.xml servido com hreflang multilíngue");
  }

  // 8. Robots.txt validation
  {
    const res = await fetch(`${BASE}/robots.txt`);
    assert.strictEqual(res.status, 200);
    const text = await res.text();
    assert(text.includes("Sitemap: https://openheimer.com.br/sitemap.xml"));
    console.log("✓ robots.txt servido com link para sitemap");
  }

  // 9. Inspect /pt-br/portfolio for all 13 certificates and localized titles
  {
    const res = await fetch(`${BASE}/pt-br/portfolio`);
    assert.strictEqual(res.status, 200);
    const html = await res.text();

    const expectedTitlesPt = [
      "Introdução à Cibersegurança",
      "Bibliotecas de desenvolvimento front-end V8",
      "Legacy Responsive Web Design V8",
      "Claude Code 101",
      "Claude 101",
      "Entender os fundamentos da IA generativa para líderes empresariais",
      "Crie soluções eficazes de IA generativa em sua organização",
      "Aumente o valor comercial com as soluções do Microsoft Copilot",
      "Aumente o valor comercial com IA usando as Ferramentas de Fundição da Microsoft",
      "Descrever os benefícios do uso de serviços de nuvem",
      "Descrever tipos de serviço de nuvem",
      "Descreva a computação em nuvem",
      "Explorar o processo de análise que transforma dados em insights",
    ];

    for (const title of expectedTitlesPt) {
      assert(html.includes(title), `Certificado não encontrado no HTML: ${title}`);
    }
    console.log("✓ Todos os 13 títulos de certificados renderizados no HTML de /pt-br/portfolio");

    // Verificar semântica "Concluído"
    assert(html.includes("Concluído"), "Rótulo 'Concluído' deve estar presente");
    assert(!html.includes(">Válido<"), "Rótulo antigo 'Válido' NÃO deve estar presente no HTML");
    console.log("✓ Semântica corrigida para 'Concluído' com sucesso");

    // Destaque presente
    assert(html.includes("Destaque"), "Badge 'Destaque' deve estar presente");
    assert(html.includes("Cibersegurança"), "Categoria Cibersegurança presente");
    assert(html.includes("Desenvolvimento"), "Categoria Desenvolvimento presente");
    assert(html.includes("Inteligência Artificial"), "Categoria Inteligência Artificial presente");
    assert(html.includes("Nuvem"), "Categoria Nuvem presente");
    assert(html.includes("Dados"), "Categoria Dados presente");
    console.log("✓ Categorias (Destaques, Cibersegurança, Desenvolvimento, IA, Nuvem, Dados) presentes");
  }

  // 10. Inspect English /en/portfolio for translations
  {
    const res = await fetch(`${BASE}/en/portfolio`);
    assert.strictEqual(res.status, 200);
    const html = await res.text();

    assert(html.includes("Completed"), "Rótulo 'Completed' deve estar presente em inglês");
    assert(html.includes("Featured"), "Rótulo 'Featured' deve estar presente em inglês");
    assert(html.includes("Introduction to Cybersecurity"), "Título 'Introduction to Cybersecurity' presente em inglês");
    assert(html.includes("Front End Development Libraries V8"), "Título 'Front End Development Libraries V8' presente em inglês");
    assert(html.includes("Cybersecurity"), "Categoria 'Cybersecurity' presente");
    assert(html.includes("Artificial Intelligence"), "Categoria 'Artificial Intelligence' presente");
    assert(html.includes("Cloud Computing"), "Categoria 'Cloud Computing' presente");
    assert(html.includes("Data &amp; Analytics") || html.includes("Data & Analytics"), "Categoria 'Data & Analytics' presente");
    console.log("✓ Página /en/portfolio renderizada com títulos e termos em inglês");
  }

  // 11. Test accessibility of static asset files (PDFs and WebPs)
  {
    const testFiles = [
      "/certificates/cisco-cybersecurity.pdf",
      "/certificates/cisco-cybersecurity.webp",
      "/certificates/claude-code-101.pdf",
      "/certificates/claude-code-101.webp",
      "/certificates/front-end.pdf",
      "/certificates/front-end.webp",
      "/certificates/web-design.pdf",
      "/certificates/web-design.webp",
      "/certificates/claude-101.pdf",
      "/certificates/claude-101.webp",
      "/certificates/ms-ia-fundamentos-lideres.pdf",
      "/certificates/ms-ia-solucoes-eficazes.pdf",
      "/certificates/ms-ia-copilot-valor-comercial.pdf",
      "/certificates/ms-ia-ferramentas-fundicao.pdf",
      "/certificates/ms-nuvem-beneficios.pdf",
      "/certificates/ms-nuvem-tipos-servico.pdf",
      "/certificates/ms-nuvem-computacao.pdf",
      "/certificates/ms-dados-analise-insights.pdf",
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
