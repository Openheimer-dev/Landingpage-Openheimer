# Diário de bordo — redesign da landing page

## 2026-12-29 — Fase 0: linha de base

Branch criada: `redesign-landing` a partir de `main` (`d777b94`).

Dependências instaladas com `npm ci` (Node 22.24.0 disponível em `~/.cache/node22/bin`).

| Verificação | Resultado antes do redesign |
| --- | --- |
| `npm run lint` | exit 0, sem warnings |
| `npm run typecheck` | exit 0 |
| `npm run test:portal` | exit 0 — todos os testes do portal passaram |
| `npm run test:i18n` | exit 0 — 13 certificados, 4 idiomas, sitemap com 24 URLs |
| `npm run test:saas` | exit 0 — 7 suítes passaram |
| `npm run build` | exit 0 na segunda tentativa; a primeira parou no aviso `SecurityFatalError` do Next pedindo retry |

Observação: `test:db` não foi executado porque depende de `.env.local` e de banco real; o escopo do redesign não altera banco, Drizzle, `lib/db`, `proxy.ts` ou variáveis de ambiente.

### Decisões e achados

- A skill `minhas-skills-web` não está instalada neste ambiente (foram encontradas apenas as skills globais do OpenCode). Usei as skills disponíveis de design, animação, GSAP, performance e verificação.
- `lib/site-config.ts` já contém o WhatsApp oficial `5519991292235`. O número antigo `5514998218151` apareceu em dois pontos do portal (`auth-experience.tsx` e `activate-experience.tsx`) e será substituído pelo número oficial, sem outras mudanças no portal.
- `lib/site-config.ts` não possui campo de e-mail no commit atual. O único e-mail público coerente no código é `contato@openheimer.com.br` (remetente padrão em `lib/email/mailer.ts`). Vou centralizá-lo em `contactConfig.email` e usá-lo na página de contato.
- `lib/pricing.ts` e `components/pricing.tsx` só são usados pela página pública de planos e pelo teste de i18n; não são usados pelo portal, admin ou SaaS. Serão removidos junto com `/planos`, mantendo redirecionamento para Serviços.
- Google Flow: o MCP ativo nesta sessão está em modo `--no-spend`. O CLI local está autenticado como `mi.c.openheimer@gmail.com` com **50 créditos** antes de qualquer geração. Vou planejar as mídias antes de gastar e registrar saldo antes/depois.
- Build de linha de base não usa `.env.local`; o projeto compila sem backend.

## 2026-12-29 — Fases 1 e 2: implementação do redesign público

### O que foi construído

- **Base de conteúdo e i18n:** `lib/i18n/types.ts` e os quatro dicionários (`pt-br`, `en`, `es`, `fr-ca`) foram reescritos para o novo mapa de páginas: loader, transição, CTA de contato, 4 serviços com tagline/entregáveis/mensagem própria, abas do portfólio, FAQ com 8 perguntas (incluindo automações e cibersegurança defensiva), contato com e-mail/tópicos/área do cliente e rodapé. `lib/site-config.ts` ganhou `contactConfig.email = "contato@openheimer.com.br"` e a navegação Início/Serviços/Portfólio/Contato/FAQ. Nenhum texto fictício de clientes, depoimentos ou números foi adicionado.
- **WhatsApp:** o número antigo `5514998218151` foi substituído por `5519991292235` em `components/project-portal/auth-experience.tsx` e `activate-experience.tsx`; o restante do portal não foi tocado.
- **Componentes públicos** em `components/public/` (todos escopados por `.oh-public`):
  - `public-shell.tsx`: loader de primeira visita por sessão com progresso real (imagem, fontes, load, cena 3D), limite de 4 s, revelação por anéis expansivos, transição GSAP entre rotas, interceptação apenas de links públicos internos, `sessionStorage` e fail-safe CSS sem JS.
  - `oh-navbar.tsx`, `oh-language-switcher.tsx`, `oh-footer.tsx`: header de vidro líquido, logo, navegação ativa, seletor de 4 idiomas, CTA "Entrar em contato", link para `/cliente/entrar`, menu mobile próprio com Escape, foco e travamento de rolagem; rodapé no mobile/tablet (oculto no desktop para manter cada página em 100svh).
  - `three-hero.tsx`: cena procedural Three.js (icosaedro facetado, 3 anéis orbitais com beads, partículas, luzes, paralaxe suave, DPR e antialias reduzidos no mobile, render estático com `prefers-reduced-motion`, fallback CSS sem WebGL).
  - `public-page.tsx`: entrada GSAP com `matchMedia`, Lenis somente no scroll interno desktop com ponteiro fino e sem movimento reduzido.
  - `home-view.tsx`, `services-view.tsx`, `portfolio-view.tsx`, `lazy-video.tsx`, `oh-certificate-gallery.tsx`, `contact-view.tsx`, `faq-view.tsx`, `glow-card.tsx`, `nav-context.tsx`.
