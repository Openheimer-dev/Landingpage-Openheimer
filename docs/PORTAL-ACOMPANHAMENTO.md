# Portal de Acompanhamento de Projetos

O portal é separado da landing page e não contém checkout, Pix, pagamentos, assinaturas, cobranças ou automação comercial. Os botões comerciais continuam no WhatsApp. Nenhum projeto Supabase remoto foi criado ou acessado nesta entrega; o projeto da barbearia não foi utilizado.

## 1. Criar o Supabase exclusivo

Crie um projeto **novo** com nome `portal-clientes` (ou outro nome exclusivo), na sua organização e região escolhidas. Não vincule este repositório ao projeto da barbearia. Guarde a senha do banco em local seguro; ela não é necessária para a aplicação nem deve ser enviada no chat.

No SQL Editor do **projeto novo**, execute o conteúdo completo de:

`supabase/migrations/202610300002_project_portal.sql`

Essa é uma migração inicial para banco vazio. Não execute a migração do antigo portal financeiro, recuperável apenas no histórico Git. Este portal não precisa de Storage. A migração atual cria clientes, projetos, etapas, atualizações, papéis administrativos e funções protegidas. Não insere clientes, projetos ou administradores fictícios.

## 2. Configurar variáveis

Em `.env.local` para desenvolvimento e nas variáveis da hospedagem para produção, configure:

| Variável | Origem / finalidade |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL do projeto novo, em Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública anon/publishable do projeto novo |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave privilegiada do projeto novo; somente servidor, usada exclusivamente para enviar convites após autorização administrativa |
| `PORTAL_SITE_URL` | Origem absoluta publicada, por exemplo `https://SEU-DOMINIO`, sem caminhos nem barra final; desenvolvimento: a origem local utilizada |

As variáveis estão declaradas sem valores em `.env.example`. Não coloque a chave privada em uma variável `NEXT_PUBLIC_*`, no Git, no navegador ou em mensagens. O acesso comum aos dados usa a sessão do usuário e RLS, nunca a chave privilegiada. Sem a chave privada, login e projetos podem funcionar para usuários já provisionados, mas o botão de convite não envia e-mail. Sem URL/chave pública, as telas mostram indisponibilidade.

Se testar no ambiente em nuvem com rede restrita, autorize também o hostname exato do projeto novo (`SEU-PROJECT-REF.supabase.co`) nas configurações de rede. Não amplie a permissão para o projeto da barbearia.

Depois de configurar as variáveis, reinicie o servidor ou faça um novo build/deploy. Não basta fazer push para confirmar a implantação na Vercel.

## 3. Configurar Auth e e-mails

Em Authentication:

1. Habilite o provedor **Email** com confirmação de e-mail. Desabilite cadastros públicos (Allow new users to sign up). O cliente só entra após ser convidado. O código também usa `shouldCreateUser: false` no login.
2. Em URL Configuration, defina Site URL como o valor de `PORTAL_SITE_URL` e autorize exatamente `<origem>/cliente/confirmar` em Redirect URLs. Adicione a URL local equivalente somente se for desenvolver localmente. Evite curingas amplos.
3. Configure um SMTP de produção, remetente autorizado e limites contra abuso. O serviço de e-mail de teste do Supabase tem restrições e não deve ser considerado pronto para todos os clientes. Evite rastreamento de links no provedor SMTP, que pode quebrar links de autenticação.
4. Em Email Templates, configure **Invite user** com link:

```html
<a href="{{ .SiteURL }}/cliente/confirmar?token_hash={{ .TokenHash }}&amp;type=invite">Aceitar convite</a>
```

5. Em **Magic Link**, mantenha o link padrão `{{ .ConfirmationURL }}` para o fluxo PKCE iniciado pelo login, ou use o formato de token compatível com a rota:

```html
<a href="{{ .SiteURL }}/cliente/confirmar?token_hash={{ .TokenHash }}&amp;type=magiclink">Acessar meus projetos</a>
```

A rota valida o código PKCE ou o token com o Supabase antes de criar a sessão. Não aceita redirecionamentos fornecidos pelo visitante. Um token de convite não é uma permissão administrativa.

## 4. Autorizar seu usuário administrador

Primeiro provisione **sua conta real** em Authentication > Users, por convite administrativo ou criação manual pelo dashboard. Copie o UUID dessa conta. Antes do primeiro acesso administrativo, execute no SQL Editor do projeto novo:

```sql
insert into public.project_admins(user_id)
values ('COLE_O_UUID_DO_SEU_USUARIO_REAL');
```

Entre em `/cliente/entrar` com esse mesmo e-mail e abra `/admin`. Ser administrador depende exclusivamente dessa tabela provisionada pelo proprietário do banco. Não há formulário público que promova usuários. Para remover a autorização:

