# Chat do portal — redesign e validação

## Alterações

Chat com balões proporcionais ao conteúdo, avatares, grupos por remetente, datas/horários reais em America/Sao_Paulo, identificação de IA e atendimento direto. Composer compacto e autoexpansível, Enter/Shift+Enter, rascunho preservado em falha de envio e UUID estável para retry. GSAP anima novas mensagens com reduced motion respeitado; Lenis é excluído da área rolável. Não há presença online simulada.

`/admin/suporte` oferece lista e conversa, contador de não lidas persistido, assumir, resolver, reabrir e reativar IA (bloqueado sem configuração). No mobile há navegação de volta à lista. `/cliente/suporte` mostra apenas a conversa da identidade autorizada. As solicitações formais permanecem em `/admin/solicitacoes` e `/cliente/solicitacoes`, acessíveis pelas informações do atendimento.

Backend preserva Gemini no servidor, limite de uso, persistência transacional e idempotência por UUID. Após transferência, apenas uma reativação administrativa permite novas respostas automáticas. A mensagem de transferência foi atualizada conforme o pedido. Polling a cada sete segundos com aba visível; deduplicação e leitura monotônica por sequência.

## Banco

Migração `0004_supreme_supreme_intelligence.sql`: adiciona `owner_read_sequence`, sem remoção de dados. Aplicada e conferida exclusivamente em `dev-openpage-portal` (`br-quiet-sun-b6nximsd`). Produção não alterada. Testes SQL transacionais de persistência, deduplicação, separação por conversa, marcador de leitura e estados passaram; fixtures revertidas por savepoint. Esses testes não comprovam autorização HTTP.

## Verificação

Lint, TypeScript e build passam. Testes existentes de progresso e validação de documentos passam. Teste Playwright de componentes: 375, 430, 768, 1024, 1440 e 1920 px para cliente/admin; sem overflow horizontal; composer visível; mensagem curta/longa; retry com rascunho; Enter/Shift+Enter; transferência e ações administrativas. HTTP determinístico simulado, sem login real ou chamada Gemini. Capturas ilustram fixtures, não contas de clientes.

Reproduzir o teste visual requer Playwright, Chromium e esbuild no ambiente de desenvolvimento (não usados em runtime):

```sh
mkdir -p work
node_modules/.bin/esbuild scripts/fixtures/chat-harness.tsx --bundle --jsx=automatic --loader:.module.css=local-css --outfile=work/chat-harness.js
node scripts/test_chat_visual.mjs
```

Defina CHROMIUM_PATH se necessário. Capturas em `work/chat-captures`; duas amostras em `docs/screenshots`. O harness testa os componentes isolados, não o layout completo com sidebar/autenticação. Teclado virtual físico ainda exige validação manual; visualViewport é tratado, mas não foi comprovado em aparelho real.

## Bloqueios de merge e produção

Não mesclar enquanto houver testes críticos pendentes. Não promover Preview.

1. Validar login, logout, recuperação e persistência da sessão no preview protegido, conforme `docs/AUTH-PREVIEW.md` e resultados mais recentes em `docs/PREVIEW-RESULTADO.md`.
2. Usar `migkkja@gmail.com` e `alexatecnologica@gmail.com` como clientes de teste separados. A segunda conta ainda precisa concluir a verificação do e-mail pelo fluxo oficial. `mi.c.openheimer@gmail.com` é administrador, não serve como segunda conta comum.
3. Em navegadores separados, cliente A envia mensagem; administrador responde em A; B não pode ver essas mensagens nem acessar `/admin` ou `/api/chat/inbox`. Manipular `thread` no GET/POST de B deve continuar retornando/escrevendo somente a conversa de B. PATCH de cliente deve retornar 403. Testar também projetos/documentos alheios.
4. Recarregar e relogar para comprovar persistência real. Conferir não lidas, troca rápida de conversas, histórico antigo durante polling, resolver/reabrir e transferência sem respostas automáticas posteriores.
5. Configurar GEMINI_API_KEY e GEMINI_MODEL somente no servidor de Preview, com modelo compatível confirmado pelo provedor; testar resposta real e falha controlada. Não há configuração ou teste real de geração nesta entrega.
6. Validar sidebar e teclado virtual em aparelho real, composer e scroll com conversa longa. Proteção da Vercel deve permanecer habilitada.
7. Só depois revisar migrações e variáveis de produção; pagamentos automáticos continuam desativados. Nenhuma alteração em GStudy ou barbearia.
