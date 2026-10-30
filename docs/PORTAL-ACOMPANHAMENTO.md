# Portal de acompanhamento — transição para Firebase

O SDK Firebase está instalado e a configuração Web aponta para o projeto `openpage-49620`. A inicialização do app e do Analytics está em `lib/firebase/client.ts`; o Analytics é iniciado somente em navegadores compatíveis.

A integração Supabase foi removida: SDKs, middleware de sessão, operações de banco, variáveis de ambiente e migração SQL. Nenhum projeto ou banco remoto foi excluído ou alterado. O código anterior permanece recuperável no histórico Git.

As rotas `/cliente/entrar`, `/cliente`, `/cliente/projetos/[id]`, `/admin`, `/admin/clientes` e `/admin/projetos` permanecem existentes, mas mostram indisponibilidade temporária. Os componentes de apresentação, formulários, identidade e cálculo de progresso foram preservados para a próxima etapa. Todas as ações antigas estão bloqueadas, e callbacks antigos não criam sessões. Nenhum acesso é concedido sem a futura implementação de autorização Firebase.

## Próxima etapa

Ainda será necessário implementar Firebase Authentication, persistência dos projetos (por exemplo, Cloud Firestore), gestão administrativa e regras de acesso com isolamento entre clientes. A configuração Web não substitui essas funções. Não habilite regras públicas de leitura/escrita para fazer o portal funcionar.

O `npm run test:portal` verifica apenas o cálculo local do progresso nesta etapa. Os testes de login, persistência e permissões Firebase ainda não existem; os testes SQL antigos foram removidos com o provedor anterior.

A landing page, o WhatsApp, os preços e as animações permanecem preservados. Sem checkout ou funções financeiras.

## Compatibilidade

Firebase 13.1.0 declara Node.js >=24.12 em algumas dependências; o repositório ainda utiliza Node.js 22. A instalação avisa sobre essa diferença. O requisito de runtime ainda precisa ser alinhado antes da migração completa.
