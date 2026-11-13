"use server";

import "server-only";
import { and, desc, eq, gte } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { saasAppointments, saasNotificationPreferences, saasNotificationStates, saasOrders } from "@/lib/db/schema";
import { operationalReports } from "@/lib/db/automation-schema";
import { currentUser } from "@/lib/auth/server";
import { verifyTenantAccess } from "./service";

import { deriveNotificationEvents, type NotificationCategory, type NotificationCenterData } from "./notification-events";

const DAY = 86400000;
const categories: NotificationCategory[] = ["operations", "insights", "reports"];

export async function getNotificationCenterData(tenantId: string): Promise<NotificationCenterData> {
  const [{ role }, user] = await Promise.all([verifyTenantAccess(tenantId), currentUser()]);
  if (!user) throw new Error("Sessão inválida.");
  const database = db();
  const now = new Date();
  const recent = new Date(now.getTime() - 30 * DAY).toISOString();
  const history = new Date(now.getTime() - 28 * DAY).toISOString();
  const canManage = role !== "staff";
  const [orders, appointments, reports, cancellationHistory, reads, preferences] = await Promise.all([
    database.select({ id: saasOrders.id, created_at: saasOrders.created_at }).from(saasOrders).where(and(eq(saasOrders.tenant_id, tenantId), gte(saasOrders.created_at, recent))).orderBy(desc(saasOrders.created_at)).limit(30),
    database.select({ id: saasAppointments.id, created_at: saasAppointments.created_at, status: saasAppointments.status }).from(saasAppointments).where(and(eq(saasAppointments.tenant_id, tenantId), gte(saasAppointments.created_at, recent))).orderBy(desc(saasAppointments.created_at)).limit(30),
    canManage ? database.select({ id: operationalReports.id, created_at: operationalReports.created_at }).from(operationalReports).where(and(eq(operationalReports.tenant_id, tenantId), gte(operationalReports.created_at, recent))).orderBy(desc(operationalReports.created_at)).limit(10) : Promise.resolve([]),
    canManage ? database.select({ status: saasAppointments.status, created_at: saasAppointments.created_at }).from(saasAppointments).where(and(eq(saasAppointments.tenant_id, tenantId), gte(saasAppointments.created_at, history))).limit(2001) : Promise.resolve([]),
    database.select({ event_key: saasNotificationStates.event_key }).from(saasNotificationStates).where(and(eq(saasNotificationStates.tenant_id, tenantId), eq(saasNotificationStates.user_id, user.id))),
    database.select({ category: saasNotificationPreferences.category, enabled: saasNotificationPreferences.enabled }).from(saasNotificationPreferences).where(and(eq(saasNotificationPreferences.tenant_id, tenantId), eq(saasNotificationPreferences.user_id, user.id))),
  ]);
  const preferenceMap: Record<NotificationCategory, boolean> = { operations: true, insights: canManage, reports: canManage };
  for (const preference of preferences) if (categories.includes(preference.category as NotificationCategory)) preferenceMap[preference.category as NotificationCategory] = preference.enabled;
  const readKeys = new Set(reads.map(row => row.event_key));
  const events = deriveNotificationEvents({ orders, appointments, reports, cancellationHistory: cancellationHistory.length > 2000 ? [] : cancellationHistory, now, canManage })
    .filter(event => preferenceMap[event.category])
    .map(event => ({ ...event, read: readKeys.has(event.key) }));
  return { events, preferences: preferenceMap, availableCategories: canManage ? categories : ["operations"] };
}

export async function markSaasNotificationReadAction(tenantId: string, eventKey: string) {
  const user = await currentUser();
  if (!user) throw new Error("Sessão inválida.");
  await verifyTenantAccess(tenantId);
  const visible = await getNotificationCenterData(tenantId);
  if (!visible.events.some(event => event.key === eventKey)) throw new Error("Notificação indisponível.");
  await db().insert(saasNotificationStates).values({ tenant_id: tenantId, user_id: user.id, event_key: eventKey }).onConflictDoNothing();
  revalidatePath("/cliente/saas");
}

export async function setSaasNotificationPreferenceAction(tenantId: string, category: NotificationCategory, enabled: boolean) {
  if (!categories.includes(category) || typeof enabled !== "boolean") throw new Error("Preferência inválida.");
  const user = await currentUser();
  if (!user) throw new Error("Sessão inválida.");
  const { role } = await verifyTenantAccess(tenantId);
  if (role === "staff" && category !== "operations") throw new Error("Acesso não autorizado.");
  await db().insert(saasNotificationPreferences).values({ tenant_id: tenantId, user_id: user.id, category, enabled })
    .onConflictDoUpdate({ target: [saasNotificationPreferences.tenant_id, saasNotificationPreferences.user_id, saasNotificationPreferences.category], set: { enabled } });
  revalidatePath("/cliente/saas");
}