- **Páginas e rotas:** `app/[locale]/{page,servicos,portfolio,contato,faq}/page.tsx`; `/[locale]/planos` redireciona para `/[locale]/servicos`; `/[locale]/sobre` redireciona para `/[locale]/portfolio?tab=sobre`; rotas raiz `/planos`, `/sobre` e `/faq` atualizadas; `app/sitemap.ts` com 5 rotas × 4 idiomas = 20 URLs; `app/layout.tsx` importa `app/public.css`, inclui o favicon fornecido e um script inline que evita flash do loader em visitas seguintes e garante o fail-safe de 4 s.
- **Estilos:** `app/public.css` criado do zero, com todos os seletores sob `.oh-public` (ou classes `oh-*` exclusivas), breakpoints 1099/1023/767/380 px, desktop com página em 100svh e rolagem interna quando necessário, mobile com rolagem natural, foco visível e `prefers-reduced-motion`.
- **Limpeza:** removidos componentes antigos não mais usados (`experience`, `hero`, `home-paths`, `page-frame`, `sections`, `pricing`, `saas-info`, `certificate-gallery`, `project-preview`, `footer`, `language-switcher`) e `lib/pricing.ts`. `components/ui.tsx` e `components/glass.tsx` foram mantidos para o portal/admin.
- **Mídia:** `public/projects/gstudy-preview.mp4` recomprimido com ffmpeg (`libx264`, `-crf 26`, `-preset slow`, `-movflags +faststart`, sem áudio): 1.318.424 → 1.267.804 bytes (1,27 MB), mantendo 1920×852 e 33 s. Poster preservado; vídeo carregado sob clique com `preload="none"`.
- **Google Flow:** nenhuma mídia foi gerada. O MCP está em `--no-spend` e a sessão do CLI falhou no probe do app Flow; saldo de 50 créditos permaneceu inalterado. O `docs/redesign.md` foi corrigido para remover as mídias planejadas que não existem.

### Erros encontrados e correções

