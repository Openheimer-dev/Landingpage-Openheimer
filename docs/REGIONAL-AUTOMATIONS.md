# Região dos sites externos e regras operacionais

Implementação na branch `feat/saas-regional-automation-parity`, sobre o PR #3. Não publicada em produção. O domínio informado pelo titular, `https://openheimer.vercel.app`, foi confirmado como alias do mesmo projeto Vercel; tornou-se o fallback canônico no código. `NEXT_PUBLIC_SITE_URL`, quando definido, continua tendo precedência.

## Entregue no código

- Endpoint `GET /api/public/sites/:slug/region`: lista explícita de campos públicos. Exige tenant ativo, cliente habilitado, projeto do mesmo cliente e website HTTPS com status `published`. Nunca inclui e-mail do cliente, usuários, sessões, credenciais ou operações. Sites de teste sem projeto publicado retornam 404.
- Integração no repositório `template-barbearia-cliente`, branch `feat/openpage-regional-sites`: texto, formatos de data e dinheiro, metadados e paleta. Sem barra de tradução. O Worker consulta a configuração no servidor; a interface atualiza ao abrir, ao ganhar foco e a cada minuto. O export estático original e o backend existente de agendamentos permanecem.
- Verificação da moeda e do fuso do backend externo antes de ativar a integração. Não se convertem valores nem se atribui USD/EUR a preços cadastrados em BRL. Um perfil divergente é recusado até revisar os preços e o backend.
- Jornadas por profissional, pausa, folga, fechamento e ausência por data; capacidade e minutos livres calculados com os intervalos reais. Horários ambíguos/inexistentes de mudança de horário de verão são recusados.
- Agenda e fila usam o mesmo lock transacional por empresa; duração inclui buffer. Preferência “qualquer profissional” escolhe um disponível. Reserva temporária expira em 15 minutos; confirmação vencida é recusada. Reservas expiradas deixam de bloquear disponibilidade mesmo sem cron.
- Livro financeiro com entradas/saídas, pendente/efetivado/anulado, idempotência por requisição, auditoria, fornecedor/notas e CSV com neutralização de fórmulas. Atendimento concluído não confirma recebimento. Pagamentos e mensagens automáticas permanecem desativados.
- Reativação exige cliente cadastrado, autorização registrada, visita/pedido concluído nos últimos 730 dias e ausência de reserva futura. Autorização/revogação têm evidência e ator. O contato é manual.
- Relatórios de abertura/fechamento são snapshots únicos por empresa/dia/tipo. Meta, ocupação e valores efetivados usam a moeda e o fuso do tenant. Histórico de operações para análises não se limita às 50 linhas da listagem.
- Raio-X adicional: comparação com o dia anterior exige ao menos 10 registros em cada amostra; retenção exige três dias diferentes de atendimento concluído e usa intervalo mediano, sem prever abandono. Encaixes por serviço respeitam jornada, pausa, ausências, duração e buffer.
- Web Push opcional com autorização explícita por conta/empresa, controles de abertura/fechamento, verificação de permissão do aparelho, service worker e registro de entregas/retries. Endpoint de inscrição limitado a serviços de push conhecidos, sem proxy arbitrário. Payload de tela bloqueada não inclui nomes ou valores. Remoção de acesso é reavaliada ao entregar. Implementado, mas não ativado nem testado em aparelho real.
- Dispatcher autenticado `POST /api/internal/saas/reports`, desativado por padrão: expira reservas, gera snapshots por horário local e, somente se Web Push estiver habilitado e houver opt-in, processa entregas. Não envia e-mails ou WhatsApp.

## Migração e preservação

`drizzle/0009_saas_operational_parity.sql` foi gerada com Drizzle para as seis tabelas novas; complementos aditivos incluem buffer/expiração de agendamentos e foreign keys compostas de propriedade. A migração adicional `0010_saas_push_optin.sql` cria inscrições e registro de entregas com foreign keys compostas por empresa. Ambas foram aplicadas exclusivamente em `dev-openpage-portal` (`br-quiet-sun-b6nximsd`, projeto `noisy-feather-80148434`). Não houve migração, gravação, merge ou deploy em produção.

Atenção ao histórico anterior do repositório: as migrations manuais 0007/0008 não constam dos snapshots antigos de `drizzle/meta`. Não rodar `drizzle-kit push` nem aplicar uma geração que recrie as tabelas existentes. Esta migração é aditiva e foi revisada e aplicada como transação explícita na branch de teste. `drizzle.config.ts` inclui ambos os arquivos de schema. O baseline completo precisa ser reconciliado antes de adotar migrations automáticas em produção.

Original `template-barbearia-dono` foi consultado como referência; seu código publicado, Worker e Supabase não foram modificados. Nenhum Supabase do GStudy ou da barbearia recebeu alterações.

## Evidências e limites

