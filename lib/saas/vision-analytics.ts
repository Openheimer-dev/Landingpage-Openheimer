import type { SaasOperationalData } from "./types";

export function operationalSeries(
  data: SaasOperationalData,
  now = new Date(),
  days = 7,
) {
  const scheduling = ["barbershop", "dentist", "clinic"].includes(
    data.tenant.businessType,
  );
  const source = scheduling
    ? data.automation
      ? data.automation.bookings.map((a) => ({
          date: a.scheduled_at,
          status: a.status,
          value: a.total_price_cents || 0,
        }))
      : data.appointments.map((a) => ({
          date: a.scheduledAt,
          status: a.status,
          value: a.totalPriceCents,
        }))
    : data.automation?.orders
      ? data.automation.orders.map((o) => ({
          date: o.created_at,
          status: o.status,
          value: o.total_cents,
        }))
      : data.orders.map((o) => ({
          date: o.createdAt,
          status: o.status,
          value: o.totalCents,
        }));
  const day = (date: Date) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: data.tenant.timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  const series = Array.from({ length: days }, (_, i) => {
    const date = new Date(now);
    date.setUTCDate(date.getUTCDate() - (days - 1) + i);
    const rows = source.filter((r) => day(new Date(r.date)) === day(date));
    return {
      date: date.toISOString(),
      count: rows.length,
      revenue: rows
        .filter((r) => r.status === "completed")
        .reduce((sum, r) => sum + r.value, 0),
    };
  });
  const done = source.filter((r) => r.status === "completed");
  return {
    series,
    total: source.length,
    done: done.length,
    revenue: done.reduce((sum, r) => sum + r.value, 0),
    rate: source.length
      ? Math.round((done.length / source.length) * 100)
      : null,
  };
}

export type AnalyticsPeriod = "7d" | "30d" | "90d" | "all";

export interface AnalyticsItemPerformance {
  name: string;
  category: string;
  count: number;
  completedCount: number;
  revenue: number; // in cents
}

export interface AnalyticsCategoryDistribution {
  category: string;
  count: number;
  percentage: number;
  revenue: number; // cents
}

export interface AnalyticsStatusDistribution {
  status: string;
  count: number;
  percentage: number;
}

export interface AnalyticsSeriesPoint {
  date: string; // ISO
  label: string; // short formatted date e.g. "10/11"
  total: number;
  completed: number;
  revenue: number; // cents
}

export interface AnalyticsHourlyPoint {
  hour: number;
  count: number;
}

export interface VisionAnalyticsReport {
  period: AnalyticsPeriod;
  totalOperations: number;
  completedOperations: number;
  cancelledOperations: number;
  pendingOperations: number;
  effectiveRevenue: number; // completed only (cents)
  projectedRevenue: number; // all non-cancelled (cents)
  completionRate: number | null;
  cancellationRate: number | null;
  averageTicket: number; // cents
  series: AnalyticsSeriesPoint[];
  categories: AnalyticsCategoryDistribution[];
  statuses: AnalyticsStatusDistribution[];
  items: AnalyticsItemPerformance[];
  hourly: AnalyticsHourlyPoint[];
  hasEnoughData: boolean;
  filteredRecords: Array<{
    id: string;
    customerName: string;
    customerPhone: string;
    date: string;
    status: string;
    valueCents: number;
    itemName: string;
    category: string;
  }>;
}

