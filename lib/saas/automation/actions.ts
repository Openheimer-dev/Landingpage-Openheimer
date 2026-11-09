"use server";
import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth/server";
import {
  saasAudit,
  saasTenants,
  saasProfessionals,
  saasServices,
  saasCustomers,
  saasAppointments,
  saasOperatingHours,
  saasModules,
} from "@/lib/db/schema";
import {
  professionalShifts,
  scheduleBlocks,
  financialEntries,
  marketingConsents,
  waitlist,
} from "@/lib/db/automation-schema";
import { loadAutomationData } from "./queries";
import { generateOperationalReport } from "./reports";
import { verifyTenantAccess } from "../service";
import { availability, validDay, wallInstant, minuteOf } from "./engine";
import { type AutomationSettings, type AutomationData } from "./types";
function id(value: string) {
  if (
    !/^[\da-f]{8}-[\da-f]{4}-[1-5][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(
      value,
    )
  )
    throw new Error("Invalid identifier");
  return value;
}
function text(value: string, max = 200) {
  if (typeof value !== "string" || value.length > max)
    throw new Error("Invalid text");
  return value.trim();
}
function integer(value: number, min: number, max: number) {
  if (!Number.isInteger(value) || value < min || value > max)
    throw new Error("Invalid number");
  return value;
}
function day(value: string) {
  if (!validDay(value)) throw new Error("Invalid date");
  return value;
}
async function guard(tenantId: string, manager = false) {
  id(tenantId);
  const access = await verifyTenantAccess(tenantId);
  if (access.role !== "admin" && access.tenant.status !== "active")
    throw new Error("Business is not active");
  if (manager && access.role === "staff")
    throw new Error("Manager access required");
  const actor = await currentUser();
  if (!actor) throw new Error("Authentication required");
  return { ...access, actor: actor.id };
}
function refreshed() {
  revalidatePath("/cliente/saas");
}
export async function getAutomationData(
  tenantId: string,
  date?: string,
): Promise<AutomationData> {
  const { tenant } = await guard(tenantId);
  return loadAutomationData(tenant, date);
}
export async function saveAutomationSettings(
  input: AutomationSettings & { tenantId: string },
) {
  const { actor } = await guard(input.tenantId, true);
  const settings: AutomationSettings = {
    dailyGoalCents: integer(input.dailyGoalCents, 0, 100000000),
    lowOccupancyPercent: integer(input.lowOccupancyPercent, 0, 100),
    depositPercent: integer(input.depositPercent, 0, 100),
    cancelHours: integer(input.cancelHours, 0, 720),
    reportsEnabled: input.reportsEnabled === true,
    briefingTime: text(input.briefingTime, 5),
    closingTime: text(input.closingTime, 5),
  };
  minuteOf(settings.briefingTime);
  minuteOf(settings.closingTime);
  await db().transaction(async (tx) => {
    await tx
      .insert(saasModules)
      .values({
        tenant_id: input.tenantId,
        module_key: "operational_automation",
        enabled: true,
        config: JSON.stringify(settings),
      })
      .onConflictDoUpdate({
        target: [saasModules.tenant_id, saasModules.module_key],
        set: { config: JSON.stringify(settings) },
      });
    await tx.insert(saasAudit).values({
      tenant_id: input.tenantId,
      actor_id: actor,
      action: "automation_settings_updated",
    });
  });
  refreshed();
}
export async function saveProfessionalShift(input: {
  tenantId: string;
  professionalId: string;
  weekday: number;
  start: number;
  end: number;
  lunchStart: number | null;
  lunchEnd: number | null;
  off: boolean;
}) {
  await guard(input.tenantId, true);
  id(input.professionalId);
  integer(input.weekday, 0, 6);
  integer(input.start, 0, 1439);
  integer(input.end, 1, 1440);
  if (input.start >= input.end) throw new Error("Shift must end after start");
  if ((input.lunchStart == null) !== (input.lunchEnd == null))
    throw new Error("Incomplete lunch interval");
  if (input.lunchStart != null && input.lunchEnd != null) {
    integer(input.lunchStart, input.start, input.end);
    integer(input.lunchEnd, input.lunchStart + 1, input.end);
  }
  await db().transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${input.tenantId},0))`,
    );
    const [prof] = await tx
      .select()
      .from(saasProfessionals)
      .where(
        and(
          eq(saasProfessionals.id, input.professionalId),
          eq(saasProfessionals.tenant_id, input.tenantId),
        ),
      )
      .limit(1);
    if (!prof) throw new Error("Professional not found");
    const values = {
      tenant_id: input.tenantId,
      professional_id: input.professionalId,
      weekday: input.weekday,
      start_minute: input.start,
      end_minute: input.end,
      lunch_start: input.lunchStart,
      lunch_end: input.lunchEnd,
      off: input.off === true,
    };
    await tx
      .insert(professionalShifts)
      .values(values)
      .onConflictDoUpdate({
        target: [
          professionalShifts.tenant_id,
          professionalShifts.professional_id,
          professionalShifts.weekday,
        ],
        set: values,
      });
  });
  refreshed();
}
export async function saveBusinessHours(input: {
  tenantId: string;
  weekday: number;
  open: string;
  close: string;
  closed: boolean;
}) {
  await guard(input.tenantId, true);
  integer(input.weekday, 0, 6);
  if (minuteOf(input.open) >= minuteOf(input.close))
    throw new Error("Invalid opening hours");
  await db().transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${input.tenantId},0))`,
    );
    const v = {
      tenant_id: input.tenantId,
      day_of_week: input.weekday,
      open_time: input.open,
      close_time: input.close,
      is_closed: input.closed === true,
    };
    await tx
      .insert(saasOperatingHours)
      .values(v)
      .onConflictDoUpdate({
        target: [saasOperatingHours.tenant_id, saasOperatingHours.day_of_week],
        set: v,
      });
  });
  refreshed();
}
export async function saveScheduleBlock(input: {
  tenantId: string;
  professionalId?: string;
  day: string;
  start: number;
  end: number;
  reason: string;
  removeId?: string;
}) {
  const { actor } = await guard(input.tenantId, true);
  day(input.day);
  integer(input.start, 0, 1439);
  integer(input.end, input.start + 1, 1440);
  await db().transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${input.tenantId},0))`,
    );
    if (input.removeId) {
      await tx
        .delete(scheduleBlocks)
        .where(
          and(
            eq(scheduleBlocks.id, id(input.removeId)),
            eq(scheduleBlocks.tenant_id, input.tenantId),
          ),
        );
    } else {
      if (input.professionalId) {
        const [p] = await tx
          .select()
          .from(saasProfessionals)
          .where(
            and(
              eq(saasProfessionals.id, id(input.professionalId)),
              eq(saasProfessionals.tenant_id, input.tenantId),
            ),
          )
          .limit(1);
        if (!p) throw new Error("Professional not found");
      }
      await tx.insert(scheduleBlocks).values({
        tenant_id: input.tenantId,
        professional_id: input.professionalId || null,
        day: input.day,
        start_minute: input.start,
        end_minute: input.end,
        reason: text(input.reason),
      });
    }
    await tx.insert(saasAudit).values({
      tenant_id: input.tenantId,
      actor_id: actor,
      action: input.removeId
        ? "schedule_block_removed"
        : "schedule_block_created",
    });
  });
  refreshed();
}
export async function saveFinancialEntry(input: {
  tenantId: string;
  requestId: string;
  direction: string;
  description: string;
  category: string;
  amountCents: number;
  day: string;
  status: string;
  method: string;
  notes: string;
  supplier: string;
  appointmentId?: string;
}) {
  const { tenant, actor } = await guard(input.tenantId, true);
  id(input.requestId);
  day(input.day);
  integer(input.amountCents, 1, 99999999);
  if (
    !["income", "expense"].includes(input.direction) ||
    !["pending", "settled"].includes(input.status)
  )
    throw new Error("Invalid financial entry");
  const description = text(input.description),
    category = text(input.category, 60);
  if (description.length < 2 || category.length < 2)
    throw new Error("Description and category required");
  const values = {
    tenant_id: input.tenantId,
    request_id: input.requestId,
    direction: input.direction,
    description,
    category,
    amount_cents: input.amountCents,
    currency: tenant.currency,
    day: input.day,
    status: input.status,
    payment_method: text(input.method, 40),
    notes: text(input.notes, 500),
    supplier: text(input.supplier, 120),
    appointment_id: input.appointmentId ? id(input.appointmentId) : null,
    actor_id: actor,
  };
  await db().transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${input.tenantId},0))`,
    );
    const [currencyTenant] = await tx
      .select({ currency: saasTenants.currency })
      .from(saasTenants)
      .where(eq(saasTenants.id, input.tenantId));
    if (!currencyTenant) throw new Error("Tenant not found");
    values.currency = currencyTenant.currency;

    if (input.appointmentId) {
      const [a] = await tx
        .select()
        .from(saasAppointments)
        .where(
          and(
            eq(saasAppointments.id, id(input.appointmentId)),
            eq(saasAppointments.tenant_id, input.tenantId),
          ),
        )
        .limit(1);
      if (!a) throw new Error("Appointment not found");
    }
    const inserted = await tx
      .insert(financialEntries)
      .values(values)
      .onConflictDoNothing({
        target: [financialEntries.tenant_id, financialEntries.request_id],
      })
      .returning();
    if (inserted.length)
      await tx.insert(saasAudit).values({
        tenant_id: input.tenantId,
        actor_id: actor,
        action: "manual_financial_entry",
        details: inserted[0].id,
      });
    else {
      const [old] = await tx
        .select()
        .from(financialEntries)
        .where(
          and(
            eq(financialEntries.tenant_id, input.tenantId),
            eq(financialEntries.request_id, input.requestId),
          ),
        );
      if (
        old.amount_cents !== values.amount_cents ||
        old.description !== description ||
        old.direction !== values.direction ||
        old.day !== values.day ||
        old.category !== values.category ||
        old.currency !== values.currency ||
        old.payment_method !== values.payment_method ||
        old.notes !== values.notes ||
        old.supplier !== values.supplier ||
        old.appointment_id !== values.appointment_id
      )
        throw new Error("Idempotency key already used with different data");
    }
  });
  refreshed();
}
export async function setFinancialEntryStatus(input: {
  tenantId: string;
  entryId: string;
  status: "settled" | "void";
}) {
  const { actor } = await guard(input.tenantId, true);
  id(input.entryId);
  if (!["settled", "void"].includes(input.status))
    throw new Error("Invalid status");
  await db().transaction(async (tx) => {
    const updated = await tx
      .update(financialEntries)
      .set({ status: input.status })
      .where(
        and(
          eq(financialEntries.id, input.entryId),
          eq(financialEntries.tenant_id, input.tenantId),
          eq(financialEntries.status, "pending"),
        ),
      )
      .returning();
    if (!updated.length) throw new Error("Pending entry not found");
    await tx.insert(saasAudit).values({
      tenant_id: input.tenantId,
      actor_id: actor,
      action: "financial_entry_status",
      details: `${input.entryId}:${input.status}`,
    });
  });
  refreshed();
}
export async function saveMarketingConsent(input: {
  tenantId: string;
  customerId: string;
  given: boolean;
  evidence: string;
}) {
  const { actor } = await guard(input.tenantId, true);
  id(input.customerId);
  const evidence = text(input.evidence, 500);
  if (evidence.length < 5)
    throw new Error("Record consent evidence or revocation reason");
  await db().transaction(async (tx) => {
    const [c] = await tx
      .select()
      .from(saasCustomers)
      .where(
        and(
          eq(saasCustomers.id, input.customerId),
          eq(saasCustomers.tenant_id, input.tenantId),
        ),
      )
      .limit(1);
    if (!c) throw new Error("Customer not found");
    const v = {
      tenant_id: input.tenantId,
      customer_id: input.customerId,
      given: input.given === true,
      evidence,
      actor_id: actor,
      updated_at: new Date().toISOString(),
    };
    await tx
      .insert(marketingConsents)
      .values(v)
      .onConflictDoUpdate({
        target: [marketingConsents.tenant_id, marketingConsents.customer_id],
        set: v,
      });
    await tx.insert(saasAudit).values({
      tenant_id: input.tenantId,
      actor_id: actor,
      action: input.given
        ? "marketing_consent_recorded"
        : "marketing_consent_revoked",
      details: input.customerId,
    });
  });
  refreshed();
}
export async function addToWaitlist(input: {
  tenantId: string;
  customerId: string;
  serviceId: string;
  professionalId?: string;
  day: string;
}) {
  await guard(input.tenantId);
  id(input.customerId);
  id(input.serviceId);
  day(input.day);
  // Composite foreign keys also enforce ownership at the database boundary.
  await db()
    .insert(waitlist)
    .values({
      tenant_id: input.tenantId,
      customer_id: input.customerId,
      service_id: input.serviceId,
      professional_id: input.professionalId ? id(input.professionalId) : null,
      day: input.day,
    });
  refreshed();
}
export async function cancelWaitlist(input: {
  tenantId: string;
  entryId: string;
}) {
  await guard(input.tenantId);
  id(input.entryId);
  await db().transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${input.tenantId},0))`,
    );
    const [entry] = await tx
      .select()
      .from(waitlist)
      .where(
        and(
          eq(waitlist.id, input.entryId),
          eq(waitlist.tenant_id, input.tenantId),
        ),
      )
      .for("update");
    if (!entry || entry.status === "confirmed")
      throw new Error("Entry not cancellable");
    if (entry.appointment_id)
      await tx
        .update(saasAppointments)
        .set({ status: "cancelled" })
        .where(
          and(
            eq(saasAppointments.id, entry.appointment_id),
            eq(saasAppointments.tenant_id, input.tenantId),
            eq(saasAppointments.status, "pending"),
          ),
        );
    await tx
      .update(waitlist)
      .set({ status: "cancelled" })
      .where(eq(waitlist.id, entry.id));
  });
  refreshed();
}
export async function offerWaitlist(input: {
  tenantId: string;
  entryId: string;
  professionalId: string;
  time: string;
}) {
  const { tenant } = await guard(input.tenantId);
  id(input.entryId);
  id(input.professionalId);
  const minute = minuteOf(input.time);
  await db().transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${input.tenantId},0))`,
    );
    const [entry] = await tx
      .select()
      .from(waitlist)
      .where(
        and(
          eq(waitlist.id, input.entryId),
          eq(waitlist.tenant_id, input.tenantId),
        ),
      )
      .for("update");
    if (!entry || ["confirmed", "cancelled"].includes(entry.status))
      throw new Error("Entry not available");
    if (
      entry.status === "offered" &&
      entry.expires_at &&
      Date.parse(entry.expires_at) > Date.now()
    )
      throw new Error("Offer is still active");
    if (entry.professional_id && entry.professional_id !== input.professionalId)
      throw new Error("Different preferred professional");
    const [service] = await tx
      .select()
      .from(saasServices)
      .where(
        and(
          eq(saasServices.id, entry.service_id),
          eq(saasServices.tenant_id, input.tenantId),
          eq(saasServices.active, true),
        ),
      );
    const [customer] = await tx
      .select()
      .from(saasCustomers)
      .where(
        and(
          eq(saasCustomers.id, entry.customer_id),
          eq(saasCustomers.tenant_id, input.tenantId),
        ),
      );
    const [prof] = await tx
      .select()
      .from(saasProfessionals)
      .where(
        and(
          eq(saasProfessionals.id, input.professionalId),
          eq(saasProfessionals.tenant_id, input.tenantId),
          eq(saasProfessionals.active, true),
        ),
      );
    if (!service || !customer || !prof)
      throw new Error("Active service, customer and professional required");
    const [shifts, blocks, hours, bookings] = await Promise.all([
      tx
        .select()
        .from(professionalShifts)
        .where(eq(professionalShifts.tenant_id, input.tenantId)),
      tx
        .select()
        .from(scheduleBlocks)
        .where(
          and(
            eq(scheduleBlocks.tenant_id, input.tenantId),
            eq(scheduleBlocks.day, entry.day),
          ),
        ),
      tx
        .select()
        .from(saasOperatingHours)
        .where(eq(saasOperatingHours.tenant_id, input.tenantId)),
      tx
        .select()
        .from(saasAppointments)
        .where(
          and(
            eq(saasAppointments.tenant_id, input.tenantId),
            eq(saasAppointments.professional_id, input.professionalId),
          ),
        ),
    ]);
    const start = wallInstant(entry.day, minute, tenant.timezone),
      end = start + (service.duration_minutes + service.buffer_minutes) * 60000;
    const slots = availability({
      day: entry.day,
      zone: tenant.timezone,
      professionalId: prof.id,
      shifts,
      blocks,
      hours,
      bookings,
    });
    if (
      start <= Date.now() ||
      !slots.free.some((s) => s.start <= start && s.end >= end)
    )
      throw new Error("Slot unavailable");
    const expiry = new Date(Date.now() + 15 * 60000).toISOString();
    const [appointment] = await tx
      .insert(saasAppointments)
      .values({
        tenant_id: input.tenantId,
        professional_id: prof.id,
        service_id: service.id,
        customer_name: customer.name,
        customer_phone: customer.phone || "",
        customer_email: customer.email,
        scheduled_at: new Date(start).toISOString(),
        duration_minutes: service.duration_minutes,
        buffer_minutes: service.buffer_minutes,
        total_price_cents: service.price_cents,
        status: "pending",
        hold_expires_at: expiry,
        notes: "Waitlist offer — manual confirmation",
      })
      .returning();
    await tx
      .update(waitlist)
      .set({
        status: "offered",
        appointment_id: appointment.id,
        expires_at: expiry,
      })
      .where(eq(waitlist.id, entry.id));
  });
  refreshed();
}
export async function confirmWaitlist(input: {
  tenantId: string;
  entryId: string;
}) {
  await guard(input.tenantId);
  id(input.entryId);
  await db().transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${input.tenantId},0))`,
    );
    const [entry] = await tx
      .select()
      .from(waitlist)
      .where(
        and(
          eq(waitlist.id, input.entryId),
          eq(waitlist.tenant_id, input.tenantId),
        ),
      )
      .for("update");
    if (
      !entry ||
      entry.status !== "offered" ||
      !entry.appointment_id ||
      !entry.expires_at ||
      Date.parse(entry.expires_at) <= Date.now()
    )
      throw new Error("Offer expired");
    const updated = await tx
      .update(saasAppointments)
      .set({ status: "confirmed", hold_expires_at: null })
      .where(
        and(
          eq(saasAppointments.id, entry.appointment_id),
          eq(saasAppointments.tenant_id, input.tenantId),
          eq(saasAppointments.status, "pending"),
        ),
      )
      .returning();
    if (!updated.length) throw new Error("Reservation unavailable");
    await tx
      .update(waitlist)
      .set({ status: "confirmed" })
      .where(eq(waitlist.id, entry.id));
  });
  refreshed();
}
export async function saveOperationalReport(input: {
  tenantId: string;
  day: string;
  kind: "briefing" | "closing";
}) {
  const { tenant } = await guard(input.tenantId, true);
  day(input.day);
  if (!["briefing", "closing"].includes(input.kind))
    throw new Error("Invalid report kind");
  const result = await generateOperationalReport(tenant, input);
  refreshed();
  return result;
}
