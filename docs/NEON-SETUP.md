# Neon — configuração iniciada, provisionamento bloqueado

Organização: `org-twilight-dew-92581607` (Openheimer).
Projeto fornecido: `noisy-feather-80148434`.
Branch solicitada: `production`.
Serviços solicitados: PostgreSQL e Auth.

## Executado nesta sessão

1. `npm i -g neon@latest` — sucesso (`added 161 packages`).
2. `neon init -y --org-id org-twilight-dew-92581607 --project-id noisy-feather-80148434 --branch production --services postgres,auth` — criou `neon.ts`, instalou `@neon/config` e `@neon/env`, instalou o plugin Neon para Codex e escreveu o contexto local ignorado `.neon`. Saída explícita: **Written offline (--no-checks): nothing was verified**. Não confirma acesso nem existência dos recursos.
3. `neon deploy` — falhou: **Could not reach the Neon API**.
4. `neon login` — mesma falha, antes de apresentar fluxo de navegador.

Diagnóstico: requisição HTTPS a `api.neon.tech` recebeu **403 Forbidden no proxy**. Não havia `NEON_API_KEY`, perfil selecionado, `DATABASE_URL` ou `NEON_AUTH_BASE_URL` no processo; `.env` e `.env.local` não existiam. Nenhuma credencial foi lida ou exibida. Nenhum serviço remoto foi confirmado, e nenhuma variável foi puxada.

O rascunho da rede foi atualizado para incluir `neon.com`, `api.neon.tech`, `console.neon.tech` e `oauth2.neon.tech`, preservando o preset de gerenciadores de pacotes. É preciso revisar/salvar e publicar a configuração do ambiente; salvar o rascunho não altera a política ativa. Endpoints específicos de banco/Auth, quando provisionados, poderão precisar de autorização adicional.

## Retomar

No ambiente deste repositório, após liberar a rede:

```
neon login
neon deploy
```

Conclua a autenticação no navegador quando solicitada. Não envie tokens ou connection strings pelo chat. Se executar login em outro computador, isso não autentica automaticamente a máquina desta tarefa.

Confirme os destinos do projeto e da branch antes do deploy. Use somente este projeto fornecido, sem criar projetos substitutos ou alterar bancos da barbearia. O deploy deverá produzir as variáveis reais em `.env.local` (ou `.env`, quando já existente); ambos estão ignorados pelo Git.

## Integração pendente

As skills instaladas recomendam `pg` com `attachDatabasePool` de `@vercel/functions` para o runtime Node.js/Next.js hospedado na Vercel, preservando pooling. `DATABASE_URL` pooled é para tráfego da aplicação; `DATABASE_URL_UNPOOLED` é para migrações. Não colocar connection strings no cliente.

Para Auth gerenciado, as skills indicam `@neondatabase/auth` e `createNeonAuth`, com `NEON_AUTH_BASE_URL` provisionado e `NEON_AUTH_COOKIE_SECRET` privado gerado na aplicação. Porém, a versão atual consultada (`0.7.0-beta`) declara peer dependency `next >=16.0.0`; este repositório usa Next 15.5.28. A escolha de uma versão comprovadamente compatível ou uma atualização controlada do framework ainda precisa ser resolvida antes da troca. Não instalar ignorando peer dependencies.

As instruções locais estão no plugin Neon instalado pela CLI (skills `neon`, `neon-postgres` e `neon-auth`). O driver, os endpoints e as APIs finais devem ser validados contra as versões efetivamente instaladas.

O login Firebase atual foi preservado, assim como a landing page. Não há PostgreSQL ou Neon Auth conectados ao código ainda; declarar `auth: true` não implementa login. Não foram criadas contas de teste em produção. A migração deverá preservar autorização administrativa, isolamento dos clientes e o escopo sem pagamentos.

## Evidência e limites

`npm run lint`, `npm run typecheck` e `npm run build` passaram após a inicialização local. O build registrou `Compiled successfully` e gerou as páginas. Isso valida a aplicação atual com a configuração local, **não** o deploy Neon, uma consulta real PostgreSQL ou um login Neon.

Faltam, após provisionamento: conectar banco e Auth com as variáveis reais, aplicar migrações versionadas, testar consulta/escrita autorizada, login/logout/restauração de sessão e isolamento entre dois clientes. Só então será possível declarar o Neon funcionando de ponta a ponta.

A aplicação foi iniciada com `npm run start -- --port 3001` (`Ready in 298ms`). Requisições a `/sobre` e `/cliente/entrar` retornaram HTTP 200 com o conteúdo esperado. São verificações locais da aplicação existente; não exercitam serviços Neon.

## CLI depois de clonar

A instalação global da CLI pertence à máquina onde foi feita, não ao Git. Em outro computador, execute os comandos abaixo na pasta do clone. `npx neon@latest` substitui `neon` sem exigir instalação global:

```
npm install
npx neon@latest login
npx neon@latest init -y --org-id org-twilight-dew-92581607 --project-id noisy-feather-80148434 --branch production --services postgres,auth
npx neon@latest deploy
```

O contexto `.neon` é local e ignorado pelo Git, portanto o init/link precisa ser feito também em um clone novo. A autenticação nesse computador não é automaticamente compartilhada com a máquina da tarefa.
