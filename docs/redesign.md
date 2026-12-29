# Redesign da landing page Openheimer

## Direção visual

**Conceito: Órbita de Ímpeto.** O símbolo da Openheimer (uma chama/planeta em movimento) vira o motivo central: anéis orbitais, trajetórias e um objeto 3D facetado em areia sobre o marinho profundo. A experiência é editorial e espacial, não genérica de agência.

- **Cores:** marinho `#14263D`, marinho profundo `#0B1728`, areia `#E8D8BE`, papel `#F3E9D8`, texto claro `#FBF8F2`, texto secundário no escuro `#B9C5CF`, texto secundário no claro `#4D5C69`. Sem violeta.
- **Tipografia:** Manrope local (`public/brand/Manrope-variable.ttf`), títulos display com tracking negativo e texto corrido legível (15–18 px).
- **Superfícies:** vidro líquido escuro no header (blur + saturação + borda clara + raio alto), cartões com bordas finas e brilho radial que segue o ponteiro; superfícies claras em areia/papel nos blocos editoriais.
- **Movimento:** GSAP para entrada de páginas, revelações, acordeão e transição de rota; Lenis apenas quando existe rolagem interna no desktop; Three.js no hero; Motion para detalhes de interface e diálogo de certificados. `prefers-reduced-motion` desliga loops e reduz transições; no celular a cena 3D usa menos partículas/segmentos e DPR menor.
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
| `public/projects/gstudy-preview.mp4` | Aba Projetos do Portfólio (vídeo do GStudy) | 16:9 | Existente, recomprimido com ffmpeg (sem vídeo novo; GStudy já tem mídia real) |
| `public/projects/gstudy-poster.webp` | Poster do vídeo do GStudy | 16:9 | Existente |
| `public/certificates/*.webp` + `*.pdf` | Aba Certificados (13 itens, modal e PDF original) | Retrato/paisagem conforme original | Existentes, todos preservados |
| `public/brand/*` + `public/openheimer-favicon.svg` | Header, footer, loader, favicon | SVG | Existentes + favicon fornecido |
| `public/media/orbit-abstract.webp` | Painel editorial da aba “Sobre mim” / fundo de seção | 3:2 | Google Flow — Nano Banana 3: composição abstrata editorial em marinho profundo e areia, escultura orbital facetada, anéis finos, luz suave, grão sutil, sem texto, sem pessoas, sem logos |
| `public/media/contact-orbit-loop.mp4` + poster | Painel lateral da página Contato (loop ambiente mudo) | 16:9 | Google Flow — Veo 3.1 Lite (se disponível no saldo): loop abstrato lento de anéis de luz areia orbitando uma esfera facetada em marinho, câmera estável, sem texto, sem pessoas |
| `public/media/loader-orbit-poster.webp` | Poster do vídeo de contato | 16:9 | Frame extraído do vídeo gerado |

Se o Google Flow exigir login/captcha ou o saldo não cobrir o vídeo, o site usa apenas os ativos reais existentes + cena 3D procedural em Three.js, e esta tabela é atualizada no diário com o motivo.

## Acessibilidade e qualidade

- Contraste AA nos textos sobre vidro e superfícies claras/escuras; foco visível; skip link; navegação por teclado nas abas, acordeão, seletor de idioma, menu mobile e diálogo de certificados.
- Alvos de toque ≥ 44 px no mobile; sem rolagem lateral em 360×800, 390×844, tablet, 1366×768 e 1920×1080.
- `prefers-reduced-motion` respeitado em CSS, GSAP, Lenis e Three.js.
- Testes manuais com Playwright + screenshots, console limpo, e verificação de `/cliente/entrar` e `/admin`.
