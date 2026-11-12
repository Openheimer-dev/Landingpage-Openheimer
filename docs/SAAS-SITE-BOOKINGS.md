# Conexão de sites externos com agenda e fila do SaaS

Esta é a decisão para os próximos sites da OpenPage/Openheimer. Uma marcação feita no site de um cliente deve gravar no mesmo tenant do SaaS. Agendamentos confirmados entram em **Agenda/Pedidos**; pedidos explícitos de espera entram em **Fila de espera**. Dashboard, Agenda e Fila atualizam dados visíveis a cada 30 segundos e ao voltar à aba. O site externo não acessa diretamente o Neon nem recebe credenciais do banco.

## Contrato preparado

`POST /api/public/sites/{tenant-slug}/bookings` aceita JSON de até 4 KB, apenas server-to-server. O servidor do site envia `Authorization: Bearer <token do tenant>` e `Content-Type: application/json`. O token é derivado de `SAAS_SITE_BOOKING_SECRET` e do UUID do tenant pelo script `scripts/issue_site_booking_token.mjs`; ele **nunca** vai para JavaScript do navegador, HTML público, repositório ou chat. Cada site guarda apenas o próprio token no seu ambiente secreto. A rota não envia cabeçalhos CORS.

Exemplo de agendamento, com UUID novo e persistente por tentativa do usuário:

```json
{
  "idempotencyKey": "00000000-0000-4000-8000-000000000003",
  "intent": "appointment",
  "customerName": "Cliente de teste",
  "customerPhone": "+55 11 90000-0000",
  "serviceId": "00000000-0000-4000-8000-000000000004",
  "scheduledAt": "2026-11-20T15:00:00-03:00"
}
```

Para espera, trocar `intent` por `waitlist` e `scheduledAt` por `day` (`YYYY-MM-DD`). `professionalId` é opcional em ambos. A API só opera nos nichos de agenda (barbearia, odontologia e clínica); outros nichos continuarão com seus próprios pedidos. IDs de serviço e profissional são validados no tenant e a disponibilidade é conferida sob bloqueio transacional. A chave de idempotência gera um UUID estável vinculado ao tenant para evitar uma segunda reserva em retries. Um horário indisponível responde `409`; **não** cria fila automaticamente sem escolha do cliente. A resposta contém apenas ID e status. Pagamentos automáticos continuam desligados.

## Ativação futura

`SAAS_SITE_BOOKINGS_ENABLED=false` é o padrão; o endpoint responde `503` até que exista um site integrado e validado. Antes de ativar, gerar `SAAS_SITE_BOOKING_SECRET` único por ambiente (mínimo 32 caracteres), configurar em Preview na Vercel, fornecer o token daquele tenant ao servidor do site por canal seguro e testar retry, conflito de horário, fila, isolamento entre tenants e atualização no SaaS. Configurar limite de requisições por token no perímetro antes de habilitar tráfego público. Só então avaliar Production. Não copiar a chave do ambiente de teste para Production nem alterar a branch principal do Neon para esta preparação.

O preview do SaaS continua protegido pela Vercel e o link direto `/cliente/saas` exige Neon Auth e confirmação de e-mail da conta. Uma URL direta da página não contorna a autenticação. Não se deve criar um atalho público com dados de clientes para evitar essa etapa.
