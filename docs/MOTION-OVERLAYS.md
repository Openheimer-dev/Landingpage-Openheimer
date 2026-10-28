# Animate — certificados e overlays

## Referência aplicada

A operação `animate` foi localizada na versão atual da skill Impeccable (4.8.0), em `reference/animate.md`, junto às instruções de qualidade e polish. Fonte: https://github.com/pbakaus/impeccable. Pacote local em .agents/skills/impeccable (ignorado pelo Git). O carregador oficial de contexto foi executado; a revisão foi classificada como refinamento do sistema visual existente. Nenhuma dependência de runtime nova foi adicionada.

## Direção do movimento

- Momento principal: a caixa de certificado aparece por expansão discreta, com direção associada ao cartão acionado.
- Continuidade: certificado, explicação SaaS e prévia GStudy compartilham a mesma linguagem de entrada/saída e fundo.
- Feedback: foco, botão fechar e ícone de ampliar mantêm resposta imediata.
- Orçamento: transform e opacity via Web Animations API; entrada de 360 ms, saída mais rápida de 180 ms. Sem filtros grandes animados, loops ou listeners por pointermove novos.
- Movimento reduzido: apenas fades de 100/80 ms; consulta da preferência no momento da ação e término imediato de movimento espacial se a preferência mudar com a caixa aberta.

## Implementação

`components/use-overlay-motion.ts` coordena interrupção, limpeza e saída antes do fechamento nativo. O foco protegido do dialog permanece válido até o fim da animação. Escape e clique fora usam o mesmo fechamento animado. A explicação SaaS usa o top layer do popover manual, com Escape/click fora explícitos; clicar fora não rouba o foco do controle acionado.

`certificate-gallery.tsx`, `saas-info.tsx` e `project-preview.tsx` compartilham o hook. A animação de abertura não altera a imagem do documento.

## Enquadramento

As prévias são enquadradas no CSS conforme a proporção de cada documento, eliminando o espaço de página em branco e preenchendo a área da moldura. Os PDFs e as imagens derivados anteriormente continuam intactos; a validação do emissor e o PDF original permanecem acessíveis. Data, instituição e status não foram alterados.

## Verificação

Build, lint e TypeScript. `scripts/validate_overlay_motion.py` mede os tempos de entrada, confirma que a saída termina antes do fechamento nativo, testa interrupções/aberturas repetidas, Escape/click fora/foco e alternativa sem deslocamento com movimento reduzido. `validate_certificates.py` mantém a regressão de imagem, data, emissor, documentos e teclado. `validate_pricing.py` testa o popover e condições comerciais.

Revisão visual em capturas desktop/mobile. Detector mecânico da Impeccable executado uma vez sobre os cinco arquivos alterados: lista de achados vazia. Isso complementa, mas não substitui, os testes de interação e a revisão visual. Navegador de validação: Chromium; não houve ensaio em Safari físico.
