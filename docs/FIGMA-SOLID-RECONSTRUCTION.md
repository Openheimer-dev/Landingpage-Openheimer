# Reconstrução visual do SaaS — validação

Referência solicitada: [Free Dark Admin Dashboards, nó 5401:1157](https://www.figma.com/design/gkSxUyWWDe8WQx5TLCPCJ2/Free-Dark-Admin-Dashboards--Community-?node-id=5401-1157). O usuário também enviou uma captura manual da seção [Dashboards 1–3, nó 4928:53271](https://www.figma.com/design/6dx9ey4jOM2gXuCQWR53Xz/Free-Dark-Admin-Dashboards--Community-?node-id=4928-53271). O conector oficial continua limitado pelo plano Starter, e a captura reúne os três dashboards em baixa resolução. Ela permite conferir a hierarquia geral, mas não dimensões e estados detalhados. Esta mudança **não alega paridade visual exata**.

| Área | Antes (screenshot do checkout) | Estado implementado | Figma |
| --- | --- | --- | --- |
| Canvas e superfícies | Fundo azul luminoso e camadas translúcidas | Canvas azul-marinho, sidebar, cartões, tabelas e controles sólidos; sem gradiente calculado no SaaS | Direção geral conferida na captura manual |
| Navegação | CSS duplicado, scroll da sidebar exposto | Sidebar encostada em x=0, altura da viewport, scroll interno discreto e drawer com Escape | Não conferido |
| Dashboard | Card de boas-vindas alto e gráficos sem estrutura consistente | Quatro KPIs compactos, gráfico principal e de operações lado a lado, cartões de conclusão, tabela e atividade com malha de 8 px | Hierarquia geral conferida na captura manual |
| Análises | Curva podia sugerir valores negativos entre pontos não negativos | Segmentos respeitam os valores reais; filtros e exportação mantidos | Não conferido |
| Outras abas | Classes CSS referenciadas sem definição | Formulários, tabelas, cartões e botões compartilham tokens e estados | Não conferido |

Capturas de componentes com dados fictícios:

- [Antes — cafeteria, 1440 px](screenshots/solid-reconstruction/before-cafeteria-dashboard-1440.png)
- [Depois — cafeteria, 1440 px](screenshots/solid-reconstruction/after-cafeteria-dashboard-1440.png)
- [Depois — Análises, 1440 px](screenshots/solid-reconstruction/after-cafeteria-analytics-1440.png)
- [Depois — barbearia, 390 px](screenshots/solid-reconstruction/after-barbearia-dashboard-390.png)
- [Depois — formulário de equipe, 1440 px](screenshots/solid-reconstruction/after-equipe-adicionar-1440.png)
- [Depois — formulário de clientes, 390 px](screenshots/solid-reconstruction/after-clientes-adicionar-390.png)

Os testes de componentes em Playwright cobrem os seis nichos em 360, 390, 768, 1024, 1440 e 1920 px, as abas operacionais e formulários simulados, quatro idiomas, ausência de gradientes calculados, sidebar x=0 no desktop e overflow horizontal. Eles não validam login nem persistência real. A confirmação de isolamento entre duas contas no preview protegido permanece obrigatória antes do merge ou publicação.

Os editores de clientes, equipe e operações agora usam barras de ação e formulários compactos, com entrada animada e foco visível. A navegação ativa usa uma marca lateral discreta. O teste `scripts/test_vision_editing.cjs` verifica os formulários no desktop e no celular. A integração futura de agendamentos e fila está registrada em [SAAS-SITE-BOOKINGS.md](SAAS-SITE-BOOKINGS.md); o endpoint permanece desligado por padrão até um site externo ser validado.

A mudança de idioma em URL explícita grava `NEXT_LOCALE` somente numa navegação efetiva. O login, a recuperação e a redefinição recebem esse idioma, e o SaaS o usa apenas como preferência da sessão, preservando a configuração do tenant quando não há cookie. A página 404 devolve status 404 e tem quatro traduções, layout responsivo e movimento reduzido.

Pendências de aprovação visual: obter uma captura de um dashboard individual em resolução suficiente para conferir tipografia, espaçamento e detalhes dos componentes. O gráfico do SaaS usa receita e volume de pedidos/agendamentos, com escalas independentes; não mostra séries financeiras ou mapa regional sem dados reais. Pendências de release: login, logout, recuperação, persistência de sessão, isolamento entre duas contas e bloqueio de `/admin` no Preview com dados de teste. Só depois disso avaliar merge e deploy oficial.
