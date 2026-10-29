# Compatibilidade móvel

- Detecta `showPopover` antes de usar a API, ausente no Safari anterior ao iOS 17. A explicação SaaS usa uma caixa alternativa animada, com Escape, toque fora e retorno de foco.
- A caixa fica em um portal no body para evitar recorte e posicionamento incorreto por cards transformados.
- Lenis fica restrito a ponteiro preciso com hover; telas de toque usam rolagem nativa, mantendo animações GSAP.
- As caixas de certificados e projetos usam dialog nativo, que exige Safari/iOS 15.4 ou posterior.

Validação: lint, build e regressão de preços em seis larguras. `scripts/validate_mobile_compatibility.py` verifica as seis rotas, rolagem, menu, certificados e SaaS em Chromium móvel com toque, com e sem Popover API. Isso não substitui Safari real. O download do WebKit foi bloqueado pelo proxy (403); não foi possível testar esse motor ou um iPhone físico. O sintoma, modelo e versão do aparelho relatado ainda não foram informados.
