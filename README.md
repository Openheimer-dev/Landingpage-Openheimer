# Openheimer — Ímpeto

Portfólio pessoal de Miguel de Cassio Openheimer, profissional independente de desenvolvimento web, web design, UI/UX e manutenção. Identidade em marinho e areia, fonte Manrope local e Hero com vídeo original.

## Executar

Requer Node.js 22.

```bash
npm ci
npm run dev
```

## Validar e publicar

```bash
npm run lint
npm run typecheck
npm run build
npm run start
```

Em serviços compatíveis com Next.js, como Vercel, use `npm run build` como comando de build. Nenhum backend ou segredo é necessário.

## Páginas

Páginas públicas localizadas em `pt-br`, `en`, `es` e `fr-ca`: `/[locale]`, `/[locale]/servicos`, `/[locale]/portfolio` (abas Projetos, Sobre mim e Certificados), `/[locale]/contato` e `/[locale]/faq`. As rotas antigas `/planos` e `/sobre` redirecionam para Serviços e para a aba Sobre mim do Portfólio. O portal (`/cliente`, `/admin`) e as APIs permanecem separados do redesign público.

## Conteúdo e contato

- `lib/site-config.ts`: WhatsApp `5519991292235`, e-mail `contato@openheimer.com.br`, metadados e navegação.
- `lib/i18n/`: dicionários completos nos quatro idiomas e configuração de locale.
- `lib/content.ts`: projetos (GStudy) e os 13 certificados reais com PDFs e links de verificação.
- `components/public/`: componentes e páginas do novo site público (`.oh-public`).
- `app/public.css`: estilos do site público, isolados de portal e admin.
- `.env.example`: domínio público final para sitemap e overrides opcionais.
- `public/brand/`: SVGs oficiais, Manrope e licença SIL OFL.
- `public/projects/`: vídeo H.264 do GStudy com `faststart` e poster local.
- `public/certificates/`: imagens WebP e PDFs originais dos 13 certificados.

## Documentação

- [Redesign público: direção visual, páginas, mídias e testes](docs/redesign.md)
- [Diário de bordo do redesign](explicacao/diario.md)
- [Explicação em PDF](explicacao/explicacao.pdf)
- [Enquadramento e animações dos certificados e popovers](docs/MOTION-OVERLAYS.md)

- [Certificados reais e condição comercial atual do Premium](docs/CERTIFICADOS-E-PREMIUM.md)

- [Correção pessoal: relatório de requisitos, testes e limitações](docs/CORRECAO-PESSOAL.md)

- [Conferência completa do V2 e preços](docs/V2-COMPLETO.md)
- [Atualização V2](docs/V2.md)
- [Implementação e decisões](docs/IMPLEMENTACAO.md)
- [Testes e resultados](docs/VALIDACAO.md)
- [Identidade visual](docs/IDENTIDADE.md)

A página pública de planos foi removida do menu e redirecionada para Serviços; os documentos históricos de preços permanecem apenas como registro. O portfólio destaca somente o GStudy, com poster e vídeo reais fornecidos pelo titular, e os 13 certificados reais com ampliação, PDFs e links de verificação. O site público usa Three.js no hero, GSAP nas transições/entradas, Lenis na rolagem interna do desktop e Motion em abas, acordeão e diálogo, com `prefers-reduced-motion` e fallbacks sem JS/WebGL.
