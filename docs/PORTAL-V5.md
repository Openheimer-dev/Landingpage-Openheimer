# Portal V5 — implementação e homologação

## Progresso e navegação

ProjectProgress substitui o progress nativo, preserva percentuais calculados das etapas e anima o preenchimento com useGSAP (cleanup no unmount, reaproveitamento do valor visual entre atualizações). Sem etapas, exibe estado neutro sem 0/0. O administrador pode adicionar as seis etapas padrão de forma transacional e idempotente, com bloqueio do projeto e auditoria.

ProjectRefresh revalida a cada 30 segundos quando a página está visível e focada, inclusive ao recuperar foco. Não usa WebSocket e não reinicia a animação de entrada ao atualizar dados no mesmo caminho.

SiteChrome separa páginas públicas/auth das páginas do portal. A navbar e o footer públicos não são renderizados dentro do painel autenticado. O painel possui marca, sidebar, cabeçalho contextual e espaçamento próprio. A landing preserva seus componentes e Lenis; apenas recebe o link Já sou cliente no footer. Login mantém o design aprovado. A navegação tem saída/entrada GSAP de 180/260 ms e indicador compartilhado Motion de 240 ms. Reduced-motion respeitado. A skill animate não estava disponível; não foi usada.

## Documentos privados

Escolha inicial: bytea no PostgreSQL Neon existente, sem contratação de outro serviço. Não é object storage nem espaço gratuito ilimitado: consome o armazenamento do plano atual. Limites da aplicação: 2 MB por arquivo, 50 MB total incluindo versões removidas. O limite global é verificado sob bloqueio transacional para evitar concorrência. Para volume maior será necessário avaliar object storage privado e seus custos antes de provisionar.

Admin: cliente, projeto opcional, título, categoria, descrição, arquivo, substituição e remoção lógica com auditoria. Cliente: metadados autorizados, visualizar e baixar. Listagens não carregam o conteúdo binário. /api/documents/[id] exige sessão, cadastro habilitado e vínculo ao cliente ou papel admin. Documentos removidos não são entregues. Não há arquivos em public nem tokens de storage no navegador.

Aceita PDF, PNG e JPEG por extensão e assinatura, rejeita HTML/SVG/executáveis, arquivo vazio e tamanho excedido. Rejeita construções explícitas de PDF ativo, inclusive nomes hex-escapados. Essa validação não é um antivírus nem prova ausência de todo conteúdo malicioso/compactado. Respostas têm no-store privado, nosniff, sandbox CSP e nome de arquivo sanitizado. A rota de download sempre revalida acesso; não há URL pública permanente. Remoção é lógica: bytes permanecem no banco para histórico e contam no limite até existir política de expurgo autorizada.

## Chat e Gemini

Conversas e mensagens ficam no banco. O cliente não escolhe qual conversa ler; ela é resolvida pelo cadastro autenticado. Apenas admin pode escolher thread e enviar como proprietário. POST exige mesma origem, valida comprimento e UUID de idempotência; limite por conversa e transação com bloqueio evitam chamadas concorrentes/duplicadas. Histórico carregado em lotes de 100 mensagens, com cursor sequencial e opção de carregar mensagens anteriores; o polling preserva o histórico já carregado.

Estados: ai_active, waiting_for_owner, owner_active e resolved. Pedido de pessoa, assuntos que exigem ação e indisponibilidade da IA encaminham ao proprietário. Solicitações aguardando resposta aparecem como notificação persistente/contador no dashboard administrativo; nenhuma mensagem externa é enviada. A IA não confirma pagamentos nem escreve projetos ou contratos; não tem acesso ao banco ou ferramentas de escrita. Somente as mensagens da própria conversa são transmitidas ao modelo; nenhum documento ou informação de outro cliente é enviado.

Integração direta com a API REST oficial Google Gemini. Referências atuais consultadas: googleapis/googleapis, google/ai/generativelanguage/v1beta/generative_service.proto e model_service.proto, em GitHub oficial. Endpoint generateContent e validação prévia com models.get. GEMINI_API_KEY é servidor apenas; GEMINI_MODEL deve ser models/<identificador realmente disponível>. Não foi inventado modelo, preço, limite gratuito ou credencial. Modelos devem ser conferidos na API antes de configurar. Não foi necessária uma biblioteca adicional para a chamada REST.

Sem chave/modelo, nenhuma chamada de geração é feita. Conversas são encaminhadas para o proprietário. Falha de rede, limite ou resposta inválida também encaminha, sem fingir resposta gerada. A IA é explicitamente identificada na interface. A interface oferece balões, horários, Enter/Shift+Enter, histórico, loading, polling visível a cada 7 segundos e autoscroll apenas quando o usuário está próximo do fim.

## Sessão e verificação

A configuração consultada não exige confirmação em cada sign-in. Não existe código que redefina emailVerified no login. O administrador permaneceu com emailVerified=true. O SDK gerencia cookies e expiração, sem sessão permanente. Cada novo hostname de Preview possui cookies próprios: trocar de deployment pode exigir novo login, mas não deveria exigir verificar novamente um e-mail já confirmado. Login, recarga, reabertura, expiração e logout ainda precisam ser exercitados no navegador com a mesma URL de Preview.

## Banco e contas de homologação

Migrações Drizzle 0002_naive_kingpin.sql e 0003_tense_skaar.sql (ordenação estável das mensagens) aplicadas apenas em br-quiet-sun-b6nximsd (dev-openpage-portal), OpenPage. Produção e outros projetos não alterados. Antes da V5 os projetos A e B realmente tinham zero etapas; isso foi diagnosticado por consulta real. Não foram inventadas etapas concluídas para inflar progresso.

Administrador: mi.c.openheimer@gmail.com. Clientes comuns de teste: migkkja@gmail.com e alexatecnologica@gmail.com. A nova conta e projeto C são exclusivamente de teste. A conta C não foi promovida ou marcada verificada artificialmente. A primeira conta agora é admin e portanto não deve ser usada como cliente A em testes de isolamento.

## Testes executados e pendentes

Lint, TypeScript e build. Testes de cálculo de progresso, componente real isolado com Playwright (17%, 50%, concluído, sem etapas e reduced-motion), captura do componente em work/auth-captures/project-progress.png. Testes de assinatura/tamanho de arquivo e rejeição explícita de PDF ativo. Testes transacionais de metadados de documento, tamanho e estados de conversa/filtros por proprietário no banco de teste, revertidos sem resíduos. Essas consultas administrativas NÃO comprovam autorização end-to-end.

Pendente obrigatório: com duas sessões de cliente reais, admin adicionar etapas no Projeto B, salvar uma conclusão e verificar somente B atualizando após revalidação; confirmar que C não acessa B, e vice-versa. Projeto B: b32285da-de36-4cef-9b8b-8ec8d5eff3f8. Projeto C: c35aab0e-8f06-42a3-a6d7-4665706fd94e. Administrador precisa usar a UI; não tratar atualização SQL como prova desse fluxo.

Pendente: upload e download real autenticado, substituição/remoção, IDOR de documentos/conversas, respostas do proprietário, entrega de OTP/reset e persistência de cookies. GEMINI_API_KEY e GEMINI_MODEL ausentes: geração real não testada. Não ativar Gemini com credencial enviada no chat. Usar variável privada de Preview e não modificar Production.

Pagamentos automáticos continuam desativados. Pix manual preservado. Estado: Preview de homologação, não pronto para produção. Nenhum teste real é declarado concluído com base apenas no build ou nos testes de componente.
