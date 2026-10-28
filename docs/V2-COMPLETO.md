> Registro da implementação anterior. A arquitetura e o Premium atuais estão em [CORRECAO-PESSOAL.md](CORRECAO-PESSOAL.md).

# Conferência do prompt V2 completo

| Requisito | Implementação |
| --- | --- |
| 1. Identidade | Paleta #14263D/#E8D8BE, Manrope local e SVGs oficiais preservados. |
| 2. Navegação | Vertical, #inicio/#sobre/#servicos/#portfolio/#planos/#contato; âncoras com offset; menu móvel e Escape. |
| 3. Hero | Entrada mascarada e ScrollTrigger com escala, profundidade e zoom suave, sem pinning; globo original e crossfade preservados. |
| 4. Lenis | Uma instância, ticker GSAP, ScrollTrigger sincronizado, cleanup, movimento reduzido e toque nativo. |
| 5. Motion | Títulos mascarados, parágrafos, stagger, máscara do projeto e progresso da timeline. |
| 6. Vidro | LiquidGlassCard/GlassButton/GlassPanel/GlassNavigation, reflexos, bordas, contraste e fallback opaco. |
| 7. Atmosfera | Fundos discretos em serviços/planos, pausados fora da tela e simplificados no mobile. |
| 8. Mouse | Reflexos, inclinação limitada e magnetismo; zoom leve na imagem; sem cursor substituto e sem efeitos de mouse no touch. |
| 9. GStudy | Único projeto; frame e gravação reais fornecidos pelo usuário, modal acessível e link oficial. Certificados preservados sem dados fictícios. |
| 10. Comercial | Essencial/Plus/Premium SaaS; nove preços oficiais, 1/2/3 anos, destaque Mais Popular, composição do Premium e sete condições. |
| 11. Skills | Skills locais existentes consultadas seletivamente, sem bibliotecas duplicadas ou ferramentas de extração/segurança/3D. |
| 12. Acessibilidade | Teclado, foco visível, movimento reduzido, leitura dos valores, vídeo do projeto montado apenas com modal aberto; mídia local. |
| 13. Testes | Build, lint, TypeScript, navegador, oito larguras gerais e sete larguras com os nove preços; vídeo e diálogo. |
| 14. Entrega | Implementação incremental, fontes tipadas e envio ao GitHub após validação. |

## Valores oficiais

| Prazo | Essencial | Plus | Premium SaaS |
| --- | --- | --- | --- |
| 1 ano | R$ 680 | R$ 850 | R$ 1.267 |
| 2 anos | R$ 990 | R$ 1.290 | R$ 1.735 |
| 3 anos | R$ 1.290 | R$ 1.690 | R$ 2.095 |

Premium: R$ 799 + 12 × R$ 39; R$ 799 + 24 × R$ 39; R$ 799 + 36 × R$ 36. Dados em lib/pricing.ts; nenhum preço é inferido de porcentagens. Planos anteriores removidos de lib/content.ts e do render.

Mensagens comerciais incluem plano, duração selecionada e Miguel de Cassio Openheimer, conforme correção expressa do titular; não tratam o sobrenome como nome de empresa.

## Prévia

A inspeção remota de headers do GStudy segue bloqueada pelo proxy. A solução aprovada pelo usuário usa a gravação local enviada por ele, sem iframe vazio, contorno de CSP ou telas inventadas. O link abre o site oficial para uso interativo completo.

Resultado: build, lint e TypeScript passaram. Testes de preços passaram em 320, 375, 430, 768, 1024, 1440 e 1920 px, incluindo nove valores, composição do Premium, altura estável, WhatsApp e teclado. Regressão V2 passou para Hero, vídeo, GStudy, reflexos, diálogo/foco e movimento reduzido. Capturas de preços revisadas em desktop e mobile.
