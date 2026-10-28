# Certificados e destaque do Premium

## Certificados reais

PDFs enviados pelo titular preservados em public/certificates. Prévias WebP renderizadas a partir dos próprios PDFs, sem recriar certificados. Todos registram 23/10/2026:

- Bibliotecas de desenvolvimento front-end V8 — freeCodeCamp.
- Claude 101 — Claude Academy.
- Legacy Responsive Web Design V8 — freeCodeCamp.

Dados em lib/content.ts. A galeria em components/certificate-gallery.tsx abre uma caixa modal ampliada, com imagem, emissor, data, check “Válido”, link do emissor e PDF original. Fechamento por Escape, botão ou click fora; foco retorna ao cartão e scroll do fundo é bloqueado.

O selo representa a conclusão registrada no documento fornecido. As tentativas de consultar os emissores retornaram 403 no proxy; não houve confirmação online independente. O link de verificação permite consultar a fonte emissora diretamente.

## Condição comercial atual

O Premium SaaS passa a receber o destaque escuro e o selo “Plano em destaque”. Plus não compete com outro selo de popularidade. A exibição informa apenas:

- R$ 799 de implantação única.
- R$ 39,99 por mês.
- Primeiro mês grátis; cobrança mensal começa no segundo mês.

Totais acumulados e a expressão de parcelas foram removidos da interface e dos dados comerciais atuais. Preços Essencial/Plus, prazos, benefícios, contatos e popover SaaS preservados.

## Validação

Lint, TypeScript e build passaram. scripts/validate_certificates.py verificou três documentos nas larguras 375, 768 e 1440: imagem ampliada, data, emissor, selo, entrega dos PDFs, link e teclado/foco. scripts/validate_pricing.py verificou Premium destacado, isenção do primeiro mês, ausência de total/parcelas, preços preservados e popover nas seis larguras 375/430/768/1024/1440/1920. Captura ampliada revisada visualmente. Sem exceções JavaScript nos testes.

Esta condição comercial substitui os totais dos relatórios anteriores.
