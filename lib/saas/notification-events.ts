export type NotificationCategory = "operations" | "insights" | "reports";
export type SaasNotification = {
  key: string; category: NotificationCategory; severity: "high" | "medium" | "low";
  kind: "order" | "appointment" | "cancellations" | "report";
  createdAt: string; tab: "operations" | "diagnosis" | "analytics"; read: boolean;
};
export type NotificationCenterData = { events: SaasNotification[]; preferences: Record<NotificationCategory, boolean>; availableCategories: NotificationCategory[] };

const DAY = 86400000;
const categories: NotificationCategory[] = ["operations", "insights", "reports"];

/** Pure, deterministic projection: no invented events, no patient/customer details. */
export function deriveNotificationEvents(input: {
  orders: { id: string; created_at: string }[];
  appointments: { id: string; created_at: string; status: string }[];
  reports: { id: string; created_at: string }[];
  cancellationHistory: { status: string; created_at: string }[];
  now: Date;
  canManage: boolean;
}): Omit<SaasNotification, "read">[] {
  const events: Omit<SaasNotification, "read">[] = [
    ...input.orders.map(order => ({ key: `order:${order.id}`, category: "operations" as const, severity: "high" as const, kind: "order" as const, createdAt: order.created_at, tab: "operations" as const })),
    ...input.appointments.map(appointment => ({ key: `appointment:${appointment.id}`, category: "operations" as const, severity: "high" as const, kind: "appointment" as const, createdAt: appointment.created_at, tab: "operations" as const })),
  ];
  if (input.canManage) {
    events.push(...input.reports.map(report => ({ key: `report:${report.id}`, category: "reports" as const, severity: "low" as const, kind: "report" as const, createdAt: report.created_at, tab: "analytics" as const })));
    const now = input.now.getTime();
    const current = input.cancellationHistory.filter(row => new Date(row.created_at).getTime() >= now - 14 * DAY);
    const previous = input.cancellationHistory.filter(row => new Date(row.created_at).getTime() < now - 14 * DAY);
    const currentCancelled = current.filter(row => row.status === "cancelled").length;
    const previousCancelled = previous.filter(row => row.status === "cancelled").length;
    if (current.length >= 10 && previous.length >= 10 && currentCancelled >= 3 && currentCancelled / current.length >= .2 && currentCancelled / current.length - previousCancelled / previous.length >= .1) {
      // One alert per UTC week, even while the rolling cohort changes each day.
      const weekStart = new Date(now);
      weekStart.setUTCDate(weekStart.getUTCDate() - (weekStart.getUTCDay() + 6) % 7);
      const period = weekStart.toISOString().slice(0, 10);
      events.push({ key: `insight:cancellations:${period}`, category: "insights", severity: "medium", kind: "cancellations", createdAt: input.now.toISOString(), tab: "diagnosis" });
    }
  }
  return events.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 40);
}