- Lint, TypeScript e build passaram no portal; o comando de build precisa da permissão normal de execução/rede do ambiente para o subprocesso do TypeScript capturar stdout. Nenhuma checagem do compilador foi desativada.
- Regras: expediente, pausa, ausência, sobreposição, buffer, tenant do profissional, hold expirado, fronteira de dia e horário de verão, financeiro efetivado/moedas e consentimento passaram em `scripts/test_automation_rules.ts`.
- Perfil público: estados fechado/suspenso, vínculo publicado, HTTPS, exclusão de campos privados e paleta inválida passaram em `scripts/test_public_region.ts`.
- SQL real de teste: `scripts/fixtures/automation-db-test.sql` passou, com fixtures revertidas por subtransação. Verificou foreign keys entre empresas, valores negativos, idempotência, mudança de pendente para efetivado e snapshot imutável. Isso não substitui autorização autenticada por HTTP.
- Playwright: 12 combinações de novas telas (6 nichos × 390/1440), navegação e payload de formulário passaram. Transporte das server actions é simulado no harness. A suíte regional anterior de 36 larguras/nichos também passou.
- HTTP real local: dispatcher desativado retorna 503; slug inválido retorna 404; `/admin` encaminha sem sessão para login; três server actions operacionais recusam chamadas sem sessão. Redirect de página pode ser enviado em stream HTTP 200 pelo Next, com marcador de redirecionamento; não confundir com acesso concedido.
- Worker externo foi compilado em dry-run e testado no runtime Miniflare: origem fixada, método, ausência de encaminhamento de credenciais, moeda divergente, integração desativada e assets preservados. O teste encontrou `redirect:error` incompatível com Workers; corrigido para `manual`, recusando respostas 3xx.

## Executar e validar

```sh
node --import tsx scripts/test_automation_rules.ts
node --import tsx scripts/test_public_region.ts
node --import tsx scripts/test_vision_analytics.ts
npm run lint
npm run typecheck
npm run build
```

Para o harness, incluir o alias adicional `--alias:@/lib/saas/automation/actions=./scripts/fixtures/vision-actions.ts --alias:@/lib/saas/automation/push-actions=./scripts/fixtures/vision-actions.ts` no comando de esbuild de `VISION-SAAS-VALIDATION.md`, e executar `node scripts/test_vision_automation.cjs`. Para o teste HTTP isolado, executar `node scripts/run_automation_http.cjs` após o build; ele inicia e encerra seu próprio servidor local. `TEST_BASE_URL` permite apontar `test_automation_http.cjs` para um servidor já iniciado.

Para o agendador: gerar um segredo pelo canal seguro, configurar `SAAS_CRON_SECRET` e `SAAS_AUTOMATIONS_ENABLED=true` apenas no Preview validado, e usar um agendador autenticado que faça POST em intervalo compatível com o ambiente. Nenhum agendador externo foi provisionado ou cobrado. Não ativar em Production antes dos testes reais.

## O que ainda impede afirmar paridade completa e publicar

1. Login, logout, recuperação, persistência de mutações após relogar e acesso cruzado com as duas contas comuns verificadas precisam ser executados no novo Preview protegido. Não há senhas de teste nem sessões compartilhadas neste ambiente. Testar `/admin` com cliente autenticado, IDs e server actions de outra empresa, não apenas os botões.
2. Testar disputa simultânea do mesmo horário por HTTP autenticado, fila completa e confirmação manual de recebimento no Preview. O lock e as constraints têm implementação/testes de regra e banco; não alegar validação end-to-end da concorrência.
3. Vincular um domínio externo de teste e configurar a mesma moeda/fuso do catálogo externo. Validar a rota pública a partir desse Worker sem desativar a proteção da Vercel. Nenhum website real foi vinculado a um cliente de teste.
4. Validar e ativar agendador e entrega Web Push em aparelho de teste com opt-in. Os controles, dispatcher, outbox e análises determinísticas estão implementados; não se confirmou entrega real nem execução periódica remota. Notificação de novo agendamento, filtros avançados equivalentes a todos os relatórios legados e integrações adicionais do sistema original ainda exigem revisão de paridade; não declarar equivalência completa. Campanhas continuam manuais; nenhum envio externo foi ativado.
5. Aplicar e validar migrações produtivas somente depois de reconciliar o baseline e passar os critérios anteriores. Não publicar enquanto houver autenticação/autorização ou persistência não verificadas.

## Configuração e validação de Web Push

`SAAS_PUSH_ENABLED=false` por padrão. Para habilitar só em Preview: gerar par VAPID com `web-push.generateVAPIDKeys()` por canal seguro; salvar `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` e `VAPID_SUBJECT` (mailto/HTTPS autorizado) no ambiente do servidor. Não colocar chave privada em NEXT_PUBLIC nem no chat. O browser recebe apenas a chave pública pela action autenticada. O usuário precisa escolher os relatórios, clicar Ativar e permitir notificações; no iPhone, usar o site instalado na Tela de Início.

`0010` e `scripts/fixtures/push-db-test.sql` passaram no banco de teste, sem enviar notificações; fixtures revertidas. Contrato de inscrição passou nos testes de HTTPS, allow-list, credenciais/porta, SSRF e formato das chaves. Entregas têm unicidade por relatório/aparelho e até três tentativas; um crash após envio pode produzir repetição (protocolo at-least-once). Endpoints 404/410 são desativados. O payload é genérico e localizado pelo cadastro do cliente. Dispositivos que perderem o acesso não recebem novos avisos. O estado do relatório e da conta é verificado no servidor quando o link é aberto.

A implementação não provisiona agendador nem cobra serviços. Sem variáveis válidas, os controles mostram que o ambiente ainda não foi habilitado. Não houve pedido de permissão de notificação a usuários reais nem envio real durante os testes.

A inicialização regional da moeda também considera o livro financeiro manual e compartilha o lock por empresa com os lançamentos. Assim, mudar apenas o idioma do cliente não troca a unidade de valores históricos nem disputa com a primeira entrada financeira.
