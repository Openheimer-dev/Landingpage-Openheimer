# Refinamento visual do SaaS em carvão

Implementado sobre `main` no commit inicial `7de21fabf0deec9d6443805bf3d056104f41e4c1`, na branch `feat/saas-charcoal-refinement`.

## Resultado

Superfícies sólidas em carvão (`#141414`), grafite (`#1C1C1C`) e cinza (`#262626`), com a marca do cliente reservada aos acentos. Botões usam raio de 12 px; cards, 16 px. Campos e ações principais têm altura mínima de 44 px. A sidebar tem navegação alinhada à esquerda, seleção discreta, ícones sem blocos coloridos em todas as linhas e nomes acessíveis.

Foram padronizados filtros, controles de Análises, exportação, edição de registros, variantes, ações destrutivas e notificações. A abertura dos formulários, a entrada dos indicadores, os gráficos e a troca de abas usam transições curtas; `prefers-reduced-motion` é respeitado. Há skeleton específico para o carregamento real de `/cliente/saas`. A central de notificações move o foco ao abrir e o devolve ao fechar por Escape ou pelo botão.

Análises mede a largura do card com `ResizeObserver`, conservando rótulos legíveis e tooltips dentro do gráfico no celular. A interpolação, os dados, os filtros e os cálculos financeiros continuam os mesmos. Nenhuma dependência foi adicionada.

## Arquivos alterados

- `app/cliente/saas/loading.tsx`: skeleton específico da rota.
- `components/saas/vision-theme.ts`: superfícies neutras e contraste do acento.
- `components/saas/vision-saas.module.css`: componentes, espaçamentos, responsividade e estados interativos.
- `components/saas/saas-shell.tsx`: tokens e transição entre abas.
- `components/saas/vision-sidebar.tsx`: botão de fechar do drawer.
- `components/saas/vision-analytics-view.tsx`: controles compartilhados e gráfico responsivo.
- `lib/saas/vision-copy.ts`: nota curta sobre receita em quatro idiomas.
- `components/saas/vision-records-view.tsx`: botões de edição e seleção de status.
- `components/saas/vision-people-editor.tsx`: seletor de edição sem borda duplicada.
- `components/saas/vision-variants.tsx`: ações principais e secundárias.
- `components/saas/vision-push-controls.tsx`: ação secundária.
- `components/saas/vision-automation-view.tsx`: distinção visual de ações destrutivas.
- `components/saas/vision-notifications.tsx`: identificação e controle do foco.
- `scripts/test_vision_charcoal.cjs`: cenários visuais e de teclado.
- `docs/SAAS-CHARCOAL-REVIEW.md`: esta entrega.

## Verificação

- Lint, TypeScript e build de Next.js.
- Playwright existente: 36 cenários responsivos, seis nichos, larguras de 360 a 1920 px, abas, formulários, filtros e moedas.
- Playwright de automações: 12 cenários responsivos, três idiomas adicionais e payloads por tenant.
- Playwright de edição e notificações: formulários, navegação, preferências, duas larguras, quatro idiomas e movimento reduzido.
- Playwright visual novo: fonte Manrope real, estados preenchidos/vazios, desktop/tablet/celular, foco por teclado, contraste de “Adicionar” aberto e gráfico redimensionado.

Os testes de navegador usam o transporte de fixtures existente, sem gravações em dados de clientes. Eles não constituem uma nova validação de login ou persistência autenticada. O Preview usa exclusivamente a branch Neon de teste e continua protegido pela Vercel. A entrega é para revisão visual.

Capturas: `work/vision/charcoal/` contém o Dashboard anterior e posterior, Equipe e Análises em 390, 768 e 1440 px. O script só precisa de `/tmp/openpage-before.*` para recriar a captura anterior; as verificações atuais também podem ser executadas sem esses arquivos.