1. **`npm run build` — `SecurityFatalError` do Next.js:** o primeiro build de cada rodada para com o aviso de segurança pedindo retry (já ocorria na linha de base). Contornado repetindo o comando, como no baseline; não foi feito upgrade de Next.js.
2. **TypeScript em `public-shell.tsx` (`new Image()`):** o import `Image` do Next.js conflitava com o construtor global. Trocado por `new window.Image()`.
3. **ESLint `react-hooks/set-state-in-effect`:** o loader chamava `setPhase("hidden")` de forma síncrona no efeito e o menu mobile fechava por efeito de pathname. O loader passou a agendar a mudança em `setTimeout(0)` e o efeito redundante do menu foi removido (links já fecham ao clicar).
4. **Cena 3D sem estilos:** o TSX usava `.oh-hero-scene` / `.oh-hero-scene-fallback`, mas o CSS inicial mirava `.oh-three`. A cena aparecia pequena (canvas 300×150) e o fallback ficava exposto. Corrigido no CSS; cena passou a ocupar o painel (647×589 px em 1366×768).
5. **Poster do vídeo cortado:** `.oh-public img { height: auto }` (especificidade 0-1-1) sobrescrevia `.oh-video-poster { height: 100% }` (0-1-0), deixando faixa vazia no player. Corrigido com `.oh-public .oh-video-poster, .oh-public .oh-video-el`.
6. **Navegação para a mesma rota com query diferente:** clicar em "Certificados" no rodapé estando em `/portfolio` mantinha a aba "Projetos" e a cortina de transição por ~2 s. Corrigido com `key` na `PortfolioView` conforme `searchParams` e um `SearchWatcher` (dentro de `Suspense`) que chama a saída da transição ao mudar a query. Reteste: aba "Certificados" ativa e overlay oculto em ~1,8 s totais.
7. **E-mail quebrando em "com./br":** reduzido o tamanho e aplicado `white-space: nowrap` em `.oh-contact-email`; agora cabe em uma linha em 1366 e 390 px.
8. **Sem JavaScript:** o loader dependia do React para sumir. Adicionado fail-safe CSS de 4 s (opacidade 0 + `pointer-events: none` + `visibility: hidden`) e script inline que marca a sessão/limite; com JS desligado o conteúdo fica visível e o hero usa o fallback CSS (`role="img"`).
9. **Teste `test:i18n` desatualizado:** ainda exigia `dict.pricing` (removido) e 24 URLs. Atualizado para validar 4 serviços com entregáveis, 8 FAQs, abas, loader/transição, contato e 20 URLs.

### Verificação final (branch `redesign-landing`)

| Verificação | Resultado |
| --- | --- |
| `npm run lint` | exit 0, sem warnings |
| `npm run typecheck` | exit 0 |
| `npm run test:portal` | exit 0 |
| `npm run test:i18n` | exit 0 — 13 certificados, 4 idiomas, 4 serviços, 8 FAQs, sitemap com 20 URLs |
| `npm run test:saas` | exit 0 — 7 suítes |
| `npm run build` | exit 0 após retry do `SecurityFatalError` |
| Playwright — 10 rotas × 5 viewports (360×800, 390×844, 768×1024, 1366×768, 1920×1080) | 0 falhas: sem overflow horizontal, sem erros de console/HTTP, páginas desktop em 100svh com rolagem interna quando necessário, mobile com rolagem natural |
| Interações | loader na 1ª visita e ausência na 2ª; transição + voltar; abas por teclado/URL; diálogo de certificados abre e fecha com Escape; FAQ (8 itens) expande; troca de idioma para `/en/faq`; menu mobile abre e fecha com Escape; `prefers-reduced-motion` desliga loader/transição e mantém cena estática; rolagem interna em Serviços moveu 372 px |
| Redirecionamentos | `/` → `/pt-br`; `/planos` → `/pt-br/servicos`; `/sobre` → `/pt-br/portfolio?tab=sobre`; `/faq` → `/pt-br/faq` (todos 200 no destino) |
| Portal/admin | `/cliente/entrar` 200 com formulário (2 inputs, sem `.oh-public`, sem erros); `/admin` redireciona para `/cliente/entrar` |

### Limitações e pendências

- Testes de navegador somente em Chromium headless local; não foram executados em Safari/WebKit, Firefox, iOS/Android físicos ou leitores de tela reais.
- `test:db` não foi executado porque exige `.env.local` e banco real; nenhuma migração, schema, Drizzle, `lib/db`, `proxy.ts` ou variável de ambiente foi alterada.
- O login real do portal, fluxos autenticados e APIs não foram exercitados (dependem de backend/credenciais); foi verificada apenas a renderização da tela de entrada e o redirecionamento do admin.
- Google Flow não pôde gerar mídias (modo `--no-spend` e sessão do app indisponível); saldo manteve-se em 50 créditos. O design usa cena procedural e ativos reais.
- O deploy de produção foi verificado após o push para `main` (ver seção abaixo).

### Documento de entrega

