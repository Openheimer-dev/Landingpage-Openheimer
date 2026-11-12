# Reconstrução visual do SaaS — validação

Referência solicitada: [Free Dark Admin Dashboards, nó 5401:1157](https://www.figma.com/design/gkSxUyWWDe8WQx5TLCPCJ2/Free-Dark-Admin-Dashboards--Community-?node-id=5401-1157). O conector oficial retornou limite de chamadas do plano Starter antes de entregar o screenshot ou a hierarquia desse nó. A exportação da tela real ainda é necessária para comparar proporções, tokens e componentes com o Figma. Esta mudança **não alega paridade visual**.

| Área | Antes (screenshot do checkout) | Estado implementado | Figma |
| --- | --- | --- | --- |
| Canvas e superfícies | Fundo azul luminoso e camadas translúcidas | Canvas, sidebar, cartões, tabelas e controles sólidos; sem gradiente calculado no SaaS | Não conferido |
| Navegação | CSS duplicado, scroll da sidebar exposto | Sidebar encostada em x=0, altura da viewport, scroll interno discreto e drawer com Escape | Não conferido |
| Dashboard | Card de boas-vindas alto e gráficos sem estrutura consistente | KPIs, três cards informativos, gráficos em cartões e tabela com malha de 8 px | Não conferido |
| Análises | Curva podia sugerir valores negativos entre pontos não negativos | Segmentos respeitam os valores reais; filtros e exportação mantidos | Não conferido |
| Outras abas | Classes CSS referenciadas sem definição | Formulários, tabelas, cartões e botões compartilham tokens e estados | Não conferido |

Capturas de componentes com dados fictícios:

- [Antes — cafeteria, 1440 px](screenshots/solid-reconstruction/before-cafeteria-dashboard-1440.png)
- [Depois — cafeteria, 1440 px](screenshots/solid-reconstruction/after-cafeteria-dashboard-1440.png)
- [Depois — Análises, 1440 px](screenshots/solid-reconstruction/after-cafeteria-analytics-1440.png)
- [Depois — barbearia, 390 px](screenshots/solid-reconstruction/after-barbearia-dashboard-390.png)

Os testes de componentes em Playwright cobrem os seis nichos em 360, 390, 768, 1024, 1440 e 1920 px, as abas operacionais e formulários simulados, quatro idiomas, ausência de gradientes calculados, sidebar x=0 no desktop e overflow horizontal. Eles não validam login nem persistência real. A confirmação de isolamento entre duas contas no preview protegido permanece obrigatória antes do merge ou publicação.

A mudança de idioma em URL explícita grava `NEXT_LOCALE` somente numa navegação efetiva. O login, a recuperação e a redefinição recebem esse idioma, e o SaaS o usa apenas como preferência da sessão, preservando a configuração do tenant quando não há cookie. A página 404 devolve status 404 e tem quatro traduções, layout responsivo e movimento reduzido.

Pendências de aprovação visual: obter uma captura/exportação dos frames reais do Figma, comparar com as capturas acima e corrigir as diferenças observadas. Pendências de release: login, logout, recuperação, persistência de sessão, isolamento entre duas contas e bloqueio de `/admin` no Preview com dados de teste. Só depois disso avaliar merge e deploy oficial.