export function calculateVisionAnalytics(
  data: SaasOperationalData,
  period: AnalyticsPeriod = "7d",
  now = new Date(),
): VisionAnalyticsReport {
  const scheduling = ["barbershop", "dentist", "clinic"].includes(
    data.tenant.businessType,
  );

  const tz = data.tenant.timezone || "America/Sao_Paulo";
  const dayKey = (d: Date | string) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(d));

  const shortLabel = (d: Date | string) =>
    new Intl.DateTimeFormat("pt-BR", {
      timeZone: tz,
      day: "2-digit",
      month: "2-digit",
    }).format(new Date(d));

  // Determine cutoff date for period
  let daysBack = 7;
  if (period === "30d") daysBack = 30;
  if (period === "90d") daysBack = 90;

  const cutoff = new Date(now);
  cutoff.setUTCDate(cutoff.getUTCDate() - (daysBack - 1));
  const cutoffDay = dayKey(cutoff);
  const nowDay = dayKey(now);

  const isInPeriod = (dateStr: string) => {
    if (period === "all") return true;
    const k = dayKey(dateStr);
    return k >= cutoffDay && k <= nowDay;
  };

  // Build unified operational records
  type UnifiedOp = {
    id: string;
    customerName: string;
    customerPhone: string;
    date: string;
    status: string;
    valueCents: number;
    itemName: string;
    category: string;
  };

  const rawOps: UnifiedOp[] = [];

  if (scheduling) {
    for (const a of data.appointments) {
      if (!isInPeriod(a.scheduledAt)) continue;
      const svc = data.services.find((s) => s.id === a.serviceId);
      rawOps.push({
        id: a.id,
        customerName: a.customerName || "—",
        customerPhone: a.customerPhone || "",
        date: a.scheduledAt,
        status: a.status,
        valueCents: a.totalPriceCents || 0,
        itemName: a.serviceName || svc?.name || "Atendimento",
        category: svc?.category || "Serviços",
      });
    }
  } else {
    for (const o of data.orders) {
      if (!isInPeriod(o.createdAt)) continue;
      // Get main item or summary
      const firstItem = o.items?.[0];
      const prod = firstItem?.productId
        ? data.products.find((p) => p.id === firstItem.productId)
        : null;
      const itemName = firstItem?.name || `Pedido #${o.orderNumber}`;
      const category = prod?.category || "Cardápio / Produtos";

      rawOps.push({
        id: o.id,
        customerName: o.customerName || "—",
        customerPhone: o.customerPhone || "",
        date: o.createdAt,
        status: o.status,
        valueCents: o.totalCents || 0,
        itemName,
        category,
      });
    }
  }

  // Sort descending by date
  rawOps.sort((a, b) => b.date.localeCompare(a.date));

  const totalOperations = rawOps.length;
  const completedOps = rawOps.filter((r) => r.status === "completed");
  const cancelledOps = rawOps.filter((r) => r.status === "cancelled" || r.status === "no_show");
  const pendingOps = rawOps.filter((r) => !["completed", "cancelled", "no_show"].includes(r.status));

  const effectiveRevenue = completedOps.reduce((sum, r) => sum + r.valueCents, 0);
  const projectedRevenue = rawOps
    .filter((r) => r.status !== "cancelled" && r.status !== "no_show")
    .reduce((sum, r) => sum + r.valueCents, 0);

  const completionRate =
    totalOperations > 0
      ? Math.round((completedOps.length / totalOperations) * 100)
      : null;

  const cancellationRate =
    totalOperations > 0
      ? Math.round((cancelledOps.length / totalOperations) * 100)
      : null;

  const averageTicket =
    completedOps.length > 0
      ? Math.round(effectiveRevenue / completedOps.length)
      : 0;

  // Temporal Series: daily points for 7d/30d; weekly or daily for 90d/all
  const seriesDays = period === "all" ? 30 : daysBack;
  const series: AnalyticsSeriesPoint[] = Array.from({ length: seriesDays }, (_, i) => {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - (seriesDays - 1) + i);
    const dk = dayKey(d);
    const dayRows = rawOps.filter((r) => dayKey(r.date) === dk);
    const dayCompleted = dayRows.filter((r) => r.status === "completed");
    return {
      date: d.toISOString(),
      label: shortLabel(d),
      total: dayRows.length,
      completed: dayCompleted.length,
      revenue: dayCompleted.reduce((sum, r) => sum + r.valueCents, 0),
    };
  });

  // Category Breakdown
  const catMap = new Map<string, { count: number; revenue: number }>();
  for (const r of rawOps) {
    const c = catMap.get(r.category) || { count: 0, revenue: 0 };
    c.count += 1;
    if (r.status === "completed") {
      c.revenue += r.valueCents;
    }
    catMap.set(r.category, c);
  }

  const categories: AnalyticsCategoryDistribution[] = Array.from(catMap.entries())
    .map(([category, { count, revenue }]) => ({
      category,
      count,
      percentage: totalOperations > 0 ? Math.round((count / totalOperations) * 100) : 0,
      revenue,
    }))
    .sort((a, b) => b.count - a.count);

  // Status Breakdown
  const statusMap = new Map<string, number>();
  for (const r of rawOps) {
    statusMap.set(r.status, (statusMap.get(r.status) || 0) + 1);
  }

  const statuses: AnalyticsStatusDistribution[] = Array.from(statusMap.entries())
    .map(([status, count]) => ({
      status,
      count,
      percentage: totalOperations > 0 ? Math.round((count / totalOperations) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  // Items Performance
  const itemMap = new Map<string, AnalyticsItemPerformance>();
  for (const r of rawOps) {
    const key = r.itemName;
    const existing = itemMap.get(key) || {
      name: r.itemName,
      category: r.category,
      count: 0,
      completedCount: 0,
      revenue: 0,
    };
    existing.count += 1;
    if (r.status === "completed") {
      existing.completedCount += 1;
      existing.revenue += r.valueCents;
    }
    itemMap.set(key, existing);
  }

  const items = Array.from(itemMap.values()).sort((a, b) => b.count - a.count);

  // Hourly Distribution (0 to 23)
  const hourlyMap = new Map<number, number>();
  for (const r of rawOps) {
    const dt = new Date(r.date);
    // Extract hour in tenant timezone
    const hourStr = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hour: "numeric",
      hour12: false,
    }).format(dt);
    const hour = parseInt(hourStr, 10);
    if (!isNaN(hour)) {
      hourlyMap.set(hour, (hourlyMap.get(hour) || 0) + 1);
    }
  }

  const hourly: AnalyticsHourlyPoint[] = Array.from({ length: 24 }, (_, h) => ({
    hour: h,
    count: hourlyMap.get(h) || 0,
  }));

  return {
    period,
    totalOperations,
    completedOperations: completedOps.length,
    cancelledOperations: cancelledOps.length,
    pendingOperations: pendingOps.length,
    effectiveRevenue,
    projectedRevenue,
    completionRate,
    cancellationRate,
    averageTicket,
    series,
    categories,
    statuses,
    items,
    hourly,
    hasEnoughData: totalOperations > 0,
    filteredRecords: rawOps,
  };
}
