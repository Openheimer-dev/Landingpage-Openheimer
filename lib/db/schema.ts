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
  website_url: text(),
  website_status: text().notNull().default('building'),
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


// ============================================================================
// SAAS FACTORY MULTI-NICHO (Barbearia, Cafeteria, Restaurante, Dentista, Clínica, Loja de Roupas)
// ============================================================================

export const saasTenants = pgTable('saas_tenants', {
  id: uuid().primaryKey().defaultRandom(),
  client_id: uuid().notNull().references(() => clients.id),
  project_id: uuid().references(() => projects.id),
  slug: text().notNull().unique(),
  business_type: text().notNull(), // barbershop, coffee_shop, restaurant, dentist, clinic, clothing_store
  trade_name: text().notNull(),
  tagline: text().notNull().default(''),
  logo_url: text(),
  brand_theme: text().notNull().default('{"primary":"#14263D","secondary":"#2A4365","accent":"#E8D8BE","surface":"#0F1D2E","text":"#FFFFFF"}'),
  country_code: text().notNull().default('BR'),
  timezone: text().notNull().default('America/Sao_Paulo'),
  locale: text().notNull().default('pt-br'),
  currency: text().notNull().default('BRL'),
  phone: text(),
  email: text(),
  address: text(),
  status: text().notNull().default('building'), // draft, building, testing, active, paused, suspended, archived
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  updated_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  activated_at: timestamp({ withTimezone: true, mode: 'string' }),
}, t => [
  index('saas_tenant_client').on(t.client_id),
  index('saas_tenant_status').on(t.status),
  check('saas_tenant_status_check', sql`${t.status} IN ('draft','building','testing','active','paused','suspended','archived')`),
  check('saas_tenant_type_check', sql`${t.business_type} IN ('barbershop','coffee_shop','restaurant','dentist','clinic','clothing_store')`),
]);

