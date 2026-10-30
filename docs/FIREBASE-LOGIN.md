# Login Firebase — openpage-49620

A autenticação agora usa Firebase Authentication. A modalidade desta etapa é **e-mail e senha**, com contas provisionadas pelo administrador, sem formulário de cadastro. O banco e a gestão de projetos ainda não foram migrados.

## Ativar no Firebase

1. Abra o projeto **openpage-49620**, sem usar o projeto do SaaS de barbearia.
2. Em Authentication > Sign-in method, habilite **Email/Password** (e-mail/senha). O método de link por e-mail não é utilizado nesta implementação.
3. Em Authentication > Settings > Authorized domains, adicione o domínio de produção e os domínios de preview que você realmente utilizará. Para teste local, adicione `localhost` se necessário. Configure os modelos de verificação de e-mail e recuperação de senha, remetente e limites de envio. Habilite a proteção contra enumeração de e-mails quando disponível.
4. Cadastre as contas reais autorizadas em Authentication > Users. O cliente entra com o e-mail e senha da conta; pode usar **Esqueci minha senha** para definir uma senha própria usando a recuperação hospedada pelo Firebase. Não registre senhas no banco nem envie senhas pelo chat.
5. No primeiro login de uma conta sem e-mail verificado, a aplicação solicita o envio do e-mail de verificação e bloqueia a sessão. Após confirmar o link, o cliente entra novamente. O Firebase processa os links de verificação e recuperação em seu handler hospedado; a rota antiga `/cliente/confirmar` não cria sessões.

Não há tela de cadastro público nem `createUserWithEmailAndPassword` no site. As APIs de Firebase Auth podem permitir a criação externa de identidades conforme a configuração do projeto: isso nunca deve conceder permissão administrativa ou acesso automático a projetos. A futura camada de dados deverá exigir vínculo do cliente e Security Rules próprias; login sozinho não substitui autorização.

## Configurar o servidor

Em Project settings > Service accounts do **openpage**, gere ou use uma conta de serviço dedicada com as permissões necessárias ao Firebase Auth. Armazene os dados de forma segura; não commite o JSON e não envie a chave privada pelo chat.

Configure na hospedagem e em `.env.local`:

```
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
```

Use os campos `client_email` e `private_key` da conta de serviço. A chave PEM aceita quebras de linha reais ou `\n` literais. O projeto verificado pelo servidor está fixado em `openpage-49620`. Nunca use prefixo `NEXT_PUBLIC_` nessas variáveis. Reinicie o servidor/faça redeploy após configurar.

A configuração Web pública já está em `lib/firebase/client.ts`. Ela não contém uma credencial administrativa. Sem as duas variáveis privadas, o servidor nega criação de sessão; não há login fictício ou bypass.

## Administração e sessões

O servidor exige a custom claim **`admin: true`** no token para abrir `/admin` e subrotas. Atribua essa claim apenas à sua conta real usando Firebase Admin em um ambiente confiável. Exemplo conceitual, após inicializar Admin com as credenciais seguras:

```js
const user = await auth.getUser('UID_REAL_DO_ADMINISTRADOR');
await auth.setCustomUserClaims(user.uid, { ...user.customClaims, admin: true });
```

Não existe campo na interface para escolher ser administrador. Depois de alterar claims, saia e entre novamente para obter uma sessão atualizada. Para revogar imediatamente uma permissão, remova a claim e revogue os refresh tokens do usuário via Firebase Admin. As verificações de sessão consultam revogação e bloqueio da conta.

O login troca o ID token por cookie HttpOnly, SameSite Strict e Secure em produção, com validade de cinco dias. O servidor valida assinatura, projeto, revogação, verificação do e-mail e login recente (até cinco minutos). O token do navegador não fica em armazenamento persistente: a persistência é em memória e o SDK é desconectado após a troca. O endpoint exige mesma origem, e logout remove o cookie atual. Todas as páginas privadas validam a sessão no servidor.

A área autenticada informa que a migração dos projetos está pendente. Criar clientes, projetos, convites e atualizar etapas continua bloqueado nesta entrega. Não habilite Firestore público para contornar essa limitação.

## Validação

```
npm run lint
npm run typecheck
npm run build
SITE_URL=http://127.0.0.1:3000 python3 scripts/validate_firebase_login.py
```

O script de navegador testa erros e recuperação com respostas Firebase simuladas, sem criar usuários ou enviar e-mails, além de redirecionamentos privados, bloqueio por origem, recusa de token sem confiança e limpeza de cookie. Ele não prova entrega de e-mails ou login real. Após configurar, teste com uma conta real autorizada: verificação do e-mail, login, cookie HttpOnly, saída, acesso negado ao administrador comum, acesso com claim administrativa e conta desabilitada/revogada. Nenhuma credencial Admin estava disponível para executar esses testes remotos nesta etapa.

Firebase 13.1.0 ainda declara Node >=24.12 em algumas dependências; o runtime do repositório segue Node 22. O build local passa, mas esse requisito continua pendente de alinhamento para produção.

Resultado desta entrega: lint, TypeScript, build e `validate_firebase_login.py` passaram. A recuperação e as falhas de login foram testadas com respostas simuladas; não foram enviados e-mails nem criadas contas reais. A criação de sessão real, o login administrativo com claim e a entrega de e-mails continuam pendentes das configurações acima. A landing page não teve seus componentes visuais ou comerciais alterados.
