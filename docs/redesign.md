# Redesign da landing page Openheimer

## Direção visual

**Conceito: Órbita de Ímpeto.** O símbolo da Openheimer (uma chama/planeta em movimento) vira o motivo central: anéis orbitais, trajetórias e um objeto 3D facetado em areia sobre o marinho profundo. A experiência é editorial e espacial, não genérica de agência.

- **Cores:** marinho `#14263D`, marinho profundo `#0B1728`, areia `#E8D8BE`, papel `#F3E9D8`, texto claro `#FBF8F2`, texto secundário no escuro `#B9C5CF`, texto secundário no claro `#4D5C69`. Sem violeta.
- **Tipografia:** Manrope local (`public/brand/Manrope-variable.ttf`), títulos display com tracking negativo e texto corrido legível (15–18 px).
- **Superfícies:** header textual sem cápsula/pill, com indicador deslizante em areia sob o item ativo e gradiente escuro discreto para legibilidade durante a rolagem; cartões com bordas finas e brilho radial que segue o ponteiro; superfícies claras em areia/papel nos blocos editoriais.
- **Espaçamento e contraste:** tokens `--oh-space-1` a `--oh-space-12` (escala de 8 px: 8, 16, 24, 32, 40, 48, 64, 80, 96) usados em paddings, margens e gaps; botões em areia usam texto marinho e botões marinho/ghost usam texto claro/areia, com contraste verificado para AA.
- **Movimento:** GSAP para entrada de páginas e transição de rota; Lenis apenas quando existe rolagem interna no desktop; Three.js no hero (cena procedural: icosaedro facetado, anéis orbitais e partículas); Motion em abas, acordeão, menu mobile e diálogo de certificados. `prefers-reduced-motion` desliga loops e reduz transições; no celular a cena 3D usa menos partículas/segmentos e DPR menor. Sem JavaScript, o loader some por fail-safe CSS em 4 s e o conteúdo continua legível.
- **Tom de voz:** direto, técnico e humano. Sem clientes, depoimentos, números ou certificações inventados. Cibersegurança tratada como trabalho defensivo (revisão, hardening, boas práticas), sem promessa de proteção total.

## Mapa de páginas

Todas as rotas mantêm o prefixo de idioma (`pt-br`, `en`, `es`, `fr-ca`) e são páginas próprias com transição animada.

| Rota | Conteúdo | Comportamento desktop | Comportamento mobile |
| --- | --- | --- | --- |
| `/[locale]` | Início: hero animado, título, CTAs, cena 3D orbital e seção “Modelos por nicho” (5 cartões clicáveis para modelos ao vivo) | Hero em tela cheia + rolagem para a seção de nichos; revelações por `IntersectionObserver` e paralaxe leve | Rolagem natural, cena mais leve, cartões empilhados |
| `/[locale]/servicos` | Web Design, Desenvolvimento Full Stack, Automações e Cibersegurança, com “o que entrego” e orçamento via WhatsApp | 100svh com grade 2×2; rolagem interna se necessário | Cartões empilhados, rolagem natural |
| `/[locale]/planos` | Planos restaurados no menu: Essencial a partir de `R$ 397 + R$ 19,99/mês` e Premium SaaS sob consulta, com condições e nota de proposta personalizada | 2 cartões lado a lado, rolagem interna se necessário | Cartões empilhados, rolagem natural |
| `/[locale]/sobre` | Página própria de apresentação, processo de trabalho e diferenciais | 2 colunas com rolagem interna se necessário | Rolagem natural |
| `/[locale]/portfolio` | Abas Projetos (GStudy), Sobre mim (bio, processo, diferenciais) e Certificados (13 certificados, ampliação e PDF) | 100svh, abas acessíveis, painel com rolagem interna | Abas + rolagem natural da página |
| `/[locale]/contato` | WhatsApp `+55 19 99129-2235`, e-mail, atalhos de assunto, área do cliente | 100svh, canais em destaque | Rolagem natural |
| `/[locale]/faq` | Acordeão animado com as 6 perguntas atuais + 2 novas (automações e cibersegurança) | 100svh, lista com rolagem interna se necessário | Rolagem natural |
| Rotas sem idioma (`/`, `/servicos`, `/portfolio`, `/contato`, `/faq`, `/planos`, `/sobre`) | Mantidas como redirecionamentos para o idioma resolvido/`pt-br` | Redirect | Redirect |

