# Redesign da landing page Openheimer

## Direção visual

**Conceito: Órbita de Ímpeto.** O símbolo da Openheimer (uma chama/planeta em movimento) vira o motivo central: anéis orbitais, trajetórias e um objeto 3D facetado em areia sobre o marinho profundo. A experiência é editorial e espacial, não genérica de agência.

- **Cores:** marinho `#14263D`, marinho profundo `#0B1728`, areia `#E8D8BE`, papel `#F3E9D8`, texto claro `#FBF8F2`, texto secundário no escuro `#B9C5CF`, texto secundário no claro `#4D5C69`. Sem violeta.
- **Tipografia:** Manrope local (`public/brand/Manrope-variable.ttf`), títulos display com tracking negativo e texto corrido legível (15–18 px).
- **Superfícies:** vidro líquido escuro no header (blur + saturação + borda clara + raio alto), cartões com bordas finas e brilho radial que segue o ponteiro; superfícies claras em areia/papel nos blocos editoriais.
- **Movimento:** GSAP para entrada de páginas e transição de rota; Lenis apenas quando existe rolagem interna no desktop; Three.js no hero (cena procedural: icosaedro facetado, anéis orbitais e partículas); Motion em abas, acordeão, menu mobile e diálogo de certificados. `prefers-reduced-motion` desliga loops e reduz transições; no celular a cena 3D usa menos partículas/segmentos e DPR menor. Sem JavaScript, o loader some por fail-safe CSS em 4 s e o conteúdo continua legível.
- **Tom de voz:** direto, técnico e humano. Sem clientes, depoimentos, números ou certificações inventados. Cibersegurança tratada como trabalho defensivo (revisão, hardening, boas práticas), sem promessa de proteção total.

## Mapa de páginas

Todas as rotas mantêm o prefixo de idioma (`pt-br`, `en`, `es`, `fr-ca`) e são páginas próprias com transição animada.

| Rota | Conteúdo | Comportamento desktop | Comportamento mobile |
| --- | --- | --- | --- |
| `/[locale]` | Início: hero animado, título, CTAs, cena 3D orbital, atalhos para Serviços/Portfólio/FAQ | 100svh, cena ocupa a tela, sem rolagem de página | Rolagem natural, cena mais leve |
| `/[locale]/servicos` | Web Design, Desenvolvimento Full Stack, Automações e Cibersegurança, com “o que entrego” e orçamento via WhatsApp | 100svh com grade 2×2; rolagem interna se necessário | Cartões empilhados, rolagem natural |
| `/[locale]/portfolio` | Abas Projetos (GStudy), Sobre mim (bio, processo, diferenciais) e Certificados (13 certificados, ampliação e PDF) | 100svh, abas acessíveis, painel com rolagem interna | Abas + rolagem natural da página |
| `/[locale]/contato` | WhatsApp `+55 19 99129-2235`, e-mail, atalhos de assunto, área do cliente | 100svh, canais em destaque | Rolagem natural |
| `/[locale]/faq` | Acordeão animado com as 6 perguntas atuais + 2 novas (automações e cibersegurança) | 100svh, lista com rolagem interna se necessário | Rolagem natural |
| `/[locale]/planos` | Removida: redireciona para `/[locale]/servicos` | Redirect 307/308 | Redirect |
| `/[locale]/sobre` | Removida do menu: redireciona para `/[locale]/portfolio?tab=sobre` | Redirect | Redirect |
| Rotas sem idioma (`/`, `/servicos`, `/portfolio`, `/contato`, `/faq`, `/planos`, `/sobre`) | Mantidas como redirecionamentos para o idioma resolvido/`pt-br` | Redirect | Redirect |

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
| `public/certificates/*.webp` + `*.pdf` | Aba Certificados (13 itens, filtros, modal, zoom e PDF original) | Retrato/paisagem conforme original | Existentes, todos preservados |
| `public/brand/*` + `public/openheimer-favicon.svg` | Header, footer, loader, transição, favicon | SVG/TTF | Existentes + favicon fornecido |
| Hero, Contato, loader e transições | Composição 3D procedural Three.js + CSS (anéis, orbes e brilho) | Viewport | Implementação própria, sem imagem de fallback |

### Mídias geradas por IA (Google Flow): não utilizadas

O MCP do Google Flow nesta sessão está exposto em modo `--no-spend` e o teste de sessão do CLI retornou “Signed in to Google, but not to the Flow app”. O saldo observado foi de **50 créditos antes e depois** (nenhuma geração foi tentada ou cobrada). Por isso, nenhuma mídia gerada por IA foi criada: o redesign usa apenas os ativos reais existentes, a cena 3D procedural em Three.js e composições CSS. As linhas de `orbit-abstract.webp`, `contact-orbit-loop.mp4` e `loader-orbit-poster.webp` foram removidas da tabela de mídias por não existirem no repositório.

## Acessibilidade e qualidade

- Contraste AA nos textos sobre vidro e superfícies claras/escuras; foco visível; skip link; navegação por teclado nas abas, acordeão, seletor de idioma, menu mobile e diálogo de certificados.
- Alvos de toque ≥ 44 px no mobile; sem rolagem lateral em 360×800, 390×844, tablet, 1366×768 e 1920×1080.
- `prefers-reduced-motion` respeitado em CSS, GSAP, Lenis e Three.js.
- Testes com Playwright (Chromium headless) em 360×800, 390×844, 768×1024, 1366×768 e 1920×1080: 10 rotas por viewport, sem overflow horizontal, console limpo; loader na primeira visita e `sessionStorage` na segunda; transição de navegação + voltar; abas por teclado, URL `?tab=`, diálogo de certificados e Escape; acordeão (8 itens); troca de idioma; menu mobile e Escape; `prefers-reduced-motion`; rolagem interna no desktop; fallback sem JavaScript; `/cliente/entrar` (HTTP 200, sem `.oh-public`) e `/admin` (redireciona para login).
- Resultado da linha de base mantida: `lint`, `typecheck`, `test:portal`, `test:i18n` (13 certificados, 4 idiomas, 20 URLs do sitemap), `test:saas` e `build` passaram. `test:db` não foi executado (depende de banco real e `.env.local`, fora do escopo).
- Limitações: ensaios feitos apenas em Chromium headless local, não em Safari/Firefox, iPhone/Android físicos ou leitores de tela reais; a verificação de produção na Vercel depende de acesso/CLI externo.
