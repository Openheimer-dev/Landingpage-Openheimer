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
