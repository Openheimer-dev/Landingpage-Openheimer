'use server';

import { createHash, randomBytes, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
import { eq, and, isNull, gt } from 'drizzle-orm';
import { db, getPool } from '@/lib/db';
import { clients, invitations, audit } from '@/lib/db/schema';
import { requireUser } from '@/lib/auth/server';
import { sendEmail } from '@/lib/email/resend';
import { inviteEmailTemplate, accountActivatedEmailTemplate } from '@/lib/email/templates';
import { evaluatePassword } from '@/lib/auth/password';
import { revalidatePath } from 'next/cache';
import {
  validateAndFormatPhone,
  buildPersonalizedWhatsAppMessage,
  buildClickToChatUrl,
  extractFirstName,
} from '@/lib/whatsapp/phone';
import { sendWhatsAppCloudApiInvitation } from '@/lib/whatsapp/cloud-api';

const scryptAsync = promisify(scrypt);

function hashToken(token: string): string {
  return createHash('sha256').update(token.trim()).digest('hex');
}

export type InvitationDetail = {
  id: string;
  client_id: string;
  status: string;
  expires_at: Date;
  accepted_at: Date | null;
  created_at: Date;
  sent_at: Date | null;
  whatsapp_opened_at?: Date | null;
  whatsapp_confirmed_at?: Date | null;
};

export type SendInvitationResponse = {
  success: boolean;
  inviteUrl?: string;
  error?: string;
  isTestingRestriction?: boolean;
  authorizedTestEmail?: string;
};

export type PrepareWhatsAppResponse = {
  success: boolean;
  needsPhone?: boolean;
  clientName?: string;
  phone?: string | null;
  formattedPhone?: string;
  inviteUrl?: string;
  clickToChatUrl?: string;
  message?: string;
  mode?: 'wa_me' | 'cloud_api';
  messageId?: string;
  error?: string;
  details?: string;
};

export type ActivateAccountResponse = {
  success: boolean;
  error?: string;
  alreadyActive?: boolean;
  emailVerified?: boolean;
};

/**
 * Gera um link de ativação exclusivo para o cliente sem disparar e-mail,
 * permitindo que o administrador convide diretamente via WhatsApp com token oficial de 7 dias.
 */
export async function generateClientActivationLink(clientId: string): Promise<{ success: boolean; inviteUrl?: string; error?: string }> {
  const actor = await requireUser(true);
  const database = db();

  const [client] = await database.select().from(clients).where(eq(clients.id, clientId)).limit(1);
  if (!client) {
    return { success: false, error: 'Cliente não encontrado.' };
  }
  if (!client.enabled) {
    return { success: false, error: 'Cliente desabilitado. Habilite o acesso antes de gerar o link.' };
  }

  const rawToken = randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 dias

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://openpage-blush.vercel.app';
  const inviteUrl = `${siteUrl.replace(/\/$/, '')}/cliente/ativar?token=${rawToken}`;

  await database.transaction(async tx => {
    const [existing] = await tx.select().from(invitations).where(eq(invitations.client_id, client.id)).limit(1);
    if (existing) {
      await tx
        .update(invitations)
        .set({
          token_hash: tokenHash,
          expires_at: expiresAt,
          accepted_at: null,
          status: 'pending',
          created_at: new Date(),
          delivery_error: null,
        })
        .where(eq(invitations.id, existing.id));
    } else {
      await tx.insert(invitations).values({
        client_id: client.id,
        token_hash: tokenHash,
        expires_at: expiresAt,
        status: 'pending',
      });
    }

    await tx.insert(audit).values({
      actor_id: actor.id,
      action: 'client_activation_link_generated',
      target_id: client.id,
    });
  });

  revalidatePath('/admin/clientes');

  return {
    success: true,
    inviteUrl,
  };
}

/**
 * Atualiza o número de telefone e o consentimento do cliente com validação E.164.
 * Exclusivo para administradores autenticados.
 */
export async function updateClientWhatsAppPhone({
  clientId,
  phone,
  whatsappConsent,
  countryCode,
}: {
  clientId: string;
  phone: string;
  whatsappConsent: boolean;
  countryCode?: string;
}): Promise<{
  success: boolean;
  formattedPhone?: string;
  cleanDigits?: string;
  error?: string;
}> {
  const actor = await requireUser(true);
  const database = db();

  const [client] = await database.select().from(clients).where(eq(clients.id, clientId)).limit(1);
  if (!client) {
    return { success: false, error: 'Cliente não encontrado.' };
  }

  const effectiveCountry = countryCode || client.country_code || 'BR';
  const validation = validateAndFormatPhone(phone, effectiveCountry);
  if (!validation.valid) {
    return { success: false, error: validation.error || 'Número de telefone inválido.' };
  }

  await database.transaction(async tx => {
    await tx
      .update(clients)
      .set({
        phone: validation.e164,
        country_code: effectiveCountry,
        whatsapp_consent: whatsappConsent,
        whatsapp_consent_at: whatsappConsent ? new Date() : null,
      })
      .where(eq(clients.id, clientId));

    await tx.insert(audit).values({
      actor_id: actor.id,
      action: 'client_whatsapp_phone_updated',
      target_id: client.id,
    });
  });

  revalidatePath('/admin/clientes');

  return {
    success: true,
    formattedPhone: validation.formatted,
    cleanDigits: validation.cleanDigits,
  };
}

/**
 * Registra que o WhatsApp Web / App foi aberto pelo administrador para este convite.
 */
export async function recordWhatsAppOpened(clientId: string): Promise<{ success: boolean }> {
  await requireUser(true);
  const database = db();
  await database
    .update(invitations)
    .set({
      whatsapp_opened_at: new Date(),
    })
    .where(eq(invitations.client_id, clientId));

  revalidatePath('/admin/clientes');
  return { success: true };
}

/**
 * Registra confirmação manual de envio no WhatsApp pelo administrador.
 * Nota: A ativação real da conta ainda depende exclusivamente do Neon Auth no momento do cadastro da senha.
 */
export async function confirmWhatsAppSent(clientId: string): Promise<{ success: boolean }> {
  await requireUser(true);
  const database = db();
  await database
    .update(invitations)
    .set({
      whatsapp_confirmed_at: new Date(),
    })
    .where(eq(invitations.client_id, clientId));

  revalidatePath('/admin/clientes');
  return { success: true };
}

/**
 * Prepara o envio por WhatsApp para o cliente:
 * - Se não houver telefone cadastrado, solicita abertura do modal de telefone.
 * - Valida formato E.164 segundo o país do cliente.
 * - Gera o link seguro e temporário de 7 dias.
 * - Formata a mensagem nativa no idioma do cliente (PT, EN, ES, FR-CA).
 * - Abre o link oficial wa.me (ou executa via Cloud API caso configurada e com consentimento).
 */
export async function prepareWhatsAppInvitation({
  clientId,
  sendViaCloudApi = false,
}: {
  clientId: string;
  sendViaCloudApi?: boolean;
}): Promise<PrepareWhatsAppResponse> {
  await requireUser(true);
  const database = db();

  const [client] = await database.select().from(clients).where(eq(clients.id, clientId)).limit(1);
  if (!client) {
    return { success: false, error: 'Cliente não encontrado.' };
  }
  if (!client.enabled) {
    return { success: false, error: 'Cliente desabilitado. Habilite o acesso antes de enviar o convite.' };
  }

  // Se o cliente não tem telefone, indicar necessidade do modal
  if (!client.phone) {
    return {
      success: false,
      needsPhone: true,
      clientName: client.name,
      error: 'Cliente não possui WhatsApp cadastrado.',
    };
  }

  const countryCode = client.country_code || 'BR';
  const phoneValidation = validateAndFormatPhone(client.phone, countryCode);
  if (!phoneValidation.valid) {
    return {
      success: false,
      needsPhone: true,
      clientName: client.name,
      error: `Telefone cadastrado é inválido: ${phoneValidation.error}`,
    };
  }

  // Gera o link seguro temporário (7 dias)
  const linkRes = await generateClientActivationLink(client.id);
  if (!linkRes.success || !linkRes.inviteUrl) {
    return { success: false, error: linkRes.error || 'Falha ao gerar link seguro de ativação.' };
  }

  const inviteUrl = linkRes.inviteUrl;
  const firstName = extractFirstName(client.name);
  const locale = client.preferred_locale || 'pt-br';
  const message = buildPersonalizedWhatsAppMessage({
    clientName: client.name,
    inviteUrl,
    locale,
  });

  // Tentar envio via Cloud API caso requisitado e com consentimento
  if (sendViaCloudApi) {
    const cloudApiRes = await sendWhatsAppCloudApiInvitation({
      toCleanPhone: phoneValidation.cleanDigits,
      clientFirstName: firstName,
      inviteUrl,
      hasConsent: Boolean(client.whatsapp_consent),
      locale,
    });

    if (cloudApiRes.success) {
      await database
        .update(invitations)
        .set({
          whatsapp_opened_at: new Date(),
          whatsapp_confirmed_at: new Date(),
        })
        .where(eq(invitations.client_id, client.id));

      revalidatePath('/admin/clientes');

      return {
        success: true,
        mode: 'cloud_api',
        messageId: cloudApiRes.messageId,
        inviteUrl,
        formattedPhone: phoneValidation.formatted,
      };
    }
  }

  // Modo padrão gratuito e oficial: Click-to-chat (wa.me)
  const clickToChatUrl = buildClickToChatUrl(phoneValidation.cleanDigits, message);

  // Registrar que o WhatsApp foi preparado e aberto
  await database
    .update(invitations)
    .set({
      whatsapp_opened_at: new Date(),
    })
    .where(eq(invitations.client_id, client.id));

  revalidatePath('/admin/clientes');

  return {
    success: true,
    mode: 'wa_me',
    clickToChatUrl,
    message,
    inviteUrl,
    phone: client.phone,
    formattedPhone: phoneValidation.formatted,
  };
}

export async function sendClientInvitation(clientId: string): Promise<SendInvitationResponse> {
  const actor = await requireUser(true);
  const database = db();

  const [client] = await database.select().from(clients).where(eq(clients.id, clientId)).limit(1);
  if (!client) {
    return { success: false, error: 'Cliente não encontrado.' };
  }
  if (!client.enabled) {
    return { success: false, error: 'Cliente desabilitado. Habilite o acesso antes de enviar o convite.' };
  }

  const rawToken = randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 dias

  // Get app base URL
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://openpage-blush.vercel.app';
  const inviteUrl = `${siteUrl.replace(/\/$/, '')}/cliente/ativar?token=${rawToken}`;

  // Insert or update invitation
  await database.transaction(async tx => {
    const [existing] = await tx.select().from(invitations).where(eq(invitations.client_id, client.id)).limit(1);
    if (existing) {
      await tx
        .update(invitations)
        .set({
          token_hash: tokenHash,
          expires_at: expiresAt,
          accepted_at: null,
          status: 'pending',
          created_at: new Date(),
          delivery_error: null,
        })
        .where(eq(invitations.id, existing.id));
    } else {
      await tx.insert(invitations).values({
        client_id: client.id,
        token_hash: tokenHash,
        expires_at: expiresAt,
        status: 'pending',
      });
    }

    await tx.insert(audit).values({
      actor_id: actor.id,
      action: 'client_invitation_created',
      target_id: client.id,
    });
  });

  // Dispatch Email via Resend
  const { subject, html } = inviteEmailTemplate({
    clientName: client.name,
    inviteUrl,
  });

  const emailResult = await sendEmail({
    to: client.email,
    subject,
    html,
    idempotencyKey: `invite-${client.id}-${Date.now()}`,
  });

  // Update status based on email result
  if (emailResult.success) {
    await database
      .update(invitations)
      .set({
        status: 'sent',
        sent_at: new Date(),
        delivery_error: null,
      })
      .where(eq(invitations.client_id, client.id));
  } else {
    // Não marcar como 'sent' quando o Resend bloquear ou falhar a entrega
    await database
      .update(invitations)
      .set({
        status: 'pending',
        delivery_error: emailResult.isTestingRestriction
          ? 'Modo de testes do Resend (envio via WhatsApp disponível)'
          : (emailResult.error || 'Falha na entrega por e-mail'),
      })
      .where(eq(invitations.client_id, client.id));
  }

  revalidatePath('/admin/clientes');

  return {
    success: emailResult.success,
    inviteUrl,
    error: emailResult.error,
    isTestingRestriction: emailResult.isTestingRestriction,
    authorizedTestEmail: emailResult.authorizedTestEmail,
  };
}

export async function validateInvitationToken(rawToken: string) {
  if (!rawToken || rawToken.trim().length < 16) {
    return { valid: false, error: 'Token de ativação inválido.' };
  }

  const tokenHash = hashToken(rawToken);
  const database = db();

  const [invitation] = await database
    .select()
    .from(invitations)
    .where(eq(invitations.token_hash, tokenHash))
    .limit(1);

  if (!invitation) {
    return { valid: false, error: 'Convite não encontrado ou inválido.' };
  }

  if (invitation.accepted_at) {
    return { valid: false, alreadyAccepted: true, error: 'Este convite já foi utilizado. Faça login com suas credenciais.' };
  }

  if (new Date(invitation.expires_at).getTime() < Date.now()) {
    return { valid: false, expired: true, error: 'Este convite expirou. Entre em contato comigo para solicitar um novo link.' };
  }

  const [client] = await database
    .select({
      id: clients.id,
      name: clients.name,
      email: clients.email,
      phone: clients.phone,
      country_code: clients.country_code,
      preferred_locale: clients.preferred_locale,
      user_id: clients.user_id,
    })
    .from(clients)
    .where(eq(clients.id, invitation.client_id))
    .limit(1);

  if (!client) {
    return { valid: false, error: 'Cliente associado não encontrado.' };
  }

  return {
    valid: true,
    client,
    invitation,
  };
}

/**
 * Ativação segura e idempotente da conta do cliente através do token oficial de convite:
 * 1. Valida integridade do token, prazo de 7 dias e critérios da senha.
 * 2. Consulta existência da conta no Neon Auth com isolamento e segurança.
 * 3. Cria a conta no Neon Auth através da API oficial de cadastro upstream (/sign-up/email),
 *    ou vincula conta pré-existente sem sobrescrever credenciais anteriores.
 * 4. Confirma e-mail exclusivamente se o convite foi entregue e consumido por e-mail.
 * 5. Executa transação atômica vinculando client.user_id e marcando o convite como aceito.
 */
export async function activateClientAccount(formData: FormData): Promise<ActivateAccountResponse> {
  const rawToken = String(formData.get('token') || '').trim();
  const password = String(formData.get('password') || '');
  const confirmPassword = String(formData.get('confirmPassword') || '');

  if (password !== confirmPassword) {
    return { success: false, error: 'As senhas informadas não coincidem.' };
  }

  const validation = evaluatePassword(password);
  if (!validation.isValid) {
    return {
      success: false,
      error: 'A senha informada não atende a todos os requisitos de segurança.',
    };
  }

  const tokenCheck = await validateInvitationToken(rawToken);
  if (!tokenCheck.valid || !tokenCheck.client || !tokenCheck.invitation) {
    return { success: false, error: tokenCheck.error || 'Convite inválido.' };
  }

  const client = tokenCheck.client;
  const invitation = tokenCheck.invitation;
  const pool = getPool();
  const database = db();

  const correlationId = randomBytes(6).toString('hex');
  const maskedEmail = client.email.replace(/(.{2})(.*)(@.*)/, '$1***$3');
  console.log(`[activateClientAccount:${correlationId}] Processando ativação para cliente ${client.id} (${maskedEmail})`);

  try {
    // 1. Consultar se já existe usuário cadastrado no Neon Auth
    const userRes = await pool.query(
      'SELECT id, name, email, "emailVerified" FROM neon_auth.user WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [client.email]
    );
    const existingUser = userRes.rows[0];

    let userId: string;
    let isEmailVerified = false;

    // Se o convite foi entregue via e-mail (Resend com sucesso) e o cliente clicou no link recebido:
    const wasDeliveredByEmail = Boolean(
      invitation.status === 'sent' && invitation.sent_at && !invitation.delivery_error
    );

    if (!existingUser) {
      // 2. Criar usuário através da API oficial do Neon Auth (/sign-up/email)
      const baseUrl = process.env.NEON_AUTH_BASE_URL;
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://openpage-blush.vercel.app';

      if (!baseUrl) {
        throw new Error('NEON_AUTH_BASE_URL não configurada no servidor.');
      }

      const signupRes = await fetch(`${baseUrl}/sign-up/email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: siteUrl,
          'x-neon-auth-proxy': 'nextjs',
        },
        body: JSON.stringify({
          email: client.email,
          name: client.name,
          password,
        }),
      });

      if (!signupRes.ok) {
        const errorText = await signupRes.text().catch(() => '');
        console.error(`[activateClientAccount:${correlationId}] Erro upstream Neon Auth (status ${signupRes.status}):`, errorText.slice(0, 200));
        throw new Error('Falha de comunicação com o provedor de autenticação.');
      }

      const signupData = await signupRes.json();
      if (!signupData?.user?.id) {
        throw new Error('Provedor de autenticação não retornou os dados do usuário criado.');
      }

      userId = signupData.user.id;

      // Se o convite foi verificado via clique em link de e-mail, confirma o e-mail no Neon Auth
      if (wasDeliveredByEmail) {
        await pool.query('UPDATE neon_auth.user SET "emailVerified" = true WHERE id = $1', [userId]);
        isEmailVerified = true;
      } else {
        isEmailVerified = Boolean(signupData.user.emailVerified);
      }
    } else {
      userId = existingUser.id;
      isEmailVerified = Boolean(existingUser.emailVerified);

      // 3. Usuário já existente: verificar vínculo com o cliente
      if (client.user_id && client.user_id !== userId) {
        console.warn(`[activateClientAccount:${correlationId}] Conflito de vínculo: client.user_id (${client.user_id}) != existingUser.id (${userId})`);
        return {
          success: false,
          error: 'Identificador do cliente não corresponde à conta existente. Entre em contato com o suporte.',
        };
      }

      // Verificar se o usuário já possui senha configurada
      const accountRes = await pool.query(
        'SELECT id, password FROM neon_auth.account WHERE "userId" = $1 AND "providerId" = $2 LIMIT 1',
        [userId, 'credential']
      );

      const hasPassword = Boolean(accountRes.rows[0]?.password);

      if (hasPassword) {
        // Conta já ativa com senha anterior: preservar credencial existente
        console.log(`[activateClientAccount:${correlationId}] Usuário já possui credencial ativa. Vinculando convite.`);
      } else {
        // Usuário criado anteriormente sem senha: registrar senha com scrypt oficial do Better Auth
        const salt = randomBytes(16).toString('hex');
        const key = await new Promise<Buffer>((resolve, reject) => {
          scrypt(
            password.normalize('NFKC'),
            salt,
            64,
            { N: 16384, r: 16, p: 1, maxmem: 128 * 16384 * 16 * 2 },
            (err, derivedKey) => {
              if (err) reject(err);
              else resolve(derivedKey as Buffer);
            }
          );
        });
        const passwordHash = `${salt}:${key.toString('hex')}`;

        if (accountRes.rows.length > 0) {
          await pool.query('UPDATE neon_auth.account SET password = $1, "updatedAt" = now() WHERE id = $2', [
            passwordHash,
            accountRes.rows[0].id,
          ]);
        } else {
          await pool.query(
            'INSERT INTO neon_auth.account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt") VALUES (gen_random_uuid(), $1, $2, $3, $4, now(), now())',
            [client.email, 'credential', userId, passwordHash]
          );
        }
      }

      if (wasDeliveredByEmail && !isEmailVerified) {
        await pool.query('UPDATE neon_auth.user SET "emailVerified" = true WHERE id = $1', [userId]);
        isEmailVerified = true;
      }
    }

    // 4. Transação idempotente para marcar convite e habilitar cliente
    await database.transaction(async tx => {
      await tx
        .update(invitations)
        .set({
          accepted_at: new Date(),
          status: 'accepted',
        })
        .where(eq(invitations.id, invitation.id));

      await tx
        .update(clients)
        .set({
          user_id: userId,
          enabled: true,
        })
        .where(eq(clients.id, client.id));

      await tx.insert(audit).values({
        actor_id: userId,
        action: 'client_account_activated',
        target_id: client.id,
      });
    });

    console.log(`[activateClientAccount:${correlationId}] Sucesso: convite ${invitation.id} aceito, cliente ${client.id} vinculado a ${userId}`);

    // 5. Enviar e-mail de boas-vindas / ativação
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://openpage-blush.vercel.app';
    const portalUrl = `${siteUrl.replace(/\/$/, '')}/cliente/entrar`;
    const { subject, html } = accountActivatedEmailTemplate({
      clientName: client.name,
      portalUrl,
    });

    await sendEmail({
      to: client.email,
      subject,
      html,
      idempotencyKey: `activated-${client.id}`,
    }).catch(err => {
      console.warn(`[activateClientAccount:${correlationId}] Aviso: e-mail de boas-vindas não pôde ser despachado:`, err?.message || err);
    });

    return {
      success: true,
      emailVerified: isEmailVerified,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[activateClientAccount:${correlationId}] Falha na ativação:`, msg);
    return {
      success: false,
      error: 'Não foi possível concluir a ativação. Tente novamente ou entre em contato comigo.',
    };
  }
}
