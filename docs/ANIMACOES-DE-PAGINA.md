# Animações pontuais — 29/10/2026

Aplicação da skill local `animate` (delphi-ai/animate-skill), com os recursos já presentes no projeto:

- Títulos das rotas: entrada da identificação e do H1 em sequência, 300 ms por elemento e intervalo de 60 ms.
- Cartões de navegação da home: revelação única ao entrar na tela, com deslocamento de 12 px e opacidade, 300 ms e intervalo de 60 ms.
- Chamada final de contato: título e botão entram em sequência ao aparecer na tela.
- Menu móvel: entrada de 240 ms e sequência curta nos links. Links podem ser acionados imediatamente; fechar remove o menu sem aguardar animação.

As novas animações usam opacidade e transformações, sem dependências adicionais. CSS só as habilita com `prefers-reduced-motion: no-preference`; os efeitos GSAP usam o matchMedia existente, com reversão ao trocar de rota ou preferência. Conteúdo continua visível sem JavaScript. Identidade, preços e animações dos certificados, SaaS e GStudy foram preservados.

Validação: lint, TypeScript e build passaram. `scripts/validate_page_motion.py` confirmou entradas reais, estados intermediários e finais das revelações, foco do menu, fechamento rápido repetido e movimento reduzido. `scripts/validate.py` passou nas seis rotas e seis larguras, com menu móvel, navegação interna e FAQ. Sem exceções JavaScript nesses testes em Chromium. Safari real e implantação na Vercel não foram verificados.
