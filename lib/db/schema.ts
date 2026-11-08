import { pgTable, uuid, text, boolean, integer, timestamp, date, index, uniqueIndex, check, customType, serial } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const clients = pgTable('openpage_clients', {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  email: text().notNull(),
  country_code: text().notNull().default('BR'),
  preferred_locale: text().notNull().default('pt-br'),
  phone: text(),
  whatsapp_consent: boolean().notNull().default(false),
  whatsapp_consent_at: timestamp({ withTimezone: true }),
  enabled: boolean().notNull().default(true),
  user_id: text().unique(),
}, t => [uniqueIndex('openpage_client_email').on(t.email)]);

export const projects = pgTable('openpage_projects', {
  id: uuid().primaryKey().defaultRandom(),
  client_id: uuid().notNull().references(() => clients.id),
  name: text().notNull(),
  description: text().notNull().default(''),
  plan: text().notNull().default('Sob medida'),
  status: text().notNull().default('planned'),
  delivery_date: date(),
  preview_url: text(),
  updated_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  start_date: date(),
  special_delivery_included: boolean().notNull().default(false),
  special_delivery_status: text().notNull().default('not_started'),
  special_delivery_notes: text().notNull().default(''),
}, t => [index('openpage_project_client').on(t.client_id)]);

export const steps = pgTable('openpage_steps', {
  id: uuid().primaryKey().defaultRandom(),
  project_id: uuid().notNull().references(() => projects.id),
  position: integer().notNull(),
  name: text().notNull(),
  status: text().notNull().default('pending'),
}, t => [uniqueIndex('openpage_step_position').on(t.project_id, t.position)]);

export const updates = pgTable('openpage_updates', {
  id: uuid().primaryKey().defaultRandom(),
  project_id: uuid().notNull().references(() => projects.id),
  body: text().notNull(),
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  step_id: uuid().references(() => steps.id),
  link_url: text(),
});

export const audit = pgTable('openpage_audit', {
  id: uuid().primaryKey().defaultRandom(),
  actor_id: text().notNull(),
  action: text().notNull(),
  target_id: uuid().notNull(),
  created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const tickets = pgTable('openpage_tickets', {
  id: uuid().primaryKey().defaultRandom(),
  client_id: uuid().notNull().references(() => clients.id),
  subject: text().notNull(),
  body: text().notNull(),
  category: text().notNull(),
  status: text().notNull().default('open'),
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, t => [
  index('openpage_ticket_client').on(t.client_id),
  check('openpage_ticket_status', sql`${t.status} IN ('open','reviewing','in_progress','awaiting_reply','resolved')`),
  check('openpage_ticket_category', sql`${t.category} IN ('maintenance','fix','update','question')`),
]);

export const replies = pgTable('openpage_ticket_replies', {
  id: uuid().primaryKey().defaultRandom(),
  ticket_id: uuid().notNull().references(() => tickets.id),
  author_id: text().notNull(),
  body: text().notNull(),
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, t => [index('openpage_reply_ticket').on(t.ticket_id)]);

export const payments = pgTable('openpage_payments', {
  id: uuid().primaryKey().defaultRandom(),
  client_id: uuid().notNull().references(() => clients.id),
  description: text().notNull(),
  amount_cents: integer().notNull(),
  status: text().notNull().default('pending'),
  due_date: date(),
  reported_at: timestamp({ withTimezone: true, mode: 'string' }),
  confirmed_at: timestamp({ withTimezone: true, mode: 'string' }),
  confirmed_by: text(),
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, t => [
  index('openpage_payment_client').on(t.client_id),
  check('openpage_payment_amount', sql`${t.amount_cents} > 0`),
  check('openpage_payment_status', sql`${t.status} IN ('pending','awaiting_review','confirmed')`),
  check('openpage_payment_confirmation', sql`${t.status} <> 'confirmed' OR (${t.confirmed_at} IS NOT NULL AND ${t.confirmed_by} IS NOT NULL)`),
]);

export const invitations = pgTable('openpage_invitations', {
  id: uuid().primaryKey().defaultRandom(),
  client_id: uuid().notNull().references(() => clients.id),
  token_hash: text().notNull().unique(),
  expires_at: timestamp({ withTimezone: true }).notNull(),
  accepted_at: timestamp({ withTimezone: true }),
  status: text().notNull().default('pending'),
  created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
  sent_at: timestamp({ withTimezone: true }),
  delivery_error: text(),
  whatsapp_opened_at: timestamp({ withTimezone: true }),
  whatsapp_confirmed_at: timestamp({ withTimezone: true }),
});

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType() { return 'bytea'; } });

export const documents = pgTable('openpage_documents', {
  id: uuid().primaryKey().defaultRandom(),
  client_id: uuid().notNull().references(() => clients.id),
  project_id: uuid().references(() => projects.id),
  title: text().notNull(),
  category: text().notNull(),
  description: text().notNull().default(''),
  filename: text().notNull(),
  mime: text().notNull(),
  size: integer().notNull(),
  content: bytea().notNull(),
  uploaded_by: text().notNull(),
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  removed_at: timestamp({ withTimezone: true }),
}, t => [
  index('openpage_document_client').on(t.client_id),
  check('openpage_document_size', sql`${t.size} > 0 AND ${t.size} <= 2097152`),
]);

export const conversations = pgTable('openpage_conversations', {
  id: uuid().primaryKey().defaultRandom(),
  client_id: uuid().notNull().unique().references(() => clients.id),
  status: text().notNull().default('ai_active'),
  owner_read_sequence: integer().notNull().default(0),
  updated_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, t => [check('openpage_chat_status', sql`${t.status} IN ('ai_active','waiting_for_owner','owner_active','resolved')`)]);

export const messages = pgTable('openpage_messages', {
  id: uuid().primaryKey().defaultRandom(),
  conversation_id: uuid().notNull().references(() => conversations.id),
  author: text().notNull(),
  body: text().notNull(),
  sequence: serial().notNull(),
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, t => [
  index('openpage_message_thread').on(t.conversation_id, t.created_at),
  check('openpage_message_author', sql`${t.author} IN ('client','assistant','owner')`),
]);