O menu principal tem 7 itens (Início, Serviços, Planos, Portfólio, Sobre, Contato, FAQ), com indicador deslizante animado sob o item ativo. O rodapé inclui Planos e Sobre; a página Sobre também é acessível pela aba do Portfólio. O sitemap contém 7 rotas × 4 idiomas = **28 URLs** com `hreflang`.

### Ajustes da revisão de 10 pontos

1. **Navegação SPA:** cliques em links públicos internos usam `router.push` sem recarregar a página; header e footer permanecem montados, a rota entra com fade curto, URLs/voltar/avançar continuam funcionando e a rolagem volta ao topo. Em `prefers-reduced-motion` a navegação também é client-side, sem animação.
2. **Header textual:** removidas as cápsulas de vidro e o pill dos itens; links são apenas texto com indicador deslizante em areia, medido por `ResizeObserver`/`resize` e reposicionado por rota e idioma.
3. **Hero:** removida a faixa de três cartões (Serviços/Portfólio/FAQ); herói agora rola verticalmente no desktop. Seções abaixo da dobra revelam com fade/slide via `IntersectionObserver` e a cena recebe paralaxe leve, desligada em `prefers-reduced-motion`.
4. **Certificados:** `web-design.webp` foi recortado para remover as barras pretas (1072×684) e os demais certificados tiveram margens mortas reduzidas; todos os 13 WebPs continuam abaixo de 120 KB.
5. **Espaçamento:** paddings, margens e gaps do CSS público usam a escala de 8 px (`--oh-space-*`).
6. **Contraste:** botões em areia usam texto marinho (`#14263D` sobre `#E8D8BE` = 10,9:1), botões ghost usam texto claro e textos secundários usam `--oh-muted` em vez de opacidades baixas.
7. **Planos:** página própria com preço inicial visível do Essencial e Premium SaaS sob consulta, mantendo condições comerciais e nota de proposta personalizada.
8. **WhatsApp flutuante:** componente global `FloatingWhatsApp` em todas as páginas públicas, canto inferior direito, link `wa.me/5519991292235` com mensagem curta localizada; rótulo recolhe no mobile.
9. **Modelos por nicho:** seção na home com 5 cartões usando imagens WebP locais (`public/niches/`), `next/image` com `loading="lazy"` e links externos para os modelos ao vivo.
10. **SEO/performance local:** títulos e descrições localizados com foco em lojas e negócios locais em pt-br, en, es e fr-ca; imagens fora da primeira dobra com lazy loading; poster do vídeo com `loading="lazy"`.

O portal (`/cliente`, `/admin`) permanece fora do wrapper visual público `.oh-public` e não recebe os novos estilos.

## Transições e carregamento

1. **Tela de carregamento (primeira visita da sessão):** símbolo no centro, três anéis orbitais, progresso real (fontes + documento + cena 3D) e limite rígido de 4 s. Ao chegar a 100%, os anéis crescem até cobrir a tela e revelam o conteúdo. `sessionStorage` evita repetição; falha de JS/WebGL nunca bloqueia o site (fail-safe CSS de 4 s).
2. **Transição entre páginas:** clique em link interno público dispara uma cortina de vidro/anéis (GSAP) e só então navega; botão voltar, links diretos e F5 funcionam porque a navegação nativa do Next continua sendo a base. Em `prefers-reduced-motion` a troca é imediata.
3. **Entrada de página:** título e blocos entram com máscara/deslocamento curto, uma vez por rota.
4. **Vídeos:** `preload="none"`, poster local e `src` injetado sob demanda (clique/visibilidade). Todos os vídeos usados no site serão comprimidos com H.264 + `faststart`.

## Tabela de mídias

