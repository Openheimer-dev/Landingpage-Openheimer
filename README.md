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

`/`, `/sobre`, `/servicos`, `/portfolio`, `/planos` e `/contato`, com navegação por rotas Next.js e scroll vertical natural.

## Conteúdo e contato

- `lib/site-config.ts`: WhatsApp, metadados e fontes de mídia.
- `lib/content.ts`: serviços, projetos, certificados, planos e depoimentos.
- `.env.example`: domínio público final para sitemap e overrides opcionais.
- `public/brand/`: SVGs oficiais, Manrope e licença SIL OFL.
- `public/media/`: MP4 compacto e poster local.

## Documentação

- [Correção pessoal: relatório de requisitos, testes e limitações](docs/CORRECAO-PESSOAL.md)

- [Conferência completa do V2 e preços](docs/V2-COMPLETO.md)
- [Atualização V2](docs/V2.md)
- [Implementação e decisões](docs/IMPLEMENTACAO.md)
- [Testes e resultados](docs/VALIDACAO.md)
- [Identidade visual](docs/IDENTIDADE.md)

Preços oficiais em `lib/pricing.ts`, com seletor de 1, 2 e 3 anos e composição transparente do Premium SaaS. Certificados e depoimentos aguardam dados reais. O portfólio destaca somente o GStudy, com captura e vídeo reais fornecidos pelo titular. A prévia local funciona sem depender de iframe. O kit antigo foi substituído por esta aplicação e permanece recuperável no histórico Git.
