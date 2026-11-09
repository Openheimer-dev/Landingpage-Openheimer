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
    ? data.automation ? data.automation.bookings.map(a=>({date:a.scheduled_at,status:a.status,value:a.total_price_cents||0})) : data.appointments.map((a) => ({
        date: a.scheduledAt,
        status: a.status,
        value: a.totalPriceCents,
      }))
    : data.automation?.orders ? data.automation.orders.map(o=>({date:o.created_at,status:o.status,value:o.total_cents})) : data.orders.map((o) => ({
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
