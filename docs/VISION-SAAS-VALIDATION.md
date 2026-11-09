# Redesign SaaS Vision UI — retomada de 9 de novembro de 2026

## Referência e diagnóstico

Briefing completo e imagem fornecidos foram lidos antes das alterações. Base: main 7384ff0; branch de trabalho fix/vision-saas-six-niches.

Figma: arquivo GPsXpVhjX6O47kbMPZJqbj, Dashboard Screen 580:3777. Screenshot 1920 × 1654 obtido; metadados geométricos do frame e contextos detalhados de boas-vindas e indicador obtidos. O conector atingiu o limite do plano Starter ao ler os demais componentes; Tables 580:3399 e Billing 580:3007 não foram integralmente inspecionados. Não se declara equivalência pixel a pixel dessas telas.

A imagem fornecida mostra sidebar ausente e região vazia. A reprodução isolada da main atual mostrou sidebar em x=16, y=16, largura=260, display=flex, opacity=1, transform=none; seis cards de conteúdo presentes. Portanto, a causa do incidente publicado **não foi comprovada**. Não atribuir o defeito a overflow ou animação sem reproduzir a sessão afetada. O novo teste usa os componentes reais, SiteChrome, ClientePortalShell e o CSS global, substituindo apenas navegação/transporte de ações. O teste anterior de showcase montava HTML diferente da aplicação; não validava a UI real.

## Implementação

- Composição compartilhada para seis nichos: sidebar fixa de 264 px, conteúdo em x=298 no desktop, quatro KPIs de 80 px, destaques em três colunas, gráficos aproximadamente 58/42, tabela/atividade aproximadamente 66/34. Tablet e mobile usam drawer com fechamento, Escape, foco e retorno ao acionador.
- Welcome e canvas locais do repositório oficial MIT Vision UI Free React; licença e atribuição em public/saas/vision. Não há screenshot usado como interface.
- Operações, catálogo, profissionais e financeiro compartilham componentes. Pedidos/agendamentos passam pelas ações existentes no servidor. Catálogo e variantes/estoque usam ações novas com autorização de tenant e filtros por tenant/id. Valores de produto vinculado são conferidos no servidor; profissional deve pertencer ao tenant.
- Removidos componentes Vision antigos sem consumidores que continham gráficos, tendências e satisfação fictícios. Dashboard calcula séries com registros carregados, respeitando fuso do tenant. Sem dados: traço/empty state; zero é válido. Receitas somam apenas operações concluídas e não afirmam liquidação bancária.
- Sem cartão bancário, faturas, taxas ou atividades fabricadas. Suporte aponta para /cliente/suporte. Pagamentos automáticos continuam desativados.
- Copy compartilhada pt-br/en/es/fr-ca; escolha manual persistida por tenant no navegador e preferência inicial do tenant preservada. Dados de negócio inseridos pelo cliente não são traduzidos artificialmente.
- Nenhuma nova migração. Colunas de serviços e variantes conferidas por leitura na branch de teste e produção; nenhuma gravação em produção nesta entrega.

## Testes executados e limites

Lint, TypeScript e build passaram. Sete suítes existentes de SaaS Factory passaram. Teste novo de analytics passou: ausência, zero, receita apenas concluída, separação agenda/pedidos e fronteira de dia no fuso.

| Nicho | Layout 360/390/768/1024/1440/1920 | Drawer/abas/idiomas | Envio de catálogo | Criação operação/status |
|---|---|---|---|---|
| Cafeteria | passou | passou | transporte simulado | transporte simulado |
| Barbearia | passou | passou | transporte simulado | transporte simulado |
| Dentista | passou | passou | transporte simulado | transporte simulado |
| Clínica | passou | passou | transporte simulado | transporte simulado |
| Restaurante | passou | passou | transporte simulado | transporte simulado |
| Roupas | passou | passou | transporte simulado | transporte simulado |

Cenários vazios e com registros, 36 combinações cada, sem overflow horizontal ou pageerror. Capturas full-page incluem topo, meio e final. São fixtures de teste identificadas; não são sessões reais. Navegação/ações e dados são substituídos no harness; esses resultados não comprovam autenticação, persistência por HTTP ou isolamento de contas.

Teste SQL transacional nos seis nichos passou na branch dev-openpage-portal: criação/leitura de operações, atualização de status, produtos, serviços, profissionais e estoque; fixtures revertidas por savepoint. Isso comprova compatibilidade das tabelas, não autorização HTTP. Na primeira execução, a fixture omitia campos obrigatórios; corrigida e repetida com sucesso. Nenhum cliente real foi criado.

Acessibilidade: labels de formulário, foco visível, drawer com Escape e contenção de Tab, aria-current na navegação; reduced motion respeitado. Não foi feita auditoria completa com leitor de tela ou axe. Performance: assets locais ~424 KiB no total, sem biblioteca nova no runtime, SVGs de gráfico gerados dos dados, blur reduzido de 120 para 10–12 px. Não há medição de Core Web Vitals em sessão autenticada.

## Reproduzir testes

