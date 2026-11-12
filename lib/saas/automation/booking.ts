import "server-only";
import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  saasAppointments,
  saasOperatingHours,
  saasProfessionals,
  saasServices,
  saasTenants,
} from "@/lib/db/schema";
import { professionalShifts, scheduleBlocks } from "@/lib/db/automation-schema";
import { availability, dayInZone, wallInstant, minuteOf } from "./engine";
type Tx = Parameters<Parameters<ReturnType<typeof db>["transaction"]>[0]>[0];
export function appointmentInstant(value: string, zone: string) {
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))
    return wallInstant(value.slice(0, 10), minuteOf(value.slice(11)), zone);
  if (
    !/(Z|[+-]\d{2}:\d{2})$/.test(value) ||
    !Number.isFinite(Date.parse(value))
  )
    throw new Error("Appointment must include a timezone");
  return Date.parse(value);
}
export async function assertSlot(
  tx: Tx,
  tenant: typeof saasTenants.$inferSelect,
  professionalId: string,
  start: number,
  duration: number,
  excludeId?: string,
) {
  const day = dayInZone(start, tenant.timezone);
  const [[professional], shifts, blocks, hours, bookings] = await Promise.all([
    tx
      .select()
      .from(saasProfessionals)
      .where(
        and(
          eq(saasProfessionals.id, professionalId),
          eq(saasProfessionals.tenant_id, tenant.id),
          eq(saasProfessionals.active, true),
        ),
      )
      .limit(1),
    tx
      .select()
      .from(professionalShifts)
      .where(eq(professionalShifts.tenant_id, tenant.id)),
    tx
      .select()
      .from(scheduleBlocks)
      .where(
        and(
          eq(scheduleBlocks.tenant_id, tenant.id),
          eq(scheduleBlocks.day, day),
        ),
      ),
    tx
      .select()
      .from(saasOperatingHours)
      .where(eq(saasOperatingHours.tenant_id, tenant.id)),
    tx
      .select()
      .from(saasAppointments)
      .where(
        and(
          eq(saasAppointments.tenant_id, tenant.id),
          eq(saasAppointments.professional_id, professionalId),
        ),
      ),
  ]);
  if (!professional) throw new Error("Active professional required");
  const slots = availability({
    day,
    zone: tenant.timezone,
    professionalId,
    shifts,
    blocks,
    hours,
    bookings: bookings.filter((b) => b.id !== excludeId),
  });
  if (!slots.configured)
    throw new Error("Configure business opening hours before booking");
  if (
    !slots.free.some(
      (s) => s.start <= start && s.end >= start + duration * 60000,
    )
  )
    throw new Error(
      "Slot unavailable: outside opening hours, break, absence or overlapping appointment",
    );
}
export async function reserveAppointment(input: {
  tenant: typeof saasTenants.$inferSelect;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  professionalId?: string;
  scheduledAt: string;
  notes: string;
  idempotencyId?: string;
}) {
  const { tenant } = input;
  return db().transaction(async (tx) => {
    // Same lock is used by waitlist, shifts, absences and status transitions.
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${tenant.id},0))`,
    );
    const bookingId = input.idempotencyId || randomUUID();
    if (input.idempotencyId) {
      const [existing] = await tx.select().from(saasAppointments).where(and(
        eq(saasAppointments.id, bookingId), eq(saasAppointments.tenant_id, tenant.id),
      )).limit(1);
      if (existing) {
        if (existing.customer_phone !== input.customerPhone.trim() ||
            existing.service_id !== input.serviceId ||
            Date.parse(existing.scheduled_at) !== appointmentInstant(input.scheduledAt, tenant.timezone))
          throw new Error("Idempotency key reused with different booking");
        return { id: existing.id, status: existing.status };
      }
    }
    const [service] = await tx
      .select()
      .from(saasServices)
      .where(
        and(
          eq(saasServices.id, input.serviceId),
          eq(saasServices.tenant_id, tenant.id),
          eq(saasServices.active, true),
        ),
      )
      .limit(1);
    if (!service) throw new Error("Active service required");
    const start = appointmentInstant(input.scheduledAt, tenant.timezone);
    if (start <= Date.now()) throw new Error("Choose a future appointment");
    // Automatically assign an available professional when the form says "any".
    const profs = await tx
      .select()
      .from(saasProfessionals)
      .where(
        and(
          eq(saasProfessionals.tenant_id, tenant.id),
          eq(saasProfessionals.active, true),
          input.professionalId
            ? eq(saasProfessionals.id, input.professionalId)
            : sql`true`,
        ),
      );
    let professionalId: string | undefined;
    for (const prof of profs) {
      try {
        await assertSlot(
          tx,
          tenant,
          prof.id,
          start,
          service.duration_minutes + service.buffer_minutes,
        );
        professionalId = prof.id;
        break;
      } catch (error) {
        if (profs.length === 1) throw error;
      }
    }
    if (!professionalId)
      throw new Error("No professional available at this time");
    await tx.insert(saasAppointments).values({
      id: bookingId,
      tenant_id: tenant.id,
      customer_name: input.customerName.trim(),
      customer_phone: input.customerPhone.trim(),
      service_id: service.id,
      professional_id: professionalId,
      scheduled_at: new Date(start).toISOString(),
      duration_minutes: service.duration_minutes,
      buffer_minutes: service.buffer_minutes,
      total_price_cents: service.price_cents,
      status: "confirmed",
      notes: input.notes,
    });
    return { id: bookingId, status: "confirmed" as const };
  });
}
