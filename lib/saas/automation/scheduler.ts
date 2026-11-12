import "server-only";
import { and, eq, lte, sql } from "drizzle-orm";
import { dispatchReportNotifications } from "./push";
import { db } from "@/lib/db";
import { saasTenants, saasModules, saasAppointments, saasNotificationStates } from "@/lib/db/schema";
import { waitlist } from "@/lib/db/automation-schema";
import { dayInZone, minuteOf } from "./engine";
import { generateOperationalReport } from "./reports";
import { defaultAutomationSettings, type AutomationSettings } from "./types";
/** Disabled unless explicitly configured; push dispatch also requires its separate flag and device opt-in. */
export async function runOperationalScheduler(now = new Date()) {
  const tenants = await db()
    .select({ tenant: saasTenants, config: saasModules.config })
    .from(saasTenants)
    .innerJoin(
      saasModules,
      and(
        eq(saasModules.tenant_id, saasTenants.id),
        eq(saasModules.module_key, "operational_automation"),
        eq(saasModules.enabled, true),
      ),
    )
    .where(eq(saasTenants.status, "active"));
  let snapshots = 0,
    expired = 0;
  for (const { tenant, config } of tenants) {
    let settings: AutomationSettings;
    try {
      settings = { ...defaultAutomationSettings, ...JSON.parse(config) };
    } catch {
      continue;
    }
    await db().transaction(async (tx) => {
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtextextended(${tenant.id},0))`,
      );
      const expiredBookings = await tx
        .update(saasAppointments)
        .set({ status: "cancelled" })
        .where(
          and(
            eq(saasAppointments.tenant_id, tenant.id),
            eq(saasAppointments.status, "pending"),
            lte(saasAppointments.hold_expires_at, now.toISOString()),
          ),
        )
        .returning({ id: saasAppointments.id });
      expired += expiredBookings.length;
      await tx
        .update(waitlist)
        .set({ status: "expired" })
        .where(
          and(
            eq(waitlist.tenant_id, tenant.id),
            eq(waitlist.status, "offered"),
            lte(waitlist.expires_at, now.toISOString()),
          ),
        );
    });
    if (!settings.reportsEnabled) continue;
    const localTime = new Intl.DateTimeFormat("en-GB", {
      timeZone: tenant.timezone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(now);
    for (const kind of ["briefing", "closing"] as const) {
      const threshold =
        kind === "briefing" ? settings.briefingTime : settings.closingTime;
      if (minuteOf(localTime) < minuteOf(threshold)) continue;
      const result = await generateOperationalReport(tenant, {
        tenantId: tenant.id,
        day: dayInZone(now, tenant.timezone),
        kind,
      });
      if (result.created) snapshots++;
    }
  }
  const notifications = await dispatchReportNotifications(now);
  await db().delete(saasNotificationStates).where(lte(saasNotificationStates.read_at, new Date(now.getTime() - 90 * 86400000).toISOString()));
  return { tenants: tenants.length, snapshots, expired, notifications };
}
