# Portal V4 — implementação e limites

## Implementado

- Redefinição no AuthExperience aprovado: título solicitado, confirmação de senha, mostrar/ocultar, requisitos 12–128 caracteres (política da aplicação, compatível com limites do SDK), loading e sucesso que substitui formulário por botão de login. Token ausente ou erro de expiração tem estado próprio. Token válido só é confirmado pelo Neon ao redefinir; a presença na URL não comprova validade. Nenhum token é registrado pelo código.
- Frame compartilhado com sidebar, cabeçalho contextual, navegação adaptada, cards, timeline, skeleton e animações com reduced-motion. A landing page e o design de login foram preservados.
- Dashboard do cliente com contagens, entrega, última atualização e projetos reais. Estado vazio sem dados fictícios. Detalhes com plano, início, entrega, progresso calculado pelas etapas concluídas, etapa atual, prévia HTTPS e histórico. Plano e início podem ser editados no admin.
- Admin com métricas reais, gestão de clientes/projetos/etapas, etapa aguardando aprovação e publicação de atualizações vinculadas a etapas e links. Sem deploy para atualizar conteúdo.
- Suporte persistido: cliente abre por categoria, consulta respostas e encerra a própria solicitação; admin responde e altera status. Todas as operações têm autorização no servidor. Respostas e alterações geram auditoria.
- Minha conta: nome do cadastro editável, e-mail somente leitura, alteração de senha pela interface aprovada e logout. Roles e IDs não são editáveis.
- Pix manual: admin registra valor em reais; cliente pode avisar que pagou; somente admin confirma após marcar conferência. Confirmação tem autor e horário. Transação e filtro de estado impedem confirmação duplicada. Chave de idempotência evita duplicar a mesma submissão de cobrança. Valores são inteiros em centavos no banco. Sem pagamento automático, API Nubank ou comprovante tratado como confirmação.
- Convite administrativo implementado pelo SDK: consulta identidade exata, provisiona quando necessário com senha aleatória não compartilhada e role user do provedor, vincula o cliente e solicita e-mail oficial de definição de senha. A permissão client é determinada pelo cadastro habilitado. Não muda papéis de identidades existentes. O cliente confirma o e-mail por OTP e define sua senha. A auditoria registra solicitação de envio, não comprova entrega. Essa ação ainda não foi executada com sessão administrativa real.

## Migração e ambiente

Drizzle gerou 0001_old_luminals.sql, aplicada somente em dev-openpage-portal (br-quiet-sun-b6nximsd), no projeto OpenPage. Cria suporte, respostas, pagamentos e reserva estrutural de convites; adiciona início do projeto, etapa e link das atualizações. Não apaga tabelas ou dados. A tabela reservada de convites não é usada como substituto dos tokens do Neon. Não aplicar automaticamente em produção.

O contexto .neon local foi ajustado para a branch de teste; .env.local e Vercel Preview continuam usando essa branch. Não houve alteração de produção ou dos Supabase GStudy/barbearia. A regra de Preview protegido continua valendo para e-mails de ativação/reset. O domínio final público e SMTP definitivo precisam ser configurados e testados antes da liberação a clientes.

Variáveis novas opcionais: PIX_KEY e PIX_RECIPIENT_NAME. Ausentes, o portal orienta combinar os dados de recebimento diretamente; não inventa uma chave. A conta bancária não é acessada pela aplicação.

## Documentos

Área e contrato PrivateDocumentStorage preparados. Armazenamento privado, upload, metadados e URLs assinadas ainda não implementados nem habilitados. O botão administrativo fica desabilitado e a interface informa indisponibilidade. Nenhum documento confidencial é colocado em public/. Não há download privado declarado funcional.

## Testes executados

- Lint, TypeScript e build passaram.
- Playwright: quatro telas de autenticação nos cinco tamanhos solicitados, sem overflow; cinco capturas; visibilidade de senha, navegação, recuperação simulada, OTP inválido simulado, reset sem token, senhas divergentes e reset bem-sucedido simulado (formulário removido e token removido da URL). Nenhum e-mail real é enviado pelo teste visual.
- Neon branch de teste: migração aplicada; teste transacional de cobrança, restrições de valor e confirmação, filtro de proprietário e idempotência da confirmação; criação de ticket e resposta e filtro de proprietário de tickets. Dados transitórios revertidos para savepoint. Esses testes usam a conexão administrativa do banco: não provam autenticação nem isolamento end-to-end da aplicação.

## Pendências antes de produção

Confirmar identidade administrativa exclusiva com o titular e configurar o papel apenas na branch de teste. Executar CRUD, convite, entrega de e-mail, confirmação OTP, reset e duas sessões reais no Preview. O login confirmado anteriormente pelo titular não comprova automaticamente as novas operações.

Testar cliente A tentando projeto, ticket e pagamento de B; tentativas de mutação e confirmação de pagamento sem papel admin; acesso desabilitado; concorrência e repetição das ações. Usar docs/AUTH-PREVIEW.md e scripts/test_auth_preview.mjs como base. Não adicionar bypass de autenticação para facilitar esses testes.

Concluir armazenamento privado e documentos. Configurar dados Pix reais. Completar fluxo de mensagens de convite com teste de entrega e recuperação de falhas parciais. Sem conta administrativa verificada, suporte/convites/Pix pelo navegador permanecem não homologados.

Arquivos principais: lib/db/schema.ts, lib/projects/portal.ts, portal-actions.ts e actions.ts; components/project-portal/{sidebar,workspace.module.css,action-form,sections,client-dashboard,forms,ui}; rotas cliente/admin e AuthExperience. Migração e validação visual ficam versionadas. Estado: Preview para homologação; NÃO pronto para produção.
