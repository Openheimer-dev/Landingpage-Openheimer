# Certificados e destaque do Premium

## Certificados reais

PDFs enviados pelo titular preservados em public/certificates. Prévias WebP renderizadas a partir dos próprios PDFs, sem recriar certificados. Todos registram 23/10/2026:

- Bibliotecas de desenvolvimento front-end V8 — freeCodeCamp.
- Claude 101 — Claude Academy.
- Legacy Responsive Web Design V8 — freeCodeCamp.

Dados em lib/content.ts. A galeria em components/certificate-gallery.tsx abre uma caixa modal ampliada, com imagem, emissor, data, check “Válido”, link do emissor e PDF original. Fechamento por Escape, botão ou click fora; foco retorna ao cartão e scroll do fundo é bloqueado.

O selo representa a conclusão registrada no documento fornecido. As tentativas de consultar os emissores retornaram 403 no proxy; não houve confirmação online independente. O link de verificação permite consultar a fonte emissora diretamente.

## Condição comercial atual

O Premium SaaS passa a receber o destaque escuro e o selo “Plano em destaque”. Apenas Essencial e Premium SaaS são oferecidos; o Plus foi removido. A exibição informa apenas:

- R$ 799 de implantação única.
- Mensalidade por prazo: 1 ano — R$ 49,99/mês; 2 anos — R$ 44,99/mês; 3 anos — R$ 39,99/mês.
- Primeiro mês grátis; cobrança mensal começa no segundo mês.

Totais acumulados e a expressão de parcelas foram removidos da interface e dos dados comerciais atuais. Preços do Essencial, prazos, benefícios, contatos e popover SaaS preservados.

## Validação

Lint, TypeScript e build passaram. scripts/validate_certificates.py verificou três documentos nas larguras 375, 768 e 1440: imagem ampliada, data, emissor, selo, entrega dos PDFs, link e teclado/foco. scripts/validate_pricing.py verificou Premium destacado, isenção do primeiro mês, ausência de total/parcelas, preços preservados e popover nas seis larguras 375/430/768/1024/1440/1920. Captura ampliada revisada visualmente. Sem exceções JavaScript nos testes.

Esta condição comercial substitui os totais dos relatórios anteriores.

## Mensalidade por prazo — 29/10/2026

A fonte de preços em `lib/pricing.ts` agora define R$ 49,99 para 1 ano, R$ 44,99 para 2 anos e R$ 39,99 para 3 anos. O cartão acompanha o prazo selecionado; as condições comerciais listam os três valores a partir da mesma fonte. Implantação de R$ 799, primeiro mês grátis e início da cobrança no segundo mês foram preservados.

Validação desta alteração: lint, TypeScript e build passaram. `scripts/validate_pricing.py` verificou os três prazos em seis larguras, incluindo preço mensal, composição, condições comerciais, teclado, WhatsApp, primeiro mês grátis e ausência de totais. `scripts/validate.py` passou nas seis rotas e seis larguras, com navegação interna, menu móvel e FAQ; sua contagem foi corrigida para os dois planos atuais. Sem exceções JavaScript nesses testes.

Os testes usaram Chromium local. Safari real e a implantação na Vercel não foram verificados nesta alteração. O relato de falha ao abrir o domínio público continua sem causa diagnosticada.