- `explicacao/explicacao.pdf` gerado com Chromium (A4, 3,9 MB) contendo: direção visual, cada página com screenshots reais, carregamento/transições/acessibilidade, tabela de personalização, o que foi feito, o que permanece, tabela de erros/correções, testes executados e limites, além da tela preservada de login do portal.
- `docs/redesign.md` e `README.md` atualizados para refletir a implementação real, os 20 URLs do sitemap, a remoção de planos e a ausência de mídias geradas por IA (saldo Flow: 50 créditos antes/depois).


## 2026-12-29 — Publicação em `main` e verificação de produção

- Branch `redesign-landing` enviada ao remoto e `main` avançada por fast-forward de `d777b94` para `86875a5` (`git push origin redesign-landing:main`).
- O status do commit `86875a5` no GitHub/Vercel passou de `pending` ("Vercel is deploying your app") para `success` ("Deployment has completed"); target: `https://vercel.com/openn/openpage/Hc7RkHLpYaBVffmLVdbVnVqcbCWp`.
- Verificação em `https://openheimer.vercel.app` após o deploy:
  - `/pt-br`, `/pt-br/servicos`, `/pt-br/portfolio`, `/pt-br/portfolio?tab=certificados`, `/pt-br/contato`, `/pt-br/faq`, `/en`, `/es/servicos` e `/fr-ca/faq` retornaram HTTP 200 com `.oh-public`.
  - `/pt-br/planos` → 307 `/pt-br/servicos`; `/pt-br/sobre` → 307 `/pt-br/portfolio?tab=sobre`; `/planos`, `/sobre` e `/faq` redirecionam para `pt-br` e chegam ao destino.
  - `/cliente/entrar` retornou 200 sem `.oh-public`; `/admin` redirecionou (307) para `/cliente/entrar`.
  - Favicon, poster, vídeo do GStudy e certificado WebP responderam 200.
  - Smoke test com Playwright em produção (1366×768): Início, Serviços, Portfólio (certificados), Contato, FAQ e `/en` sem erros de console, sem overflow horizontal e com cena 3D presente no hero.
- Observação: o build de produção da Vercel leva alguns minutos após o push; a primeira checagem ainda exibiu o HTML antigo por alguns instantes até a conclusão do deployment.
- Os arquivos de documentação foram atualizados em commit separado após a verificação, sem alteração de código de aplicação.

## 2026-12-29 — Revisão de 10 pontos do site público

### O que foi ajustado

