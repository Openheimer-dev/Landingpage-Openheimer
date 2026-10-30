# Portal do Cliente — projeto Supabase exclusivo

Esta implementação prepara a Fase A, Pix com conferência manual. Não há integração bancária automática nem acesso ao Nubank. O Supabase da barbearia não foi acessado ou alterado. Nenhum projeto remoto foi criado e nenhum cliente foi cadastrado em produção.

## Conectar um projeto novo

1. No Supabase, crie um projeto **novo** chamado `portal-clientes`, na organização e região desejadas. A criação e eventual custo ficam sob seu controle. Não selecione o projeto da barbearia.
2. No SQL Editor do projeto novo, execute `supabase/migrations/202610300001_manual_pix.sql`. É uma migração inicial, para banco vazio. Não reaplique o arquivo em um banco já migrado. Alternativamente, use o fluxo de migrações Supabase vinculado explicitamente ao ID do projeto novo.
3. Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (anon ou publishable) e `PORTAL_SITE_URL`, conforme `.env.example`, no ambiente de desenvolvimento e na hospedagem. Depois gere um novo build/redeploy para aplicar as variáveis. Não use service_role. Não envie chaves privadas pelo chat. Nenhuma é necessária nesta implementação.
4. Em Authentication > URL Configuration, configure Site URL com a origem publicada e autorize exatamente a URL `<origem>/auth/confirm`. Para desenvolvimento, autorize a origem local utilizada. Habilite login por e-mail, configure SMTP para produção, limites de envio e proteções contra abuso. O fluxo usa link por e-mail com PKCE e troca de código no servidor.
5. Entre por `/entrar` com seu e-mail. No SQL Editor do **projeto novo**, autorize seu usuário real: `insert into public.portal_admins(user_id) values ('UUID_DO_SEU_USUARIO');`. Essa operação é administrativa e não fica disponível para clientes. Não use metadados editáveis do usuário para definir administradores.
6. Entre em `/admin/pagamentos` para configurar a chave Pix real (e-mail, telefone internacional ou chave aleatória), titular e confirmação de acompanhamento do responsável legal. Não há chave fictícia nem QR Code inventado. A validação de formato não comprova titularidade: confira no banco.
7. Teste com contas controladas no projeto exclusivo antes de usar com clientes. Confirme autenticação, isolamento, upload real no Storage e links assinados. A integração remota ainda depende desses passos.

Não é preciso alterar a landing page para conectar o projeto. `/entrar`, `/contratar`, `/portal` e `/admin/pagamentos` são rotas adicionais; os CTAs públicos existentes continuam no WhatsApp. Sem variáveis Supabase, as novas telas mostram indisponibilidade e não aceitam pedidos.

## Fluxo e permissões

O cliente autentica o e-mail antes de criar o pedido; esse e-mail verificado é usado como contato. O formulário mostra resumo por prazo antes do aceite. Os preços são recalculados no PostgreSQL, nunca aceitos do formulário: Essencial 680/990/1290 reais; Premium 799 reais de implantação e 49,99/44,99/39,99 reais mensais. Mantenha a migração e `lib/pricing.ts` alinhadas ao alterar preços; pedidos existentes preservam os valores contratados.

`Já fiz o Pix` apenas registra declaração. Comprovante também não confirma nada. A confirmação exige administrador autorizado, valor exato, data válida e confirmação explícita de conferência no Nubank. A função bloqueia a linha do pedido e grava revisão/auditoria na mesma transação; um índice impede confirmação duplicada. Revisões rejeitadas permitem nova declaração.

O convite é disponibilizado **dentro do portal**, após confirmação financeira e conferência explícita dos requisitos contratuais. Não há envio automático de e-mail de convite. O cliente autenticado aceita o convite para ativar o acesso. Pagamento, pedido e acesso são estados separados. A área ativa mostra o projeto e próximos passos; gestão de arquivos e marcos do projeto não faz parte desta Fase A.

Pedidos negociados pelo WhatsApp são cadastrados no painel com o UUID do cliente que já entrou pelo e-mail. Isso reutiliza o mesmo usuário, pedido e processo financeiro, sem cadastro duplicado.

RLS permite ao cliente ler somente seus pedidos e mensalidades. Escritas financeiras diretas são revogadas; funções autenticadas validam estados e papéis. Administradores são definidos apenas por provisionamento privilegiado. A configuração Pix é privada, lida pelo cliente apenas por função limitada a seus pedidos. O bucket `pix-receipts` é privado, limitado a PDF/JPEG/PNG e 5 MB, com autorização por pedido. Downloads no painel usam links assinados de 60 segundos. Comprovantes são arquivos não confiáveis; não são executados nem renderizados inline pelo portal.

As mensalidades futuras são registros separados, inicialmente pendentes e sem vencimento até a definição do início contratual. A implantação não as quita. Calendário, vencimentos e conferência individual são Fase B. O `ManualPixProvider` só registra declarações e consulta estados internos. Automação, webhooks, reconciliação e provedores habilitados são Fase C, não implementada.

## Verificação

Com Node.js 22:

```
npm ci
npm run lint
npm run typecheck
npm run build
node scripts/test_portal.mjs
```

O teste usa PostgreSQL embarcado PGlite com usuários locais descartáveis e schemas mínimos Auth/Storage. Executa a migração, RLS com dois clientes, preços dos três prazos, consentimento, proibição de autoaprovação, confirmação administrativa, duplicidade, convite condicionado, ativação do titular, auditoria e mensalidades futuras pendentes. Ele não substitui teste remoto de Supabase Auth, Storage, SMTP e políticas da infraestrutura real.

Após configurar o projeto novo, repita o fluxo em navegador com dois clientes distintos e um administrador, incluindo arquivos reais de teste e links assinados. Não habilite uso comercial antes dessa verificação e da revisão das condições da conta com o responsável legal. Não há confirmação de implantação na Vercel nem de testes em Safari real.

## Resultado nesta entrega

Lint, TypeScript, build e `npm run test:portal` passaram. A regressão das seis rotas públicas em seis larguras e o teste das animações também passaram em Chromium. As seis telas novas foram verificadas em 390 e 1440 px sem configuração: retornam a mensagem de indisponibilidade, sem dados Pix, sem aceitar operações e sem overflow horizontal. Nenhuma operação remota Supabase foi executada. A confirmação bancária permanece estritamente manual.
