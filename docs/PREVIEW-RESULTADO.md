# Preview privado — resultado

Atualização final: segundo deployment READY. GET /api/auth/get-session retornou HTTP 200, corpo null e x-neon-ret-request-id também no segundo Preview. O primeiro Preview redirecionou /admin sem sessão para a página de entrada. Nenhum login autenticado foi testado.

Projeto Vercel openpage, equipe openn. Deployment inicial dpl_9vt1RVcBZcxmXY3RBrDtJpkzpsKV, https://openpage-3a5ak7jcq-openn.vercel.app, READY. Segundo deployment com UI de confirmação OTP: dpl_4bsi532eZqYtsi6cQSZf6HbEGo2y, https://openpage-3zb9vurrf-openn.vercel.app. O estado final deve ser conferido na Vercel.

Ambos são staging (destino Preview da API), nunca production. Upload direto da revisão local, sem push no GitHub. A proteção Vercel Authentication foi preservada (all_except_custom_domains). Não houve criação de domínio público novo. O alias público openpage-blush.vercel.app foi consultado e continuava no deployment anterior dpl_8MY6j9tXcGxYbV9BpvMisJxceHnk.

As três variáveis DATABASE_URL, NEON_AUTH_BASE_URL e NEON_AUTH_COOKIE_SECRET foram criadas como sensitive somente para Preview. As variáveis de Production e Development foram preservadas. O escopo é todo o ambiente Preview deste projeto, não uma branch Git: a API rejeitou vincular variáveis a uma branch que não existe no GitHub. Os previews usarão a branch Neon de teste dev-openpage-portal (br-quiet-sun-b6nximsd).

As duas origens exatas acima foram autorizadas no Auth somente nessa branch. Não foi usada origem curinga nem alterada a branch production.

## Conectividade comprovada

No primeiro deployment READY, GET /api/auth/get-session retornou 200, corpo null, application/json e x-neon-ret-request-id. Isso comprova que o handler na Vercel alcança Neon Auth. Não comprova login. A primeira tentativa, antes de READY, foi bloqueada pela proteção; o conector conseguiu acesso temporário na tentativa posterior sem desligar a proteção global.

## Contas e projetos exclusivamente de teste

Foram criadas as duas contas de e-mail fornecidas pelo titular, sem senhas publicadas e sem papel admin. Não foram criados clientes comerciais reais. Registros estão identificados como TESTE na branch isolada.

- Conta A: projeto a5f671ee-0068-4647-93f5-4569df3a373b.
- Conta B: projeto b32285da-de36-4cef-9b8b-8ec8d5eff3f8.

As identidades criadas têm emailVerified=false. Nenhuma marcação de verificado foi forjada no banco. O novo formulário permite solicitar código e confirmar o e-mail com métodos oficiais. Esse fluxo ainda precisa ser exercitado com as caixas reais de teste.

## Etapas manuais necessárias

1. Abrir o segundo Preview e autenticar-se na Vercel com a conta que possui acesso à equipe openn. Essa é uma proteção adicional, separada do login do portal. Não compartilhar o cookie ou links temporários de acesso.
2. Em /cliente/entrar, informar o primeiro e-mail de teste e usar Receber código de verificação. Confirmar o código somente na própria página. Repetir com a outra conta. Não enviar códigos ao chat. Registrar eventual erro de envio, sem divulgar código.
3. Usar Esqueci minha senha para definir uma senha privada para cada identidade de teste. Abrir o link recebido no mesmo navegador já autenticado na Vercel; voltar ao Preview após passar a proteção, mantendo o caminho e o token. Não desabilitar a proteção para acomodar o callback. Se não houver mensagem, registrar o problema de entrega; a aceitação da API não comprova envio.
4. Entrar na conta A, recarregar /cliente e confirmar que a sessão persiste. Abrir seu projeto; tentar /cliente/projetos/b32285da-de36-4cef-9b8b-8ec8d5eff3f8 e exigir 404. Tentar /admin e exigir redirecionamento para /cliente. Sair e confirmar que /cliente exige login novamente.
5. Em outra sessão de navegador, repetir com B: próprio projeto acessível, /cliente/projetos/a5f671ee-0068-4647-93f5-4569df3a373b negado e /admin negado. A proteção da Vercel deve ser satisfeita separadamente em cada navegador.
6. Repetir recuperação: confirmar chegada, redefinir a senha, testar a nova senha e rejeição da anterior. Não compartilhar senhas. Testar também persistência após fechar/reabrir navegador.

Scripts automatizados preparados: scripts/check_neon_auth.mjs e scripts/test_auth_preview.mjs. O segundo suporta o token temporário VERCEL_OIDC_TOKEN limitado à origem do Preview. Este executor não dispõe de credencial CLI/OIDC Vercel para testes de navegador autenticados; o conector de fetch suporta GET, sem sessão de aplicação ou POST de login. Por isso os testes de login/logout, entrega, recuperação, persistência e isolamento com duas identidades NÃO foram executados nesta etapa.

TypeScript e lint passaram após adicionar a UI OTP. A autenticação não está declarada validada. Convites, Pix manual, documentos privados e suporte aguardam os testes de identidade e autorização. Cobranças automáticas seguem desativadas.
