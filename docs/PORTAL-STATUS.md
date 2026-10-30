# Portal — implementação em andamento

## Implementado no código

Next.js atualizado para 16.4.3, ESLint 9 e SDK Neon Auth 0.7.0-beta. Entrada, saída, recuperação e redefinição de senha usam o SDK oficial. A sessão exige e-mail verificado. O papel administrativo é lido da sessão validada pelo servidor; não há escolha de papel no navegador.

Drizzle é o ORM escolhido. As tabelas versionadas são openpage_clients, openpage_projects, openpage_steps, openpage_updates e openpage_audit. Os formulários administrativos usam transações, validação de entrada, verificação de administrador e auditoria. As consultas do cliente exigem cadastro habilitado e e-mail verificado correspondente. O detalhe do projeto verifica o proprietário no servidor.

## Banco de teste

Projeto: noisy-feather-80148434 (OpenPage). Branch isolada: dev-openpage-portal, br-quiet-sun-b6nximsd. A migração drizzle/0000_natural_ken_ellis.sql foi aplicada nessa branch. As variáveis locais reais estão em .env.local, ignorado pelo Git. Nenhuma tabela foi apagada. A migração não foi aplicada em production. GStudy e barbearia não foram alterados.

## Verificação

TypeScript e ESLint passaram. Build Next.js 16 com webpack passou; Turbopack não concluiu neste ambiente, por isso o comando de build usa webpack. As duas regras novas de React Compiler foram desativadas somente nos componentes preexistentes glass.tsx e saas-info.tsx, sem alterar suas animações.

Servidor local: / e /cliente/entrar retornaram 200; /admin sem sessão retornou 307. /api/auth/get-session retornou 502, NETWORK_DNS: o endereço ep-dawn-glade-b6c5v0pd.neonauth.c-2.sa-east-1.aws.neon.tech não resolveu neste executor (EAI_AGAIN). Login real, sessão autenticada, criação de dados pela interface e isolamento entre duas contas ainda não foram verificados. O teste test:portal cobre somente cálculo de progresso.

## Pendente

Liberar conectividade ao endpoint específico de Auth e conexão PostgreSQL da branch no ambiente. Depois testar o fluxo completo antes de promover a migração. Não foi realizado deploy do site.

Convites ainda não implementados: a ação informa indisponibilidade e não envia e-mail. Falta configurar a primeira identidade administrativa autorizada; nenhum usuário foi promovido automaticamente.

Pagamentos, pedidos, documentos privados, suporte e notificações internas ainda não implementados. Não existe cobrança real ativa. Os preços atuais da landing foram preservados: há divergência entre o Premium no prompt e as condições existentes (mensalidades por prazo e primeiro mês grátis), a resolver antes de implementar pedidos.

As instruções antigas de Firebase e o bloqueio por Next 15 em NEON-SETUP.md são históricos; este documento descreve o estado atual.
