# Procedimento Operacional: Migrações de Banco e Prevenção de Descompasso

## 1. Contexto do Incidente (Erro 42703)
- **Erro diagnosticado:** `ERROR 42703: column "website_url" does not exist` na tabela `openpage_projects`.
- **Causa raiz:** O arquivo `drizzle/0008_project_website_status.sql` foi criado e executado na branch de desenvolvimento (`dev-openpage-portal`), mas não havia sido aplicado na branch `production` do Neon utilizada pela Vercel em produção. Além disso, `drizzle/meta/_journal.json` não possuía a entrada de índice 8 referente a essa migração.
- **Resolução:**
  1. Verificação de schema no cluster Neon de produção via Neon API / MCP (`information_schema.columns`).
  2. Validação da existência do snapshot manual `backup-pre-saas-factory-production` e retenção contínua de WAL (6 horas) no Neon.
  3. Execução aditiva das instruções `ALTER TABLE "openpage_projects" ADD COLUMN IF NOT EXISTS "website_url" text;` e `ALTER TABLE "openpage_projects" ADD COLUMN IF NOT EXISTS "website_status" text DEFAULT 'building' NOT NULL;` diretamente na branch `production`.
  4. Conciliação do journal `drizzle/meta/_journal.json` adicionando a entrada correspondente.
  5. Verificação da contagem de registros antes e depois (100% dos dados de clientes, projetos, convites e saas preservados).
  6. Execução com sucesso da query `SELECT ... website_url, website_status FROM openpage_projects`.

## 2. Ordem Obrigatória de Operação Pré-Deploy
Para prevenir que novos deploys quebrem por colunas ainda inexistentes no banco de produção, a ordem estrita de publicação é:

1. **Criar e testar migração SQL:** O arquivo deve ser sempre aditivo (`ADD COLUMN IF NOT EXISTS`) com defaults seguros.
2. **Atualizar `_journal.json`:** Registrar a entrada no arquivo de metadados do Drizzle.
3. **Aplicar na branch `production` do Neon:** Garantir que o banco de produção receba a alteração antes ou simultaneamente à publicação do código.
4. **Executar verificação pré-flight:** Rodar `npm run test:db` para atestar que as colunas existem e que a query de seleção roda sem erros.
5. **Deploy no GitHub / Vercel:** Somente com os testes aprovados, fazer push/merge para `main`.
