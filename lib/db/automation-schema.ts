import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  date,
  uniqueIndex,
  index,
  check,
  foreignKey,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import {
  saasTenants,
  saasProfessionals,
  saasCustomers,
  saasServices,
  saasAppointments,
} from "./schema";
const stamp = () =>
  timestamp({ withTimezone: true, mode: "string" }).notNull().defaultNow();
export const professionalShifts = pgTable(
  "saas_professional_shifts",
  {
    id: uuid().primaryKey().defaultRandom(),
    tenant_id: uuid()
      .notNull()
      .references(() => saasTenants.id),
    professional_id: uuid()
      .notNull()
      .references(() => saasProfessionals.id),
    weekday: integer().notNull(),
    start_minute: integer().notNull(),
    end_minute: integer().notNull(),
    lunch_start: integer(),
    lunch_end: integer(),
    off: boolean().notNull().default(false),
  },
  (t) => [
    foreignKey({
      name: "saas_professional_shifts_professional_id_owner",
      columns: [t.professional_id, t.tenant_id],
      foreignColumns: [saasProfessionals.id, saasProfessionals.tenant_id],
    }),
    uniqueIndex("saas_shift_day").on(t.tenant_id, t.professional_id, t.weekday),
    check(
      "saas_shift_range",
      sql`${t.weekday} between 0 and 6 and ${t.start_minute} >= 0 and ${t.end_minute} <= 1440 and ${t.start_minute} < ${t.end_minute}`,
    ),
    check(
      "saas_shift_lunch",
      sql`(${t.lunch_start} is null and ${t.lunch_end} is null) or (${t.lunch_start} is not null and ${t.lunch_end} is not null and ${t.lunch_start} >= ${t.start_minute} and ${t.lunch_end} <= ${t.end_minute} and ${t.lunch_start} < ${t.lunch_end})`,
    ),
  ],
);
export const scheduleBlocks = pgTable(
  "saas_schedule_blocks",
  {
    id: uuid().primaryKey().defaultRandom(),
    tenant_id: uuid()
      .notNull()
      .references(() => saasTenants.id),
    professional_id: uuid().references(() => saasProfessionals.id),
    day: date().notNull(),
    start_minute: integer().notNull().default(0),
    end_minute: integer().notNull().default(1440),
    reason: text().notNull().default(""),
  },
  (t) => [
    foreignKey({
      name: "saas_schedule_blocks_professional_id_owner",
      columns: [t.professional_id, t.tenant_id],
      foreignColumns: [saasProfessionals.id, saasProfessionals.tenant_id],
    }),
    index("saas_block_day").on(t.tenant_id, t.day),
    check(
      "saas_block_range",
      sql`${t.start_minute} >= 0 and ${t.end_minute} <= 1440 and ${t.start_minute} < ${t.end_minute}`,
    ),
  ],
);
export const financialEntries = pgTable(
  "saas_financial_entries",
  {
    id: uuid().primaryKey().defaultRandom(),
    tenant_id: uuid()
      .notNull()
      .references(() => saasTenants.id),
    request_id: uuid().notNull(),
    direction: text().notNull(),
    description: text().notNull(),
    category: text().notNull(),
    amount_cents: integer().notNull(),
    currency: text().notNull(),
    day: date().notNull(),
    status: text().notNull().default("pending"),
    payment_method: text().notNull().default("manual"),
    notes: text().notNull().default(""),
    supplier: text().notNull().default(""),
    appointment_id: uuid().references(() => saasAppointments.id),
    actor_id: text().notNull(),
    created_at: stamp(),
  },
  (t) => [
    foreignKey({
      name: "saas_financial_entries_appointment_id_owner",
      columns: [t.appointment_id, t.tenant_id],
      foreignColumns: [saasAppointments.id, saasAppointments.tenant_id],
    }),
    uniqueIndex("saas_finance_request").on(t.tenant_id, t.request_id),
    index("saas_finance_day").on(t.tenant_id, t.day),
    check("saas_finance_amount", sql`${t.amount_cents} > 0`),
    check(
      "saas_finance_direction",
      sql`${t.direction} in ('income','expense')`,
    ),
    check(
      "saas_finance_status",
      sql`${t.status} in ('pending','settled','void')`,
    ),
  ],
);
export const marketingConsents = pgTable(
  "saas_marketing_consents",
  {
    id: uuid().primaryKey().defaultRandom(),
    tenant_id: uuid()
      .notNull()
      .references(() => saasTenants.id),
    customer_id: uuid()
      .notNull()
      .references(() => saasCustomers.id),
    given: boolean().notNull().default(false),
    evidence: text().notNull(),
    actor_id: text().notNull(),
    updated_at: stamp(),
  },
  (t) => [
    foreignKey({
      name: "saas_marketing_consents_customer_id_owner",
      columns: [t.customer_id, t.tenant_id],
      foreignColumns: [saasCustomers.id, saasCustomers.tenant_id],
    }),
    uniqueIndex("saas_customer_consent").on(t.tenant_id, t.customer_id),
  ],
);
export const waitlist = pgTable(
  "saas_waitlist",
  {
    id: uuid().primaryKey().defaultRandom(),
    tenant_id: uuid()
      .notNull()
      .references(() => saasTenants.id),
    customer_id: uuid()
      .notNull()
      .references(() => saasCustomers.id),
    service_id: uuid()
      .notNull()
      .references(() => saasServices.id),
    professional_id: uuid().references(() => saasProfessionals.id),
    day: date().notNull(),
    status: text().notNull().default("waiting"),
    appointment_id: uuid().references(() => saasAppointments.id),
    expires_at: timestamp({ withTimezone: true, mode: "string" }),
    created_at: stamp(),
  },
  (t) => [
    foreignKey({
      name: "saas_waitlist_customer_id_owner",
      columns: [t.customer_id, t.tenant_id],
      foreignColumns: [saasCustomers.id, saasCustomers.tenant_id],
    }),
    foreignKey({
      name: "saas_waitlist_service_id_owner",
      columns: [t.service_id, t.tenant_id],
      foreignColumns: [saasServices.id, saasServices.tenant_id],
    }),
    foreignKey({
      name: "saas_waitlist_professional_id_owner",
      columns: [t.professional_id, t.tenant_id],
      foreignColumns: [saasProfessionals.id, saasProfessionals.tenant_id],
    }),
    foreignKey({
      name: "saas_waitlist_appointment_id_owner",
      columns: [t.appointment_id, t.tenant_id],
      foreignColumns: [saasAppointments.id, saasAppointments.tenant_id],
    }),
    index("saas_waitlist_day").on(t.tenant_id, t.day),
    check(
      "saas_waitlist_status",
      sql`${t.status} in ('waiting','offered','confirmed','cancelled','expired')`,
    ),
  ],
);
export const operationalReports = pgTable(
  "saas_operational_reports",
  {
    id: uuid().primaryKey().defaultRandom(),
    tenant_id: uuid()
      .notNull()
      .references(() => saasTenants.id),
    day: date().notNull(),
    kind: text().notNull(),
    payload: text().notNull(),
    created_at: stamp(),
  },
  (t) => [
    uniqueIndex("saas_report_day_kind").on(t.tenant_id, t.day, t.kind),
    uniqueIndex("saas_reports_id_tenant").on(t.id, t.tenant_id),
    check("saas_report_kind", sql`${t.kind} in ('briefing','closing')`),
  ],
);