export const saasMemberships = pgTable('saas_memberships', {
  id: uuid().primaryKey().defaultRandom(),
  tenant_id: uuid().notNull().references(() => saasTenants.id),
  user_id: text().notNull(), // Neon Auth user_id
  client_id: uuid().references(() => clients.id),
  role: text().notNull().default('owner'), // owner, manager, staff
  status: text().notNull().default('active'), // active, invited, suspended, revoked
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, t => [
  uniqueIndex('saas_membership_tenant_user').on(t.tenant_id, t.user_id),
  index('saas_membership_user').on(t.user_id),
]);

export const saasModules = pgTable('saas_modules', {
  id: uuid().primaryKey().defaultRandom(),
  tenant_id: uuid().notNull().references(() => saasTenants.id),
  module_key: text().notNull(), // scheduling, catalog, orders, staff, tables, variants, customers, analytics
  enabled: boolean().notNull().default(true),
  config: text().notNull().default('{}'),
}, t => [
  uniqueIndex('saas_module_tenant_key').on(t.tenant_id, t.module_key),
  index('saas_module_tenant').on(t.tenant_id),
]);

export const saasServices = pgTable('saas_services', {
  id: uuid().primaryKey().defaultRandom(),
  tenant_id: uuid().notNull().references(() => saasTenants.id),
  name: text().notNull(),
  description: text().notNull().default(''),
  price_cents: integer().notNull().default(0),
  duration_minutes: integer().notNull().default(30),
  buffer_minutes: integer().notNull().default(0),
  category: text().notNull().default('Geral'),
  active: boolean().notNull().default(true),
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, t => [
  index('saas_service_tenant').on(t.tenant_id),
  uniqueIndex('saas_services_id_tenant').on(t.id,t.tenant_id),
]);

export const saasProfessionals = pgTable('saas_professionals', {
  id: uuid().primaryKey().defaultRandom(),
  tenant_id: uuid().notNull().references(() => saasTenants.id),
  name: text().notNull(),
  role_title: text().notNull(), // Barbeiro, Dentista, Médico, etc.
  email: text(),
  phone: text(),
  photo_url: text(),
  specialties: text().notNull().default(''),
  active: boolean().notNull().default(true),
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, t => [
  index('saas_prof_tenant').on(t.tenant_id),
  uniqueIndex('saas_professionals_id_tenant').on(t.id,t.tenant_id),
]);

export const saasAppointments = pgTable('saas_appointments', {
  id: uuid().primaryKey().defaultRandom(),
  tenant_id: uuid().notNull().references(() => saasTenants.id),
  professional_id: uuid().references(() => saasProfessionals.id),
  service_id: uuid().references(() => saasServices.id),
  customer_name: text().notNull(),
  customer_phone: text().notNull(),
  customer_email: text(),
  scheduled_at: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
  duration_minutes: integer().notNull().default(30),
  buffer_minutes: integer().notNull().default(0),
  hold_expires_at: timestamp({ withTimezone: true, mode: 'string' }),
  total_price_cents: integer().notNull().default(0),
  status: text().notNull().default('confirmed'), // pending, confirmed, completed, cancelled, no_show
  notes: text().notNull().default(''),
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, t => [
  index('saas_appt_tenant').on(t.tenant_id, t.scheduled_at),
  index('saas_appt_prof').on(t.professional_id),
  uniqueIndex('saas_appointments_id_tenant').on(t.id,t.tenant_id),
]);

export const saasProducts = pgTable('saas_products', {
  id: uuid().primaryKey().defaultRandom(),
  tenant_id: uuid().notNull().references(() => saasTenants.id),
  name: text().notNull(),
  description: text().notNull().default(''),
  category: text().notNull(),
  price_cents: integer().notNull().default(0),
  sku: text().notNull().default(''),
  image_url: text(),
  is_available: boolean().notNull().default(true),
  options_json: text().notNull().default('[]'),
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, t => [
  index('saas_product_tenant').on(t.tenant_id, t.category),
]);

export const saasVariants = pgTable('saas_variants', {
  id: uuid().primaryKey().defaultRandom(),
  tenant_id: uuid().notNull().references(() => saasTenants.id),
  product_id: uuid().notNull().references(() => saasProducts.id),
  variant_type: text().notNull().default('size_color'), // size, color, size_color, portion
  name: text().notNull(),
  sku: text().notNull().default(''),
  price_delta_cents: integer().notNull().default(0),
  stock_quantity: integer().notNull().default(0),
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, t => [
  index('saas_variant_product').on(t.product_id),
  index('saas_variant_tenant').on(t.tenant_id),
]);

export const saasOrders = pgTable('saas_orders', {
  id: uuid().primaryKey().defaultRandom(),
  tenant_id: uuid().notNull().references(() => saasTenants.id),
  order_number: serial().notNull(),
  customer_name: text().notNull(),
  customer_phone: text().notNull(),
  order_type: text().notNull().default('takeout'), // takeout, dine_in, whatsapp, delivery
  table_number: text(),
  status: text().notNull().default('received'), // received, preparing, ready, completed, cancelled
  items_json: text().notNull().default('[]'),
  total_cents: integer().notNull().default(0),
  payment_method: text().notNull().default('pix'),
  notes: text().notNull().default(''),
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  updated_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, t => [
  index('saas_order_tenant').on(t.tenant_id, t.status),
  index('saas_order_created').on(t.tenant_id, t.created_at),
]);

export const saasCustomers = pgTable('saas_customers', {
  id: uuid().primaryKey().defaultRandom(),
  tenant_id: uuid().notNull().references(() => saasTenants.id),
  name: text().notNull(),
  phone: text(),
  email: text(),
  notes: text().notNull().default(''),
  total_orders_or_appointments: integer().notNull().default(0),
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, t => [
  index('saas_customer_tenant').on(t.tenant_id),
  uniqueIndex('saas_customers_id_tenant').on(t.id,t.tenant_id),
]);

export const saasOperatingHours = pgTable('saas_operating_hours', {
  id: uuid().primaryKey().defaultRandom(),
  tenant_id: uuid().notNull().references(() => saasTenants.id),
  day_of_week: integer().notNull(), // 0 = Domingo, 1 = Segunda, ... 6 = Sábado
  open_time: text().notNull().default('09:00'),
  close_time: text().notNull().default('19:00'),
  is_closed: boolean().notNull().default(false),
}, t => [
  uniqueIndex('saas_hours_tenant_day').on(t.tenant_id, t.day_of_week),
]);

export const saasAudit = pgTable('saas_audit', {
  id: uuid().primaryKey().defaultRandom(),
  tenant_id: uuid().notNull().references(() => saasTenants.id),
  actor_id: text().notNull(),
  action: text().notNull(),
  details: text().notNull().default(''),
  created_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, t => [
  index('saas_audit_tenant').on(t.tenant_id, t.created_at),
]);

export const saasNotificationStates = pgTable('saas_notification_states', {
  id: uuid().primaryKey().defaultRandom(),
  tenant_id: uuid().notNull().references(() => saasTenants.id),
  user_id: text().notNull(),
  event_key: text().notNull(),
  read_at: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow(),
}, t => [
  uniqueIndex('saas_notification_read_once').on(t.tenant_id, t.user_id, t.event_key),
  index('saas_notification_state_user').on(t.tenant_id, t.user_id),
]);

export const saasNotificationPreferences = pgTable('saas_notification_preferences', {
  id: uuid().primaryKey().defaultRandom(),
  tenant_id: uuid().notNull().references(() => saasTenants.id),
  user_id: text().notNull(),
  category: text().notNull(),
  enabled: boolean().notNull().default(true),
}, t => [
  uniqueIndex('saas_notification_preference_once').on(t.tenant_id, t.user_id, t.category),
  check('saas_notification_preference_category', sql`${t.category} in ('operations','insights','reports')`),
]);