- **Navegação SPA:** `public-shell.tsx` passou a interceptar links públicos internos mesmo com `prefers-reduced-motion` (antes retornava cedo), usando `router.push` sem recarregar a página, rolagem ao topo por rota e wrapper `.oh-route-view` com fade curto (desligado em movimento reduzido). Header e rodapé permanecem montados; voltar/avançar restauram rota, título e indicador ativo.
- **Header textual:** `oh-navbar.tsx` ganhou o item Planos (7 itens), perdeu a cápsula de vidro e o pill dos links, e recebeu indicador deslizante (`oh-nav-indicator`) medido por `ResizeObserver`, `resize` e `document.fonts.ready`. O CTA em areia agora tem texto marinho legível (corrigida a especificidade de `.oh-public a`).
- **Hero e revelações:** removida a faixa `.oh-hero-paths` da home; removido o `overflow: hidden` que impedia rolagem vertical no desktop. `home-view.tsx` usa `IntersectionObserver` para fade/slide de `[data-reveal]` e paralaxe leve em `.oh-hero-visual` e `.oh-orb-glow`, com animação desligada em `prefers-reduced-motion`. Itens já ultrapassados também são revelados para evitar conteúdo oculto em saltos de rolagem.
- **Certificados:** os 13 WebPs de `public/certificates/` foram recortados e recompactados (originais em `/tmp/opencode/certs-orig/`). `web-design.webp` virou 1072×684 sem barras pretas; os demais tiveram margens reduzidas. Todos ficaram abaixo de 120 KB (9 arquivos `ms-*` com 27–33 KB; `web-design` 47,5 KB).
- **Espaçamento e contraste:** `app/public.css` ganhou tokens `--oh-space-1..12` (escala de 8 px) e os paddings/margens/gaps foram normalizados para múltiplos de 8 px (exceções: `.oh-sr-only` com `-1px` e margem negativa `-48px` do botão de zoom). Textos secundários com opacidades baixas foram trocados por `var(--oh-muted)` ou `rgba(...,0.9)`; botões em areia usam `#14263D`.
- **Planos e Sobre:** restauradas as páginas próprias `/[locale]/planos` e `/[locale]/sobre` em `pricing-view.tsx`, `about-view.tsx` e nas rotas localizadas; `app/planos` e `app/sobre` redirecionam para `pt-br`; rodapé inclui Planos e Sobre. O Essencial mostra “A partir de R$ 397 + R$ 19,99/mês”, o Premium SaaS permanece “Sob consulta”, com condições e nota de proposta personalizada reutilizadas do histórico (`d777b94`). O sitemap passou de 20 para 28 URLs.
- **WhatsApp flutuante:** novo `floating-whatsapp.tsx` montado em `public-shell.tsx`, fixo no canto inferior direito, link `https://wa.me/5519991292235?text=...` com mensagem curta localizada; no mobile vira botão circular com rótulo acessível.
- **Modelos por nicho:** nova seção na home com 5 cartões (`salão`, `barbearia`, `dentista`, `injetáveis/estética`, `malharia`) apontando para os modelos ao vivo verificados (`template-salon`, `aura-barbershop`, `dentist`, `injetaveis-site-template` e `nove-fios-malharia`). Imagens WebP locais em `public/niches/` (800×500, 9–37 KB), renderizadas com `next/image`, `loading="lazy"` e `sizes` responsivos.
- **SEO local:** títulos e descrições dos 4 idiomas atualizados para “Sites para lojas e negócios locais” e variações, mantendo “Miguel de Cassio Openheimer”; `lib/site-config.ts` e `pageTitles.services/plans/about/contact/faq` revisados. Poster do vídeo do GStudy recebeu `loading="lazy"`.
- **Conteúdo/i18n:** `lib/i18n/types.ts` ganhou `nav.plans`, `nav.about`, `niches`, `pricing`, `whatsappFloat` e `pageTitles.plans/about`; os quatro dicionários foram preenchidos em pt-br, en, es e fr-ca.

### Erros encontrados e correções

1. **Botão em areia com texto claro:** `.oh-public a { color: inherit }` (especificidade 0-1-1) sobrescrevia `.oh-btn--sand { color: var(--oh-navy) }` (0-1-0), deixando texto quase branco sobre areia. Especificidade reduzida com `:where(a)` e `:where(button)`; verificado por Playwright (`rgb(20, 38, 61)` no CTA e no menu mobile).
2. **Título duplicado na página Sobre:** o `h1` e o `h2` exibiam a mesma frase. O `h2` redundante e a assinatura repetida foram removidos da coluna esquerda; a página ficou com um único `h1`.
3. **Revelação sem efeito:** a classe `is-reveal-ready` era adicionada em `.oh-home-content`, mas o CSS a exigia em `.oh-home`. Seletor corrigido para `.oh-home-content.is-reveal-ready`; revelação validada no desktop e no mobile.
4. **Faixa branca no preview do salão:** a captura original tinha uma faixa branca nas linhas 450–499. A imagem foi recortada em 720×448 (topo) e redimensionada para 800×500; o cache de imagens do Next local foi limpo para conferir o resultado.
5. **Menu mobile demorando a sumir no teste:** o `AnimatePresence` mantém o painel montado durante a animação de saída; após ~500 ms o menu já não está no DOM, o `aria-expanded` volta a `false` e o foco retorna ao botão.

### Verificação final

