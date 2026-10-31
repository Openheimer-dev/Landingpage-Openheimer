'use server';

import { createHash, randomBytes } from 'node:crypto';
import { eq, and, isNull, gt } from 'drizzle-orm';
import { db } from '@/lib/db';
import { clients, invitations, audit } from '@/lib/db/schema';
import { requireUser, getAuth } from '@/lib/auth/server';
import { sendEmail } from '@/lib/email/resend';
import { inviteEmailTemplate, accountActivatedEmailTemplate } from '@/lib/email/templates';
import { evaluatePassword } from '@/lib/auth/password';
import { revalidatePath } from 'next/cache';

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
};

export type SendInvitationResponse = {
  success: boolean;
  inviteUrl?: string;
  error?: string;
  isTestingRestriction?: boolean;
  authorizedTestEmail?: string;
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

  // Dispatch Email via Nodemailer (lib/email/mailer via lib/email/resend)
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
    // IMPORTANTE: Não marcar como 'sent' quando o Resend bloquear ou falhar a entrega!
    // Manter como 'pending' para permitir ativação via WhatsApp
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
    .select({ id: clients.id, name: clients.name, email: clients.email })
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

export async function activateClientAccount(formData: FormData): Promise<{ success: boolean; error?: string }> {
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
  const auth = getAuth();
  const database = db();

  try {
    // Check if user already exists in Neon Auth
    const userSearch = await auth.admin.listUsers({
      query: {
        searchValue: client.email,
        searchField: 'email',
        limit: 10,
      },
    });

    const existingUser = userSearch.data?.users.find(
      u => u.email.toLowerCase() === client.email.toLowerCase()
    );

    let userId: string;

    if (!existingUser) {
      // Create user in Neon Auth with the chosen password and role user
      const created = await auth.admin.createUser({
        email: client.email,
        name: client.name,
        password,
        role: 'user',
      });

      if (created.error || !created.data?.user) {
        throw new Error(created.error?.message || 'Falha ao criar credenciais no provedor de autenticação.');
      }
      userId = created.data.user.id;
    } else {
      userId = existingUser.id;
      // Update password for existing user
      const updateResult = await auth.admin.setUserPassword({
        userId,
        newPassword: password,
      });

      if (updateResult.error) {
        throw new Error(updateResult.error.message || 'Falha ao atualizar senha.');
      }
    }

    // Mark invitation as accepted and link client user_id in database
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

    // Send welcome confirmation email (if in test mode and not authorized email, sendMail will gracefully handle it)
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
    });

    return { success: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[activateClientAccount] Erro na ativação:', msg);
    return {
      success: false,
      error: 'Não foi possível concluir a ativação. Tente novamente ou entre em contato comigo.',
    };
  }
}
