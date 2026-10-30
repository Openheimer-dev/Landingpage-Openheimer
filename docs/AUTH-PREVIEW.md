# Diagnóstico de Neon Auth e validação em preview

## Resultado observado

Auth habilitado em dev-openpage-portal (br-quiet-sun-b6nximsd), projeto OpenPage. Banco neondb, endpoint ep-dawn-glade-b6c5v0pd. DATABASE_URL usa o pooler desse endpoint; NEON_AUTH_BASE_URL usa o endereço neonauth do mesmo endpoint e o caminho /neondb/auth. Cookie secret presente e com 32+ caracteres. Nenhum segredo foi incluído neste relatório.

SDK instalado: @neondatabase/auth 0.7.0-beta. Documentação consultada: https://neon.com/docs/auth/reference/nextjs-server e https://neon.com/docs/auth/quick-start/nextjs-api-only. O handler catch-all exporta GET, POST, PUT, DELETE e PATCH; o cliente usa o proxy da própria origem. O SDK administra cookies HttpOnly, assinatura e sessão; nenhum cookie de domínio cruzado foi configurado. As páginas e Server Actions verificam sessão no servidor.

A política de rede aplicada no Codex não inclui o host de Auth. A tentativa direta retorna EAI_AGAIN e o SDK traduz para NETWORK_DNS/HTTP 502. A tentativa pelo proxy obrigatório recebe CONNECT HTTP 403, antes de alcançar o serviço. Portanto a falha observada é de transporte neste ambiente. Não foi possível confirmar disponibilidade ou autenticação real do serviço por essa rede. Não substituir o provedor nem desabilitar TLS.

## Rede deste executor

Pela configuração suportada do ambiente, autorizar HTTPS para ep-dawn-glade-b6c5v0pd.neonauth.c-2.sa-east-1.aws.neon.tech. O runtime Node precisa usar o proxy da sessão; neste Node 24, NODE_USE_ENV_PROXY=1 habilita o suporte. Essa opção não libera destinos bloqueados. O banco usa pg/TCP e precisa também da autorização TCP suportada para ep-dawn-glade-b6c5v0pd-pooler.c-2.sa-east-1.aws.neon.tech:5432; habilitar HTTPS não libera Postgres automaticamente. Não modificar /etc/codex/network-policy.json para tentar liberar acesso.

## Preview isolado (ainda não publicado)

1. Criar um preview privado com esta revisão, sem promover produção. Configurar DATABASE_URL pooled e NEON_AUTH_BASE_URL da branch de teste; gerar NEON_AUTH_COOKIE_SECRET privado com 32+ caracteres. Não usar credenciais da branch production. Configurar Node 22 compatível com o projeto.
2. Adicionar a origem HTTPS exata do preview aos trusted domains de Neon Auth da branch br-quiet-sun-b6nximsd. Atualmente a lista está vazia e allow_localhost é true; produção ou preview não estão autorizados por isso.
3. A configuração atual tem email/password ativo, cadastro permitido e verificação desativada no serviço. O portal exige e-mail verificado no servidor. Preparar duas identidades de teste verificadas e distintas por fluxo oficial; não remover essa exigência para fazer o teste passar. Não há formulário público de cadastro. O envio de convites ainda não está implementado. Configurar verificação por OTP e entrega de e-mail antes de habilitar clientes.
4. Associar cada identidade de teste a um cadastro habilitado e projeto distinto nas tabelas openpage_clients/openpage_projects da branch isolada. Nenhuma identidade de teste foi criada nesta etapa. Não utilizar contas reais de terceiros. Não promover papéis administrativos automaticamente.
5. Executar `node --env-file=.env.local scripts/check_neon_auth.mjs` no ambiente com conectividade. HTTP 200 de get-session sem cookies prova transporte, não login.
6. Instalar Playwright na máquina de testes (`npm install --no-save playwright` e `npx playwright install chromium`). Em arquivo local ignorado, definir AUTH_TEST_BASE_URL, AUTH_TEST_CONFIRM_ISOLATED=yes, AUTH_TEST_A_EMAIL, AUTH_TEST_A_PASSWORD, AUTH_TEST_A_PROJECT_ID e os três equivalentes B. Não colocar senhas na linha de comando, logs ou Git. Executar `node --env-file=<arquivo-ignorado> scripts/test_auth_preview.mjs`.
7. O teste abre contextos separados, faz login real, recarrega a sessão, acessa o próprio projeto, exige 404 ao acessar o projeto alheio, exige redirecionamento do admin, verifica cookie HttpOnly e faz logout. Para recuperação, AUTH_TEST_SEND_RESET=yes permite enviar uma solicitação somente à caixa de teste. A aceitação da API não comprova entrega: abrir o link recebido, redefinir a senha, confirmar login com a nova senha e rejeição da antiga. Atualizar o arquivo de teste após a troca. Verificar também sessão depois de fechar/reabrir o navegador e prazo de expiração.
8. Registrar evidências sem cookies, tokens ou senhas. Só após todos os testes passar avaliar convites e as fases seguintes. Nenhuma migração deve ser promovida nem o portal publicado como pronto antes disso.

## Correções locais desta etapa

Recuperação agora verifica o campo error retornado pelo SDK, antes ignorado. Login de identidade com e-mail não verificado encerra a sessão e apresenta aviso; antes redirecionava de volta à página de entrada sem explicar o motivo. A validação no servidor continua obrigatória.

## Limites de validação

Os scripts foram preparados; testes com duas contas, entrega de recuperação, persistência autenticada e IDOR real não foram executados, pois não há conectividade nem contas de teste configuradas. Não há aprovação para produção implícita neste documento.
