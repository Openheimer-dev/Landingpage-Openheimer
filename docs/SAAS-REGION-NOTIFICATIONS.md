# Região, identidade e notificações do SaaS

## Fonte dos dados

`clients.country_code` sugere os valores iniciais na criação do SaaS. O servidor grava `saas_tenants.country_code`, `locale`, `currency` e `timezone` separadamente. O administrador pode ajustar país, idioma e fuso no SaaS existente. A moeda de um SaaS existente permanece fixa, pois trocar o código ISO sem converter e revisar lançamentos e preços históricos mudaria o significado financeiro dos valores. A edição do perfil do cliente não troca silenciosamente o idioma nem a moeda do SaaS já criado. O perfil regional público do site usa os valores do tenant vinculado. Sua paleta é `saas_tenants.brand_theme`, isolada por tenant; não há uma segunda paleta independente no perfil público atual.

| País | Idioma inicial | Moeda | Fuso inicial (editável) |
| --- | --- | --- | --- |
| BR | pt-BR | BRL | America/Sao_Paulo |
| US | en-US | USD | America/New_York |
| CA | en-CA, ou fr-CA por preferência | CAD | America/Toronto |
| MX | es-MX | MXN | America/Mexico_City |
| AR | es-AR | ARS | America/Argentina/Buenos_Aires |
| ES | es-ES | EUR | Europe/Madrid |
| GB | en-GB | GBP | Europe/London |
| PT | pt-PT | EUR | Europe/Lisbon |
| AU | en-AU | AUD | Australia/Sydney |
| FR | fr-FR | EUR | Europe/Paris |
| DE | en-DE | EUR | Europe/Berlin |

Para países ainda não cadastrados, o assistente exige revisão explícita do administrador. O catálogo de interface é pt-BR, en, es ou fr-CA; a formatação de datas e valores utiliza a localidade regional completa. A implementação aceita apenas moedas com duas casas decimais, porque preços e registros atuais usam centavos. Moedas com escala diferente requerem mudança no modelo financeiro antes de serem habilitadas.

## Central de notificações

| Origem real | Categoria | Destino | Acesso |
| --- | --- | --- | --- |
| Pedido gravado nos últimos 30 dias | Operações | Operações | Membro do tenant |
| Agendamento gravado nos últimos 30 dias | Operações | Operações | Membro do tenant |
| Relatório operacional gravado nos últimos 30 dias | Relatórios | Análises | Dono/gestor |
| Taxa de cancelamento crescente em coortes consecutivas de 14 dias | Raio-X | Diagnóstico | Dono/gestor |

O alerta de cancelamentos exige ao menos dez agendamentos em cada coorte, três cancelamentos recentes, taxa recente de 20% e aumento de dez pontos percentuais. A chave do alerta é semanal, evitando repetição diária. Nada é enviado por push a partir da central. O Web Push existente continua opt-in para resumos programados. Títulos não incluem clientes, pacientes ou dados clínicos. Leituras e preferências são por tenant e usuário; leituras antigas são removidas após 90 dias pelo scheduler existente. A central consulta eventos apenas com sessão válida e atualiza a página em 30 ou 60 segundos enquanto a aba estiver visível.

## Validação antes da publicação

As migrações `0011` e `0012` foram aplicadas apenas à branch Neon de teste `br-quiet-sun-b6nximsd`. O acesso direto PostgreSQL no ambiente Codex falhou em DNS, então a aplicação das instruções SQL foi feita pelo conector Neon e conferida com consulta somente leitura. O `drizzle-kit check`, os testes puros e a matriz Playwright local validam o código, mas não provam login, gravação, isolamento nem atualização entre sessões reais no Preview. Antes de promover para produção, verificar no Preview protegido duas contas comuns e uma administrativa: login/logout, dados entre tenants, preferências e leitura em dispositivos distintos, país/moeda, edição da paleta e bloqueio de `/admin` para contas comuns. Registrar os resultados e aplicar as migrações em produção somente após essas verificações.