export const pushSubscriptions = pgTable(
  "saas_push_subscriptions",
  {
    id: uuid().primaryKey().defaultRandom(),
    tenant_id: uuid()
      .notNull()
      .references(() => saasTenants.id),
    user_id: text().notNull(),
    endpoint: text().notNull(),
    p256dh: text().notNull(),
    auth: text().notNull(),
    morning: boolean().notNull().default(false),
    evening: boolean().notNull().default(false),
    created_at: stamp(),
  },
  (t) => [
    uniqueIndex("saas_push_id_tenant").on(t.id, t.tenant_id),
    uniqueIndex("saas_push_device_user").on(t.tenant_id, t.user_id, t.endpoint),
    index("saas_push_tenant").on(t.tenant_id),
  ],
);
export const pushDeliveries = pgTable(
  "saas_push_deliveries",
  {
    id: uuid().primaryKey().defaultRandom(),
    tenant_id: uuid()
      .notNull()
      .references(() => saasTenants.id),
    report_id: uuid()
      .notNull()
      .references(() => operationalReports.id),
    subscription_id: uuid()
      .notNull()
      .references(() => pushSubscriptions.id),
    status: text().notNull().default("pending"),
    attempts: integer().notNull().default(0),
    sent_at: timestamp({ withTimezone: true, mode: "string" }),
  },
  (t) => [
    foreignKey({
      name: "saas_push_report_owner",
      columns: [t.report_id, t.tenant_id],
      foreignColumns: [operationalReports.id, operationalReports.tenant_id],
    }),
    foreignKey({
      name: "saas_push_subscription_owner",
      columns: [t.subscription_id, t.tenant_id],
      foreignColumns: [pushSubscriptions.id, pushSubscriptions.tenant_id],
    }),
    uniqueIndex("saas_push_report_device").on(t.report_id, t.subscription_id),
    check(
      "saas_push_delivery_status",
      sql`${t.status} in ('pending','sent','failed','expired')`,
    ),
  ],
);
