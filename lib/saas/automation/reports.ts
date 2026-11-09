import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { saasTenants, saasProfessionals } from "@/lib/db/schema";
import { operationalReports } from "@/lib/db/automation-schema";
import { availability, dayInZone, occupied, financialSummary } from "./engine";
import { operationalRules } from "./insights";
import { loadAutomationData } from "./queries";
export async function generateOperationalReport(
  tenant: typeof saasTenants.$inferSelect,
  input: { tenantId: string; day: string; kind: "briefing" | "closing" },
) {
  const database = db();
  const [existing] = await database
    .select()
    .from(operationalReports)
    .where(
      and(
        eq(operationalReports.tenant_id, tenant.id),
        eq(operationalReports.day, input.day),
        eq(operationalReports.kind, input.kind),
      ),
    )
    .limit(1);
  if (existing) return { created: false, report: JSON.parse(existing.payload) };
  const data = await loadAutomationData(tenant, input.day);
  const profs = await db()
    .select()
    .from(saasProfessionals)
    .where(
      and(
        eq(saasProfessionals.tenant_id, input.tenantId),
        eq(saasProfessionals.active, true),
      ),
    );
  const capacities = profs.map((p) =>
    availability({
      day: input.day,
      zone: tenant.timezone,
      professionalId: p.id,
      shifts: data.shifts,
      blocks: data.blocks,
      hours: data.hours,
      bookings: data.bookings,
    }),
  );
  const capacity = capacities.reduce((s, p) => s + p.capacityMinutes, 0),
    busy = capacities.reduce((s, p) => s + p.occupiedMinutes, 0);
  const records = [
    ...data.bookings,
    ...(data.orders || []).map((o) => ({
      id: o.id,
      professional_id: null,
      scheduled_at: o.created_at,
      duration_minutes: 0,
      buffer_minutes: 0,
      status: o.status,
      hold_expires_at: null,
      customer_phone: o.customer_phone,
    })),
  ].filter((b) => dayInZone(b.scheduled_at, tenant.timezone) === input.day);
  const finances = financialSummary(
    data.entries.filter((e) => e.day === input.day),
    tenant.currency,
  );
  const payload = {
    version: 1,
    day: input.day,
    timezone: tenant.timezone,
    currency: tenant.currency,
    capacityMinutes: capacity,
    occupiedMinutes: busy,
    occupancyPercent: capacity ? Math.round((busy / capacity) * 100) : null,
    goalCents: data.settings.dailyGoalCents,
    lowOccupancyPercent: data.settings.lowOccupancyPercent,
    finances,
    confirmed: records.filter((b) => occupied(b) && b.status === "confirmed")
      .length,
    completed: records.filter((b) => b.status === "completed").length,
    cancelled: records.filter((b) => b.status === "cancelled").length,
    insights: operationalRules({
      bookings: data.bookings,
      day: input.day,
      zone: tenant.timezone,
      capacityMinutes: capacity,
      occupiedMinutes: busy,
      incomeCents: finances.income,
      goalCents: data.settings.dailyGoalCents,
      lowOccupancyPercent: data.settings.lowOccupancyPercent,
    }),
    generatedAt: new Date().toISOString(),
  };
  const inserted = await db()
    .insert(operationalReports)
    .values({
      tenant_id: input.tenantId,
      day: input.day,
      kind: input.kind,
      payload: JSON.stringify(payload),
    })
    .onConflictDoNothing({
      target: [
        operationalReports.tenant_id,
        operationalReports.day,
        operationalReports.kind,
      ],
    })
    .returning({ id: operationalReports.id });
  return { created: inserted.length === 1, report: payload };
}
