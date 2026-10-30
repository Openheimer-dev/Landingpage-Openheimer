# Autenticação — design e acesso por convite

## Arquivos e fluxo

components/project-portal/auth-experience.tsx e auth.module.css definem o layout compartilhado e os quatro formulários. /cliente/entrar contém só login; /cliente/recuperar solicita recuperação; /cliente/confirmar envia e confirma OTP; /cliente/redefinir recebe o token e exige repetição da senha. A rota de confirmação antiga, que só redirecionava para login, foi substituída por uma página.

O visual usa Manrope, marinho e areia, cartão de vidro moderado e uma composição abstrata feita em CSS: páginas sobrepostas, arco, órbita e esfera. O logotipo oficial é reutilizado. No mobile a ilustração é recolhida em favor do formulário; reduced-motion desativa as animações. Os links entre páginas dão URLs navegáveis e conteúdo com entrada suave.

O SDK pode lançar exceções além de retornar error. Os formulários tratam ambos e exibem mensagens em português. Recuperação não revela se o e-mail existe. OTP expirado, link sem token, senha divergente, loading e sucesso têm estados explícitos. Após redefinição bem-sucedida o token é removido da barra de endereço. A versão antiga não utilizada de LoginForm permanece no histórico de implementação; a página de entrada agora usa exclusivamente AuthExperience.

## Acesso controlado

currentUser exige sessão validada, e-mail verificado e, para quem não é admin no Neon Auth, registro openpage_clients habilitado com e-mail correspondente. Se user_id estiver preenchido, também deve corresponder ao usuário autenticado. /api/portal/access aplica essa verificação depois do login; falha encerra a sessão no cliente. Server Actions continuam exigindo admin no servidor e queries de projetos mantêm verificação do proprietário.

O proxy da aplicação recusa /api/auth/sign-up. Isso não desliga APIs diretas do provedor. Uma identidade criada fora da aplicação continua sem acesso ao portal se não houver cadastro habilitado. Não há escolha de role no formulário nem concessão de admin pela UI. A ação de envio de convites administrativos ainda não está implementada; a ativação atual exige identidade provisionada pelo administrador e cadastro habilitado. Não declarar envio de convites concluído.

## Vercel e ambiente final

A tela de autenticação Vercel vem de Deployment Protection (Vercel Authentication), antes do Next.js, e não do Neon ou do token de redefinição. Logo uma rota pública na aplicação não contorna a proteção do Preview. Ela permanece ativa. Nenhum token de bypass é embutido no e-mail, bundle ou URL de callback; nenhum domínio curinga é liberado.

Preview: a URL de redefinição é a origem do próprio Preview + /cliente/redefinir. A origem exata precisa estar autorizada no Neon Auth da branch de teste. O destinatário precisa passar a proteção Vercel nesse navegador antes de consumir o link de recuperação; isso é uma restrição do ambiente de teste, não o comportamento a entregar a clientes.

Final: servir a autenticação no domínio público final, com HTTPS, sem Vercel Authentication à frente das rotas de auth. Preservar a proteção de previews. A configuração atual all_except_custom_domains não prova que um subdomínio vercel.app atribuído ao projeto é isento; conferir a classificação do domínio e a configuração de Production na Vercel antes da publicação autorizada. Não desligar indiscriminadamente a proteção do projeto. Registrar no Neon Auth final apenas a origem pública real e usar a URL Auth e DATABASE_URL da mesma branch final, com segredo de cookie próprio. O redirect de recuperação usa a origem pública atual, portanto não aponta para Preview quando servido no domínio final.

Mesmo publicamente acessíveis, /cliente/entrar, /cliente/confirmar, /cliente/recuperar, /cliente/redefinir e /api/auth/* não concedem acesso a projetos sem a autorização no servidor. Não proteger essas rotas pelo requireUser: o usuário precisa delas antes de possuir sessão.

Não foram alteradas variáveis de Production, proteção do projeto, banco de produção nem a landing page. Nenhum deploy Production foi feito. A configuração do ambiente final é documentada, sem publicação de código com segurança ainda não verificada.

## Verificação

Lint, TypeScript e build executados. scripts/validate_auth_design.mjs verifica os quatro layouts em 375, 430, 768, 1024 e 1440 px, overflow, navegação, mostrar senha, recuperação com resposta simulada, OTP inválido simulado e reset sem token. Capturas são salvas em work/auth-captures. Simulações não comprovam entrega de e-mail, login real, sessão persistente ou isolamento com duas contas. O último login real foi confirmado pelo titular antes desta revisão; não valida automaticamente as novas verificações de convite. Reexecutar scripts/test_auth_preview.mjs com contas de teste após habilitar acesso de automação protegido, ou usar a lista manual de docs/PREVIEW-RESULTADO.md.