```sql
delete from public.project_admins
where user_id = 'UUID_DO_ADMINISTRADOR';
```

Não retire sua única conta administrativa sem planejar a recuperação pelo dashboard.

## 5. Operação diária

1. Em `/admin/clientes`, cadastre nome e e-mail combinados no WhatsApp. Clique separadamente em **Enviar convite por e-mail**; esse botão realiza um envio real pelo Supabase Auth quando configurado. Não cadastre pessoas sem autorização.
2. O cliente aceita o convite, confirma sua identidade e acessa `/cliente`. O vínculo usa o e-mail verificado pelo Supabase, não dados enviados pelo navegador. Se a conta já existir, oriente a pessoa a entrar por `/cliente/entrar`; tentar reenviar um convite para uma conta existente pode ser recusado pelo Supabase.
3. Em `/admin/projetos`, crie um projeto vinculado ao cliente. As seis etapas são criadas juntas: Briefing, Planejamento, Design, Desenvolvimento, Testes e Publicação e entrega.
4. Salve etapas como pendentes, em andamento ou concluídas. O percentual exibido é `etapas concluídas / total de etapas`, arredondado: 0, 17, 33, 50, 67, 83 e 100%. Não há campo para inventar porcentagens.
5. Edite descrição, status, previsão opcional e link HTTPS de pré-visualização. Publique atualizações no formulário do projeto. O cliente vê os dados após salvar/atualizar a página; não há necessidade de editar código nem recarregamento automático prometido.
6. Conclua o projeto após concluir as seis etapas. Reabrir uma etapa de um projeto entregue faz o status voltar a Em andamento. A previsão de entrega não é uma garantia automática.
7. Para suspender acesso, desmarque **Acesso habilitado** no cliente e salve. A RLS passa a ocultar seus projetos, etapas e atualizações mesmo se a sessão Auth continuar aberta. Reative pelo mesmo campo. O e-mail não é editável após o cadastro para evitar transferências acidentais de acesso; correções exigem revisão administrativa no banco e no Auth.

Não há link novo inserido na landing page: use diretamente `/cliente/entrar` nos convites e `/admin` para sua gestão. Isso preserva integralmente Hero, copy, navegação pública, páginas comerciais e animações existentes.

## 6. Segurança e verificação

RLS isola clientes/projetos/etapas/atualizações; o acesso anônimo é negado. Escritas diretas são revogadas inclusive para o papel autenticado: as funções validam o administrador no banco, e todas as Server Actions também validam a identidade via `getUser()` e a autorização antes de operar. A chave privilegiada só é instanciada na ação de convite, depois da verificação de administrador. Sessões são atualizadas pelo middleware restrito às rotas `/cliente` e `/admin`. Essas páginas são dinâmicas, privadas e não indexáveis.

Verificações locais:

```sh
npm ci
npm run lint
npm run build
npm run typecheck
npm run test:portal
```

`test:portal` executa a migração real em PostgreSQL embarcado PGlite, com Auth mínimo e dados descartáveis **apenas em memória**. Exercita dois clientes, negação de leitura cruzada, criação/edição por administrador, seis etapas, atualizações, cálculo do progresso, restrição de entrega, suspensão/reativação e proibição de edição/autopromoção pelo cliente. Não substitui testes de Supabase Auth/SMTP remotos.

Antes de disponibilizar a clientes, no projeto exclusivo:

- Teste seu login administrativo e um convite real autorizado; confira expiração de links e saída da conta.
- Com duas contas controladas, crie um projeto para cada uma e confira que trocar o ID da URL não permite acesso ao projeto alheio.
- Salve etapas e uma atualização pelo painel; confira a mudança ao atualizar a página do cliente.
- Suspenda um cliente e confirme a negação de leitura com a sessão já aberta.
- Teste telas autenticadas em telefone real e desktop, inclusive Safari se necessário.

Nesta entrega não houve conexão com Supabase remoto, teste de entrega de e-mails, validação da Vercel ou criação de dados em produção. Essas verificações continuam pendentes da configuração acima.

## Resultados desta entrega

Lint, build, TypeScript e testes SQL passaram. A regressão da landing passou nas seis rotas e seis larguras, incluindo navegação interna, menu móvel e FAQ; o teste das animações também passou. Sem Supabase configurado, as seis rotas novas foram testadas em Chromium a 390, 768 e 1440 px: mensagem de indisponibilidade, nenhum formulário administrativo exposto e nenhum overflow horizontal. As telas autenticadas e o login/convite remoto continuam pendentes de configuração do projeto exclusivo, conforme a lista acima.
