import "server-only";
import { and, eq, gte, lte, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  saasTenants,
  saasOrders,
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
  operationalReports,
} from "@/lib/db/automation-schema";
import { dayInZone, shiftDay, validDay } from "./engine";
import { defaultAutomationSettings, type AutomationData } from "./types";
export async function loadAutomationData(
  tenant: typeof saasTenants.$inferSelect,
  date?: string,
): Promise<AutomationData> {
  const tenantId = tenant.id;
  const today = date || dayInZone(Date.now(), tenant.timezone);
  if (!validDay(today)) throw new Error("Invalid date");
  const database = db(),
    tid = eq(saasModules.tenant_id, tenantId);
  const [
    shifts,
    blocks,
    entries,
    consents,
    queue,
    reports,
    bookings,
    hours,
    config,
    orders,
  ] = await Promise.all([
    database
      .select()
      .from(professionalShifts)
      .where(eq(professionalShifts.tenant_id, tenantId)),
    database
      .select()
      .from(scheduleBlocks)
      .where(
        and(
          eq(scheduleBlocks.tenant_id, tenantId),
          gte(scheduleBlocks.day, shiftDay(today, -31)),
          lte(scheduleBlocks.day, shiftDay(today, 366)),
        ),
      ),
    database
      .select()
      .from(financialEntries)
      .where(
        and(
          eq(financialEntries.tenant_id, tenantId),
          gte(financialEntries.day, shiftDay(today, -92)),
          lte(financialEntries.day, today),
        ),
      )
      .orderBy(desc(financialEntries.day)),
    database
      .select()
      .from(marketingConsents)
      .where(eq(marketingConsents.tenant_id, tenantId)),
    database
      .select()
      .from(waitlist)
      .where(
        and(
          eq(waitlist.tenant_id, tenantId),
          gte(waitlist.day, shiftDay(today, -31)),
        ),
      )
      .orderBy(desc(waitlist.created_at)),
    database
      .select()
      .from(operationalReports)
      .where(
        and(
          eq(operationalReports.tenant_id, tenantId),
          gte(operationalReports.day, shiftDay(today, -31)),
        ),
      )
      .orderBy(desc(operationalReports.created_at)),
    database
      .select()
      .from(saasAppointments)
      .where(
        and(
          eq(saasAppointments.tenant_id, tenantId),
          gte(
            saasAppointments.scheduled_at,
            `${shiftDay(today, -730)}T00:00:00Z`,
          ),
          lte(
            saasAppointments.scheduled_at,
            `${shiftDay(today, 366)}T23:59:59Z`,
          ),
        ),
      ),
    database
      .select()
      .from(saasOperatingHours)
      .where(eq(saasOperatingHours.tenant_id, tenantId)),
    database
      .select()
      .from(saasModules)
      .where(and(tid, eq(saasModules.module_key, "operational_automation")))
      .limit(1),
    database
      .select({
        id: saasOrders.id,
        customer_phone: saasOrders.customer_phone,
        created_at: saasOrders.created_at,
        status: saasOrders.status,
        total_cents: saasOrders.total_cents,
      })
      .from(saasOrders)
      .where(
        and(
          eq(saasOrders.tenant_id, tenantId),
          gte(saasOrders.created_at, `${shiftDay(today, -730)}T00:00:00Z`),
          lte(saasOrders.created_at, `${shiftDay(today, 1)}T23:59:59Z`),
        ),
      ),
  ]);
  let settings = defaultAutomationSettings;
  if (config[0]) {
    try {
      settings = { ...settings, ...JSON.parse(config[0].config) };
    } catch {
      /* Legacy config falls back. */
    }
  }
  return {
    day: today,
    shifts,
    blocks,
    entries,
    consents,
    queue,
    reports,
    bookings,
    orders,
    hours,
    settings,
  };
}
