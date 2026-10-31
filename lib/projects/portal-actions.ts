'use server';
import { and, eq, inArray } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { requireUser } from '@/lib/auth/server';
import { requireClient } from './portal';
import { db } from '@/lib/db';
import { clients, tickets, replies, payments, audit } from '@/lib/db/schema';
import { sendEmail } from '@/lib/email/resend';
import { supportReplyEmailTemplate } from '@/lib/email/templates';

function text(data: FormData, name: string, max = 5000) {
  const value = data.get(name);
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new Error('Dados inválidos.');
  return value.trim();
}

function id(data: FormData) {
  const value = text(data, 'id', 36);
  if (!/^[0-9a-f-]{36}$/i.test(value)) throw new Error('Identificador inválido.');
  return value;
}

function refresh() {
  revalidatePath('/cliente', 'layout');
  revalidatePath('/admin', 'layout');
}

export async function createTicket(data: FormData) {
  const { client, user } = await requireClient();
  const category = text(data, 'category', 30);
  if (!['maintenance', 'fix', 'update', 'question'].includes(category)) throw new Error('Categoria inválida.');

  await db().transaction(async tx => {
    const [ticket] = await tx.insert(tickets).values({
      client_id: client.id,
      subject: text(data, 'subject', 180),
      body: text(data, 'body'),
      category,
    }).returning();
    await tx.insert(audit).values({ actor_id: user.id, action: 'ticket_opened', target_id: ticket.id });
  });
  refresh();
}

export async function replyTicket(data: FormData) {
  const user = await requireUser(true);
  const ticketId = id(data);
  const status = text(data, 'status', 30);
  if (!['open', 'reviewing', 'in_progress', 'awaiting_reply', 'resolved'].includes(status)) throw new Error('Status inválido.');
  const replyBody = text(data, 'body');

  let clientEmail: string | undefined;
  let clientName: string | undefined;
  let ticketSubject: string | undefined;

  await db().transaction(async tx => {
    const [ticket] = await tx.update(tickets).set({ status }).where(eq(tickets.id, ticketId)).returning();
    if (!ticket) throw new Error('Solicitação não encontrada.');

    await tx.insert(replies).values({ ticket_id: ticketId, author_id: user.id, body: replyBody });
    await tx.insert(audit).values({ actor_id: user.id, action: 'ticket_replied', target_id: ticketId });

    const [client] = await tx.select().from(clients).where(eq(clients.id, ticket.client_id)).limit(1);
    if (client) {
      clientEmail = client.email;
      clientName = client.name;
      ticketSubject = ticket.subject;
    }
  });

  refresh();

  // Envio do e-mail de notificação para o cliente via Resend
  if (clientEmail && clientName && ticketSubject) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://openpage-blush.vercel.app';
    const supportUrl = `${siteUrl.replace(/\/$/, '')}/cliente/suporte`;
    const { subject, html } = supportReplyEmailTemplate({
      clientName,
      messageExcerpt: replyBody,
      portalUrl: supportUrl,
    });

    await sendEmail({
      to: clientEmail,
      subject,
      html,
      idempotencyKey: `reply-${ticketId}-${Date.now()}`,
    }).catch(err => {
      console.error('[replyTicket] Falha ao enviar e-mail transacional:', err);
    });
  }
}

export async function closeTicket(data: FormData) {
  const { client, user } = await requireClient();
  const ticketId = id(data);
  await db().transaction(async tx => {
    const [ticket] = await tx.update(tickets).set({ status: 'resolved' }).where(and(eq(tickets.id, ticketId), eq(tickets.client_id, client.id))).returning();
    if (!ticket) throw new Error('Sem acesso.');
    await tx.insert(audit).values({ actor_id: user.id, action: 'ticket_closed', target_id: ticketId });
  });
  refresh();
}

export async function saveProfile(data: FormData) {
  const { client } = await requireClient();
  await db().update(clients).set({ name: text(data, 'name', 120) }).where(eq(clients.id, client.id));
  refresh();
}

export async function createPayment(data: FormData) {
  const user = await requireUser(true);
  const amount = text(data, 'amount', 12).replace(',', '.');
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(amount)) throw new Error('Valor inválido.');
  const [whole, fraction = ''] = amount.split('.');
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(cents) || cents <= 0 || cents > 100000000) throw new Error('Valor inválido.');

  const clientId = text(data, 'client', 36);
  if (!/^[0-9a-f-]{36}$/i.test(clientId)) throw new Error('Cliente inválido.');

  const requestId = text(data, 'request_id', 36);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestId)) throw new Error('Identificador inválido.');

  await db().transaction(async tx => {
    const [payment] = await tx.insert(payments).values({
      id: requestId,
      client_id: clientId,
      description: text(data, 'description', 240),
      amount_cents: cents,
    }).onConflictDoNothing({ target: payments.id }).returning();
    if (payment) await tx.insert(audit).values({ actor_id: user.id, action: 'manual_payment_created', target_id: payment.id });
  });
  refresh();
}

export async function reportPayment(data: FormData) {
  const { client, user } = await requireClient();
  const paymentId = id(data);
  await db().transaction(async tx => {
    const [row] = await tx.update(payments).set({
      status: 'awaiting_review',
      reported_at: new Date().toISOString(),
    }).where(and(eq(payments.id, paymentId), eq(payments.client_id, client.id), eq(payments.status, 'pending'))).returning();
    if (row) await tx.insert(audit).values({ actor_id: user.id, action: 'payment_reported_not_confirmed', target_id: paymentId });
  });
  refresh();
}

export async function confirmPayment(data: FormData) {
  const user = await requireUser(true);
  if (data.get('checked') !== 'on') throw new Error('Confirme a conferência do recebimento.');
  const paymentId = id(data);
  await db().transaction(async tx => {
    const [row] = await tx.update(payments).set({
      status: 'confirmed',
      confirmed_at: new Date().toISOString(),
      confirmed_by: user.id,
    }).where(and(eq(payments.id, paymentId), inArray(payments.status, ['pending', 'awaiting_review']))).returning();
    if (row) await tx.insert(audit).values({ actor_id: user.id, action: 'manual_pix_confirmed', target_id: paymentId });
  });
  refresh();
}
