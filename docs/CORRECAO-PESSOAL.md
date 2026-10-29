> Atualização posterior: certificados reais e Premium sem totais, com primeiro mês grátis. Consulte [CERTIFICADOS-E-PREMIUM.md](CERTIFICADOS-E-PREMIUM.md).

# Correção: portfólio pessoal com páginas reais

Este relatório substitui as definições comerciais anteriores dos documentos V2. O site pertence a Miguel de Cassio Openheimer, profissional independente. Os SVGs oficiais, fonte Manrope, cores e favicon claro foram preservados.

## Diagnóstico

O checkout não continha navegação horizontal ou “PASSO 1 DE 5”: possuía uma página única por âncoras. Foi substituída por seis rotas reais. A tentativa de inspecionar https://openpage-blush.vercel.app/ retornou HTTP 403 no proxy; não se inferiu seu comportamento a partir desse bloqueio.

## Relatório de aceite

| Requisito | Arquivo alterado | Solução | Teste realizado | Status |
| --- | --- | --- | --- | --- |
| Voz pessoal e SEO | lib/site-config.ts, lib/content.ts, components/sections.tsx, app/*/page.tsx | Primeira pessoa, sem empresa/equipe fictícia; autoria pessoal e FAQ revisados | Busca de termos proibidos no código e no DOM/metadados de cada rota | Passou |
| Rotas separadas | app/page.tsx, app/{sobre,servicos,portfolio,planos,contato}/page.tsx | Seis páginas com navegação vertical e next/link | Acesso HTTP direto + navegação client-side por header sem reload + menu mobile | Passou |
| Hero explícito | components/hero.tsx | Refs de Hero, H1, subtítulo, CTAs, vídeo e overlay; useGSAP e ScrollTrigger scoped | Scroll real reduz título, amplia globo e intensifica overlay; retorno ao topo reverte | Passou |
| Vídeo e crossfade | components/experience.tsx | MP4/poster locais, dupla reprodução sem reiniciar ao rolar | Reprodução real, troca A/B, pausa/reprodução, offscreen e reduced motion | Passou |
| Lenis único e cleanup | components/experience.tsx | Instância persistente no layout; seções reativadas por pathname | Nove navegações: contagens de scroll/wheel/resize/touchmove estáveis; voltar restaura scroll | Passou |
| Mouse e magnetismo | components/glass.tsx, app/globals.css | --mouse-x/--mouse-y, rotação até 2,5°, reflexo, magnetismo | Movimento real, leitura de estilos computados e retorno ao repouso; touch/reduced desativados | Passou |
| Liquid Glass | components/glass.tsx | Variantes light/dark/interactive/static, opacidade, bordas e backdrop | Reflexo, blur e screenshots em Chromium; fallback sólido revisado em CSS | Chromium passou; navegador sem backdrop não ensaiado |
| Fundos por página | components/page-frame.tsx, components/sections.tsx, app/globals.css | Atmosfera local em cada rota; luz discreta no contato; sem hotlinks | Seis rotas nas seis larguras, screenshots desktop/mobile e reduced motion | Passou |
| GStudy e certificados | components/sections.tsx, components/project-preview.tsx | Apenas GStudy, frame/vídeo reais enviados pelo usuário; estado vazio dos certificados | Modal, reprodução, Escape, desmontagem do vídeo, link oficial e presença da seção | Passou |
| Essencial/Plus | lib/pricing.ts, components/pricing.tsx | Preços e benefícios preservados, Plus com Mais Popular | Todos os prazos em seis larguras, valores e mensagens | Passou |
| Premium atualizado | lib/pricing.ts, components/pricing.tsx | Histórico substituído: R$ 799 de implantação; mensalidades atuais de R$ 49,99 / R$ 44,99 / R$ 39,99 para 1 / 2 / 3 anos | Totais 1.278,88 / 1.758,76 / 2.238,64; composição e tamanho do preço principal | Passou |
| Popover SaaS | components/saas-info.tsx | Info do Lucide com explicação integral e popover nativo em top layer | Click, Enter, Escape, botão fechar e click fora; seis larguras | Passou |
| Seletor/WhatsApp | components/pricing.tsx, lib/pricing.ts | Prazo compartilhado, sem reload, total atualizado e mensagem pessoal | Três prazos, teclado, nove valores, altura estável, plano/prazo no WhatsApp | Passou |
| Build e acessibilidade | scripts/validate*.py | Scripts adaptados à arquitetura de rotas | Lint, TypeScript, build, seis larguras, console e restauração de scroll | Passou |
| Inspeção do publicado | — | Não houve contorno de rede | HEAD do domínio publicado: HTTP 403 | Bloqueada pelo proxy |

## Valores atuais (atualizados)

- Essencial: R$ 680 / R$ 990 / R$ 1.290.
- Plus removido; apenas Essencial e Premium SaaS.
- Premium SaaS: implantação única de R$ 799; mensalidade de R$ 49,99 (1 ano), R$ 44,99 (2 anos) ou R$ 39,99 (3 anos). Primeiro mês grátis; cobrança mensal a partir do segundo mês.
- Totais acumulados e cálculos de parcelas não são apresentados.

## Reproduzir testes

Node.js 22: npm ci; npm run lint; npm run typecheck; npm run build. Iniciar `npm run start -- --port 3008`. Os scripts requerem Python Playwright e Chromium:

```
SITE_URL=http://127.0.0.1:3008 python3 scripts/validate.py
SITE_URL=http://127.0.0.1:3008 python3 scripts/validate_pricing.py
SITE_URL=http://127.0.0.1:3008 python3 scripts/validate_v2.py
SITE_URL=http://127.0.0.1:3008 python3 scripts/validate_video.py
```

Larguras: 375, 430, 768, 1024, 1440 e 1920 px. Relatórios de rotas/preços/motion e capturas em /workspace/artifacts/openheimer-correction. Teste do vídeo em /workspace/artifacts/openheimer-site/video-report.json. Sem erros JavaScript nem avisos no teste de motion/navegação repetida.

## Limitações

Testado com Chromium desktop e contexto mobile/touch emulado; não equivale a testes em iPhone/Safari físico. Fallback sem backdrop-filter está implementado, mas não foi ensaiado em um navegador antigo sem a função. Incorporação ao vivo do GStudy não foi verificada por causa do proxy: a prévia usa a gravação aprovada pelo usuário. A aplicação local foi validada; um push não confirma o deploy remoto.
