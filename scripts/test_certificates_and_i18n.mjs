import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { certificates, getCertificateTitle } from "../lib/content.ts";
import {
  supportedLocales,
  defaultLocale,
  isSupportedLocale,
  normalizeLocale,
  detectLocaleFromAcceptLanguage,
  detectLocaleFromCountry,
  localeLabels,
  formatCertificateDate,
} from "../lib/i18n/config.ts";
import { getDictionary } from "../lib/i18n/index.ts";
import sitemap from "../app/sitemap.ts";
import robots from "../app/robots.ts";

console.log("=== INICIANDO TESTES DE CERTIFICADOS E I18N ===");

// 1. TESTES DOS 13 CERTIFICADOS
console.log("\n[1] Verificando galeria de 13 certificados...");
assert.strictEqual(
  certificates.length,
  13,
  `Esperado 13 certificados, encontrado: ${certificates.length}`,
);

const allIds = [
  "cisco-cybersecurity",
  "front-end",
  "web-design",
  "claude-code-101",
  "claude-101",
  "ms-ia-fundamentos-lideres",
  "ms-ia-solucoes-eficazes",
  "ms-ia-copilot-valor-comercial",
  "ms-ia-ferramentas-fundicao",
  "ms-nuvem-beneficios",
  "ms-nuvem-tipos-servico",
  "ms-nuvem-computacao",
  "ms-dados-analise-insights",
];

const featuredIds = [
  "cisco-cybersecurity",
  "front-end",
  "web-design",
  "claude-code-101",
];

