> Registro da implementação anterior. A arquitetura e o Premium atuais estão em [CORRECAO-PESSOAL.md](CORRECAO-PESSOAL.md).

# Validação

- Node 22.22.2; Next.js 15.5.28; React 19.
- Lint e checagem de tipos separados do build, sem flags para ignorar erros.
- `scripts/validate.py`: oito larguras (320, 375, 430, 768, 1024, 1280, 1440, 1920), CSS e Manrope, marca, H1, âncoras, CTAs, menu móvel, Escape, FAQ e ausência de overflow.
- `scripts/validate_video.py`: arquivo real fornecido pelo usuário (H.264, 1920x1080, 10,04 s, 3.155.876 bytes), autoplay muted, crossfade, apenas um vídeo tocando fora da transição, pausa/reprodução, movimento reduzido e pausa fora de tela.
- Capturas e relatórios desta execução: `/workspace/artifacts/openheimer-site`.
- Os três links Vercel continuam candidatos não verificados: o proxy retornou 403. Imagens conceituais estão explicitamente identificadas e não são provas de clientes.

Reprodução: iniciar `npm run start -- --port 3002` após o build; executar `python3 scripts/validate.py` e `python3 scripts/validate_video.py`. Requer Playwright Python e Chromium. Ajustar SITE_URL para outra porta. Não enviar mensagens WhatsApp durante os testes.

## Resultado final nesta sessão

- Lint, TypeScript e build: passaram.
- Oito larguras: passaram; sem overflow horizontal e sem exceções JavaScript.
- Reprodução do MP4 real e todos os controles: passaram.
- Um pedido de vídeo foi cancelado/falhou durante as navegações de teste entre viewports; o teste isolado de reprodução confirmou o arquivo completo, o crossfade e o comportamento de pausa.
- Mídia e fonte servidas localmente; nenhuma dependência de CloudFront na página final.
- Publicação no GitHub autorizada pelo usuário após a validação.