| Arquivo | Posição | Proporção | Origem / prompt |
| --- | --- | --- | --- |
| `public/projects/gstudy-preview.mp4` | Aba Projetos do Portfólio (vídeo do GStudy) | 1920×852 | Existente; recomprimido com ffmpeg libx264 CRF 26 + `faststart`, sem áudio, 1,27 MB (antes 1,32 MB) |
| `public/projects/gstudy-poster.webp` | Poster do vídeo do GStudy | 1920×852 | Existente, preservado |
| `public/certificates/*.webp` + `*.pdf` | Aba Certificados (13 itens, filtros, modal, zoom e PDF original) | Paisagem/retrato conforme recorte | Existentes, recortados e recompactados (todos < 120 KB; PDFs originais preservados) |
| `public/niches/{salao,barbearia,dentista,injetaveis,malharia}.webp` | Home, seção “Modelos por nicho” | 800×500 (16:10) | Capturas reais dos modelos ao vivo, convertidas para WebP (9–37 KB cada) |
| `public/brand/*` + `public/openheimer-favicon.svg` | Header, footer, loader, transição, favicon | SVG/TTF | Existentes + favicon fornecido |
| Hero, Contato, loader e transições | Composição 3D procedural Three.js + CSS (anéis, orbes e brilho) | Viewport | Implementação própria, sem imagem de fallback |

### Mídias geradas por IA (Google Flow): não utilizadas

O MCP do Google Flow nesta sessão está exposto em modo `--no-spend` e o teste de sessão do CLI retornou “Signed in to Google, but not to the Flow app”. O saldo observado foi de **50 créditos antes e depois** (nenhuma geração foi tentada ou cobrada). Por isso, nenhuma mídia gerada por IA foi criada: o redesign usa apenas os ativos reais existentes, a cena 3D procedural em Three.js e composições CSS. As linhas de `orbit-abstract.webp`, `contact-orbit-loop.mp4` e `loader-orbit-poster.webp` foram removidas da tabela de mídias por não existirem no repositório.

## Acessibilidade e qualidade

- Contraste AA nos textos sobre vidro e superfícies claras/escuras, incluindo botões em areia com texto marinho; foco visível; skip link; navegação por teclado nas abas, acordeão, seletor de idioma, menu mobile (com foco preso e Escape) e diálogo de certificados.
- Navegação SPA verificada com marcador em `window`: cliques em Planos/Sobre preservam o estado da janela, atualizam título/URL/indicador e `voltar`/`avançar` restauram rota e item ativo, inclusive com movimento reduzido.
- Alvos de toque ≥ 44 px no mobile; sem rolagem lateral em 360×800, 390×844, tablet, 1366×768 e 1920×1080.
- `prefers-reduced-motion` respeitado em CSS, GSAP, Lenis e Three.js.
- Testes com Playwright (Chromium headless) em 360×800, 390×844, 768×1024, 1366×768 e 1920×1080: 7 rotas × 4 idiomas sem overflow horizontal, console limpo e metadados presentes; header sem overflow em 1100/1180/1280/1366/1920 px nos 4 idiomas; loader na primeira visita e `sessionStorage` na segunda; SPA + voltar/avançar; abas por teclado, URL `?tab=`, diálogo de certificados e Escape; acordeão (8 itens); troca de idioma; menu mobile, foco e Escape; `prefers-reduced-motion`; revelações e paralaxe; rolagem interna no desktop; fallback sem JavaScript; `/cliente/entrar` (HTTP 200, sem `.oh-public`) e `/admin` (307 para login).
- Resultado: `lint`, `typecheck`, `test:portal`, `test:i18n` (13 certificados, 4 idiomas, 28 URLs do sitemap), `test:saas` e `build` passaram. `test:db` não foi executado (depende de banco real e `.env.local`, fora do escopo).
- Limitações: ensaios feitos apenas em Chromium headless local, não em Safari/Firefox, iPhone/Android físicos ou leitores de tela reais; a verificação de produção na Vercel depende de acesso/CLI externo.