| Verificação | Resultado |
| --- | --- |
| `npm run lint` / `npm run typecheck` | exit 0, sem warnings |
| `npm run test:portal` / `npm run test:saas` | exit 0 |
| `npm run test:i18n` | exit 0 — 13 certificados, 4 idiomas, 28 URLs no sitemap |
| `npm run build` | exit 0 após retry do `SecurityFatalError` |
| Playwright — 7 rotas × 4 idiomas | 28 páginas com HTTP 200, `.oh-public`, um `h1`, título com “Miguel de Cassio Openheimer”, descrição, botão flutuante e console sem erros |
| Header | sem overflow em 1100/1180/1280/1366/1920 px nos 4 idiomas; indicador ativo visível e posicionado |
| Navegação SPA | marcador `window` preservado ao navegar Início → Planos → Sobre; voltar/avançar restauram rota e item ativo; rolagem zera na troca; `prefers-reduced-motion` também navega sem reload |
| Hero/reveals | rolagem desktop ativa; revelação por interseção e paralaxe (`translate3d`) ativas; `prefers-reduced-motion` expõe todo o conteúdo sem animação |
| Viewports | 360×800, 390×844, 768×1024, 1366×768 e 1920×1080 sem overflow horizontal; botão de WhatsApp a 16 px das bordas; menu mobile com 7 links, CTA legível e fechamento por Escape |
| Planos/Sobre | preço `R$ 397` + `+ R$ 19,99/mês` visível; nota personalizada presente; página Sobre com um único `h1` |
| Portal/admin | `/cliente/entrar` 200 com 2 inputs, sem `.oh-public` nem botão flutuante; `/admin` 307 para `/cliente/entrar` |
| Sitemap/redirects | 28 `<loc>` com `/planos` e `/sobre`; `/planos` e `/sobre` redirecionam para o idioma negociado (fallback `pt-br`) |

### Limitações

- Verificação somente em Chromium headless local; sem Safari/Firefox, dispositivos físicos ou leitores de tela reais.
- O teste de produção na Vercel foi feito após o push para `main` (ver seção de publicação abaixo).

## 2026-12-29 — Publicação da revisão de 10 pontos em `main`

- Commit `bc7c096` (`feat: revisão de 10 pontos no site público (SPA, planos, nichos, WhatsApp e SEO local)`) enviado para `redesign-landing` e avançado em `main` por fast-forward (`58f5e2f..bc7c096`).
- Check-run do Vercel no commit passou de `pending` para `success` (deployment `2hoAmVoCJufFynhaY6L66AZdHcoP`).
- Verificação em `https://openheimer.vercel.app`:
  - Rotas públicas verificadas com HTTP 200, `.oh-public`, um `h1`, título localizado com “Miguel de Cassio Openheimer” e botão flutuante `wa.me/5519991292235`: `/pt-br`, `/pt-br/servicos`, `/pt-br/planos`, `/pt-br/sobre`, `/pt-br/portfolio`, `/pt-br/contato`, `/pt-br/faq`, `/en`, `/es/planos` e `/fr-ca/sobre`.
  - Home: 5 cartões de nicho com os links ao vivo corretos, sem `.oh-hero-paths`, rolagem vertical ativa no desktop, header textual sem fundo e CTA em areia com texto marinho (`rgb(20, 38, 61)`).
  - SPA: clique em Planos preservou o marcador `window.__prodMarker`, exibiu `R$ 397` + `+ R$ 19,99/mês`, nota de proposta personalizada e indicador ativo; voltar restaurou `/pt-br` e o item “Início” sem reload.
  - Sitemap com 28 `<loc>` incluindo `/planos` e `/sobre`; `/planos` e `/sobre` responderam 307 para `/pt-br/planos` e `/pt-br/sobre`; `web-design.webp` respondeu 200 com 47.500 bytes.
  - Mobile 360×800 sem overflow horizontal e com WhatsApp fixo; `/cliente/entrar` 200 com 2 inputs e sem `.oh-public`; `/admin` 307 para `/cliente/entrar`; console sem erros nos fluxos testados.