```sh
mkdir -p work/vision
node_modules/.bin/esbuild scripts/fixtures/vision-harness.tsx --bundle --jsx=automatic --loader:.module.css=local-css --define:process.env={} --alias:next/navigation=./scripts/fixtures/vision-router.tsx --alias:next/link=./scripts/fixtures/vision-router.tsx --alias:@/lib/saas/service=./scripts/fixtures/vision-actions.ts --alias:@/lib/saas/automation/actions=./scripts/fixtures/vision-actions.ts --alias:@/lib/saas/automation/push-actions=./scripts/fixtures/vision-actions.ts --external:/saas/* --outfile=work/vision/after.js
node scripts/test_vision_components.cjs
VISION_TEST_EMPTY=1 node scripts/test_vision_components.cjs
node --import tsx scripts/test_vision_analytics.ts
```

Playwright/Chromium precisam estar disponíveis na máquina de testes. CHROMIUM_PATH pode definir o executável. O SQL de fixture deve rodar **somente** dentro de transação/savepoint em branch isolada, com rollback; nunca executar o DO isoladamente em produção.

## Bloqueios para merge e produção

1. Login/logout e duas contas verificadas precisam de sessões reais no preview protegido. As variáveis AUTH_TEST_A/B_EMAIL/PASSWORD não estão disponíveis. Não enviar senhas no chat. Confirmar contas/sessões no navegador compartilhado ou configurar credenciais de teste pelo canal seguro.
2. Criar, editar e relogar em cada tenant; confirmar persistência. A não pode ler/escrever B, nem selecionar produto/profissional/variante de B. Testar ações diretamente, não só botões.
3. Conferir a sessão em que o defeito original acontece e logs da versão publicada. Causa raiz do incidente continua pendente.
4. Comparação integral das telas de tabelas e financeiro requer acesso à referência após o limite Figma; revisão visual final ainda pendente.
5. Conferir variantes/estoque e fluxo de pedidos/agenda no preview com dados autorizados; horário digitado no formulário usa o fuso do navegador. Não há reserva/decremento automático de estoque ou prevenção nova de colisões de agenda nesta entrega.
6. Nenhum merge/deploy de produção enquanto os critérios acima permanecerem pendentes. O usuário autorizou publicação **após validar tudo**; não interpretar os testes simulados como validação completa.

## Ajustes solicitados após a primeira captura real

O cliente confirmou login no preview como migkkja@gmail.com e enviou uma captura da Central e do SaaS. A captura do SaaS mostra sidebar e dashboard visíveis; isso confirma o resultado visual nessa sessão, sem comprovar isolamento ou mutações. Foram criados seis tenants TESTE A vinculados somente à conta autorizada, e um TESTE B separado na branch de teste. Não houve gravação produtiva.

- Seletor manual de tradução removido; preferência do cliente é lida no servidor. O padrão de moeda de novos SaaS segue pt-br→BRL, en→USD, es→EUR, fr-ca→CAD. Ao editar um cliente, tenants sem operações herdam a nova moeda. Tenants com histórico financeiro preservam a unidade monetária; não se faz conversão cambial nem relabel de valores históricos.
- Central recebeu textos do dicionário existente conforme o cadastro. Isso não traduz automaticamente sites de clientes hospedados em repositórios independentes; esses sites ainda precisam consumir a mesma configuração regional. A landing institucional não foi redesenhada.
- Card de ajuda removido da sidebar; suporte fica como aba/link, conforme a referência operacional fornecida.
- Cores escuras produzem superfícies claras bege, texto marinho e acentos da marca. Cores claras usam superfícies escuras. A água-viva agora usa uma máscara de luminância tingida pela marca, sem pixels azuis fixos no painel. Fonte, peso e contraste ajustados.
- Repositório template-barbearia-dono consultado sem alterações. A conversa referenciada não pôde ser lida: read_thread não está disponível neste ambiente.
- Adicionadas abas Clientes, Análises, Raio-X, Modo Resgate, Configurações e Suporte; períodos Hoje/Semana/Mês no dashboard. Clientes e profissionais têm criação/edição autorizada por tenant; configurações comerciais são persistidas no servidor. O Raio-X atual resume registros e expediente; Resgate filtra ausência de retorno em registros carregados, sem envio de campanha. Isso NÃO equivale à paridade completa com o Raio-X 4.0, scheduler, push, ocupação por minuto, campanhas, fila de espera e livro-caixa do template original. Essas funções continuam pendentes de adaptação segura ao Neon; não há botões alegando execução dessas automações.

Testes regionais: scripts/test_regional_settings.ts e scripts/test_vision_regional.cjs. A suíte de componentes anterior delega para a suíte regional, pois o contrato antigo de seletor manual deixou de existir. Fixtures de navegador não comprovam autenticação nem persistência real por HTTP.

A implementação posterior de regras operacionais, integração regional externa e Web Push opcional está descrita em REGIONAL-AUTOMATIONS.md. Os limites de autenticação real e publicação continuam válidos; as limitações antigas de prevenção de colisão/ocupação foram tratadas nessa branch, sem implicar validação end-to-end.