for (const id of allIds) {
  const cert = certificates.find((c) => c.id === id);
  assert(cert, `Certificado com id '${id}' não foi encontrado!`);
  assert(cert.title, `Certificado ${id} sem título`);
  assert(cert.issuer, `Certificado ${id} sem emissor`);
  assert(cert.date, `Certificado ${id} sem data`);
  assert(cert.category, `Certificado ${id} sem categoria`);
  assert(
    ["security", "dev", "ai", "cloud", "data"].includes(cert.category),
    `Categoria inválida: ${cert.category}`,
  );

  // Verificar tradução nos 4 idiomas
  for (const loc of supportedLocales) {
    const titleInLoc = getCertificateTitle(cert, loc);
    assert(
      titleInLoc && titleInLoc.length > 0,
      `Título vazio para ${id} no idioma ${loc}`,
    );
  }

  // Verificar destaques
  if (featuredIds.includes(id)) {
    assert(
      cert.featured === true,
      `Certificado ${id} deveria estar em destaque (featured: true)`,
    );
  }

  // Verificar arquivo WebP existente
  if (cert.image) {
    const imgPath = path.join(
      process.cwd(),
      "public",
      cert.image.replace(/^\//, ""),
    );
    assert(
      fs.existsSync(imgPath),
      `Arquivo de imagem não encontrado no disco: ${imgPath}`,
    );
    const stat = fs.statSync(imgPath);
    assert(stat.size > 0, `Arquivo de imagem vazio: ${imgPath}`);
    assert(
      stat.size < 120000,
      `Thumbnail WebP muito pesado (${stat.size} bytes): ${imgPath}`,
    );
  }

  // Verificar arquivo PDF existente
  if (cert.pdf) {
    const pdfPath = path.join(
      process.cwd(),
      "public",
      cert.pdf.replace(/^\//, ""),
    );
    assert(
      fs.existsSync(pdfPath),
      `Arquivo PDF não encontrado no disco: ${pdfPath}`,
    );
    const stat = fs.statSync(pdfPath);
    assert(stat.size > 0, `Arquivo PDF vazio: ${pdfPath}`);
  }

  // Verificar regra de URL oficial verificável
  const verifiedIds = ["front-end", "web-design", "claude-101", "claude-code-101"];
  if (verifiedIds.includes(id)) {
    assert(
      cert.verificationUrl && cert.verificationUrl.startsWith("https://"),
      `Certificado ${id} deve possuir verificationUrl válida`,
    );
  } else {
    // Cisco e Microsoft: sem inventar URLs não oficiais
    assert(
      cert.verificationUrl === undefined,
      `Certificado ${id} não deve inventar verificationUrl`,
    );
  }
}

// Categorias
const securityCount = certificates.filter((c) => c.category === "security").length;
const devCount = certificates.filter((c) => c.category === "dev").length;
const aiCount = certificates.filter((c) => c.category === "ai").length;
const cloudCount = certificates.filter((c) => c.category === "cloud").length;
const dataCount = certificates.filter((c) => c.category === "data").length;
const featuredCount = certificates.filter((c) => c.featured).length;

assert.strictEqual(securityCount, 1, "Esperado 1 certificado security (Cisco)");
assert.strictEqual(devCount, 2, "Esperado 2 certificados dev (freeCodeCamp)");
assert.strictEqual(aiCount, 6, "Esperado 6 certificados ai (Claude + Microsoft)");
assert.strictEqual(cloudCount, 3, "Esperado 3 certificados cloud (Microsoft)");
assert.strictEqual(dataCount, 1, "Esperado 1 certificado data (Microsoft)");
assert(featuredCount >= 3, "Esperado pelo menos 3 certificados em destaque");
console.log(
  `✓ 13 Certificados verificados (Security: ${securityCount}, Dev: ${devCount}, IA: ${aiCount}, Nuvem: ${cloudCount}, Dados: ${dataCount}, Destaques: ${featuredCount})`,
);

// 2. TESTES DE INTERNACIONALIZAÇÃO (I18N)
console.log("\n[2] Verificando dicionários dos 4 idiomas...");
assert.deepStrictEqual(supportedLocales, ["pt-br", "en", "es", "fr-ca"]);
assert.strictEqual(defaultLocale, "pt-br");

for (const loc of supportedLocales) {
  const dict = getDictionary(loc);
  assert(dict, `Dicionário nulo para locale ${loc}`);
  assert(
    dict.meta.title.includes("Miguel de Cassio Openheimer"),
    `Meta title inválido em ${loc}`,
  );
  assert(
    dict.hero.titleLines.length === 3,
    `Hero title lines deve ter 3 linhas em ${loc}`,
  );
  assert(
    dict.services.items.length === 4,
    `Services deve ter 4 itens em ${loc}`,
  );
  for (const service of dict.services.items) {
    assert(
      service.tagline && service.deliverables.length > 0,
      `Serviço sem tagline/entregáveis em ${loc}: ${service.title}`,
    );
    assert(service.message, `Serviço sem mensagem de WhatsApp em ${loc}`);
  }
  assert(dict.faq.items.length === 8, `FAQ deve ter 8 itens em ${loc}`);
  assert(dict.nav.contactCta, `Falta CTA de contato no nav em ${loc}`);
  assert(dict.nav.faq, `Falta link de FAQ no nav em ${loc}`);
  assert(dict.loader.label, `Falta texto do loader em ${loc}`);
  assert(dict.transition.label, `Falta texto de transição em ${loc}`);
  assert(dict.portfolio.tabs.projects, `Falta aba Projetos em ${loc}`);
  assert(dict.portfolio.tabs.about, `Falta aba Sobre mim em ${loc}`);
  assert(dict.portfolio.tabs.certificates, `Falta aba Certificados em ${loc}`);
  assert(dict.pageTitles.faq.metaTitle, `Falta metaTitle de FAQ em ${loc}`);
  assert(dict.contact.emailLabel, `Falta label de e-mail em ${loc}`);
  assert(dict.contact.topics.length > 0, `Faltam tópicos de contato em ${loc}`);
  assert(dict.footer.certificates, `Falta link de certificados no rodapé em ${loc}`);
  assert(dict.certificates.categories.all, `Falta categoria 'all' em ${loc}`);
  assert(
    dict.certificates.categories.featured,
    `Falta categoria 'featured' em ${loc}`,
  );
  assert(
    dict.certificates.categories.security,
    `Falta categoria 'security' em ${loc}`,
  );
  assert(dict.certificates.categories.dev, `Falta categoria 'dev' em ${loc}`);
  assert(dict.certificates.categories.ai, `Falta categoria 'ai' em ${loc}`);
  assert(
    dict.certificates.categories.cloud,
    `Falta categoria 'cloud' em ${loc}`,
  );
  assert(dict.certificates.categories.data, `Falta categoria 'data' em ${loc}`);
  assert(
    dict.certificates.featuredLabel,
    `Falta featuredLabel em ${loc}`,
  );
  assert.strictEqual(
    dict.certificates.statusCompleted !== "Válido",
    true,
    `Semântica de status deve ser 'Concluído' em vez de 'Válido'`,
  );

  // Testar formatação de data localizada
  const formattedDate = formatCertificateDate("2026-11-05", loc);
  assert(formattedDate.length > 0, `Falha ao formatar data para ${loc}`);
}
console.log("✓ Todos os dicionários contêm 100% das chaves necessárias (4 serviços, 8 FAQs, abas e loader)");

// 3. TESTES DA HIERARQUIA DE RESOLUÇÃO DE IDIOMA
console.log("\n[3] Verificando heurística de resolução de locale...");

// Heurística Accept-Language
assert.strictEqual(
  detectLocaleFromAcceptLanguage("pt-BR,pt;q=0.9,en-US;q=0.8"),
  "pt-br",
);
assert.strictEqual(detectLocaleFromAcceptLanguage("en-US,en;q=0.9"), "en");
assert.strictEqual(
  detectLocaleFromAcceptLanguage("fr-CA,fr;q=0.9,en;q=0.8"),
  "fr-ca",
);
assert.strictEqual(detectLocaleFromAcceptLanguage("es-MX,es;q=0.9"), "es");
assert.strictEqual(detectLocaleFromAcceptLanguage("en-CA,en;q=0.9"), "en");
assert.strictEqual(detectLocaleFromAcceptLanguage("ja-JP,ja;q=0.9"), null);

// Heurística de País
assert.strictEqual(detectLocaleFromCountry("BR"), "pt-br");
assert.strictEqual(detectLocaleFromCountry("PT"), "pt-br");
assert.strictEqual(detectLocaleFromCountry("US"), "en");
assert.strictEqual(detectLocaleFromCountry("MX"), "es");
assert.strictEqual(detectLocaleFromCountry("ES"), "es");
assert.strictEqual(detectLocaleFromCountry("CA"), null); // Bilíngue no Canadá

// Normalização
assert.strictEqual(normalizeLocale("PT-BR"), "pt-br");
assert.strictEqual(normalizeLocale("EN"), "en");
assert.strictEqual(normalizeLocale("FR-CA"), "fr-ca");
assert.strictEqual(normalizeLocale("ES"), "es");
assert.strictEqual(normalizeLocale("zh-CN"), "pt-br"); // Fallback
assert.strictEqual(normalizeLocale(null), "pt-br");
console.log(
  "✓ Heurística de resolução testada com sucesso para todos os cenários",
);

// 4. TESTES DE SITEMAP E ROBOTS
console.log("\n[4] Verificando sitemap e robots multilíngue...");
const sitemapFn = typeof sitemap === "function" ? sitemap : sitemap.default;
const robotsFn = typeof robots === "function" ? robots : robots.default;
const sm = sitemapFn();
assert(
  sm.length >= 20,
  `Sitemap deve conter pelo menos 20 URLs (5 rotas x 4 idiomas), obtido: ${sm.length}`,
);

for (const entry of sm) {
  assert(
    entry.url.startsWith("https://"),
    `URL do sitemap inválida: ${entry.url}`,
  );
  assert(
    entry.alternates?.languages,
    `Entrada do sitemap sem alternates: ${entry.url}`,
  );
  const langs = Object.keys(entry.alternates.languages);
  assert(
    langs.includes("pt-BR") &&
      langs.includes("en") &&
      langs.includes("es") &&
      langs.includes("fr-CA"),
  );
}

const r = robotsFn();
assert(r.rules, "Robots sem regras");
assert(r.sitemap, "Robots sem sitemap URL");
console.log(
  `✓ Sitemap multilíngue validado (${sm.length} URLs com hreflang completo)`,
);

console.log("\nTODOS OS TESTES DE CERTIFICADOS E I18N PASSARAM COM SUCESSO!");
