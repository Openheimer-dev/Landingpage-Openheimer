/** Pure operational rules. Amounts are cents in the tenant's existing currency; no FX conversion. */
export type Interval = { start: number; end: number };
export type Shift = {
  professional_id: string;
  weekday: number;
  start_minute: number;
  end_minute: number;
  lunch_start: number | null;
  lunch_end: number | null;
  off: boolean;
};
export type Block = {
  professional_id: string | null;
  day: string;
  start_minute: number;
  end_minute: number;
};
export type Booking = {
  id: string;
  professional_id: string | null;
  scheduled_at: string;
  duration_minutes: number;
  buffer_minutes: number;
  status: string;
  hold_expires_at: string | null;
  customer_phone: string;
  total_price_cents?: number;
};
export function dayInZone(instant: string | number | Date, zone: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(instant));
}
export function validDay(day: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().slice(0, 10) === day
  );
}
export function shiftDay(day: string, delta: number) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}
function localParts(ms: number, zone: string) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date(ms))
      .map((p) => [p.type, p.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
/** Refuse DST gaps and repeated local times rather than silently moving a booking. */
export function wallInstant(day: string, minute: number, zone: string): number {
  if (
    !validDay(day) ||
    !Number.isInteger(minute) ||
    minute < 0 ||
    minute > 1440
  )
    throw new Error("Invalid date/time");
  if (minute === 1440) return wallInstant(shiftDay(day, 1), 0, zone);
  const local = `${day}T${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
  const nominal = Date.parse(`${local}:00Z`),
    offsets = new Set<number>();
  for (const delta of [-36, -12, 0, 12, 36]) {
    const probe = nominal + delta * 3600000;
    offsets.add(Date.parse(`${localParts(probe, zone)}:00Z`) - probe);
  }
  const candidates = [...offsets]
    .map((o) => nominal - o)
    .filter((t) => localParts(t, zone) === local);
  if (candidates.length !== 1)
    throw new Error("Local time is nonexistent or ambiguous in this timezone");
  return candidates[0];
}
export function subtract(source: Interval[], cuts: Interval[]): Interval[] {
  let result = source;
  for (const cut of cuts)
    result = result.flatMap((a) =>
      cut.end <= a.start || cut.start >= a.end
        ? [a]
        : [
            ...(cut.start > a.start
              ? [{ start: a.start, end: cut.start }]
              : []),
            ...(cut.end < a.end ? [{ start: cut.end, end: a.end }] : []),
          ],
    );
  return result;
}
export function mergeIntervals(intervals: Interval[]) {
  const result: Interval[] = [];
  for (const i of [...intervals].sort((a, b) => a.start - b.start)) {
    const last = result.at(-1);
    if (last && i.start <= last.end) last.end = Math.max(last.end, i.end);
    else result.push({ ...i });
  }
  return result;
}
export function occupied(b: Booking, now = Date.now()) {
  return (
    !["cancelled", "no_show"].includes(b.status) &&
    (!b.hold_expires_at ||
      b.status !== "pending" ||
      Date.parse(b.hold_expires_at) > now)
  );
}
export function bookingInterval(b: Booking): Interval {
  const start = Date.parse(b.scheduled_at);
  return {
    start,
    end: start + (b.duration_minutes + b.buffer_minutes) * 60000,
  };
}
export type Hours = {
  day_of_week: number;
  open_time: string;
  close_time: string;
  is_closed: boolean;
};
export const minuteOf = (time: string) => {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error("Invalid time");
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};
export function availability(input: {
  day: string;
  zone: string;
  professionalId: string;
  shifts: Shift[];
  blocks: Block[];
  hours: Hours[];
  bookings: Booking[];
  now?: number;
}) {
  const { day, zone, professionalId, shifts, blocks, hours, bookings, now } =
    input;
  const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
  const hoursDay = hours.find((h) => h.day_of_week === weekday);
  // A professional's shift cannot override a business-wide closure.
  if (!hoursDay || hoursDay.is_closed)
    return {
      configured: !!hoursDay,
      working: [],
      free: [],
      capacityMinutes: 0,
      occupiedMinutes: 0,
    };
  const shift = shifts.find(
    (s) => s.professional_id === professionalId && s.weekday === weekday,
  );
  const start = Math.max(
    minuteOf(hoursDay.open_time),
    shift?.start_minute ?? 0,
  );
  const end = Math.min(
    minuteOf(hoursDay.close_time),
    shift?.end_minute ?? 1440,
  );
  const range = (s: number, e: number): Interval => ({
    start: wallInstant(day, s, zone),
    end: wallInstant(day, e, zone),
  });
  let working = shift?.off || start >= end ? [] : [range(start, end)];
  if (shift?.lunch_start != null && shift.lunch_end != null)
    working = subtract(working, [range(shift.lunch_start, shift.lunch_end)]);
  working = subtract(
    working,
    blocks
      .filter(
        (b) =>
          b.day === day &&
          (!b.professional_id || b.professional_id === professionalId),
      )
      .map((b) => range(b.start_minute, b.end_minute)),
  );
  const busy = mergeIntervals(
    bookings
      .filter((b) => b.professional_id === professionalId && occupied(b, now))
      .map(bookingInterval),
  );
  const free = subtract(working, busy);
  const minutes = (a: Interval[]) =>
    Math.round(a.reduce((sum, i) => sum + i.end - i.start, 0) / 60000);
  return {
    configured: true,
    working,
    free,
    capacityMinutes: minutes(working),
    occupiedMinutes: minutes(working) - minutes(free),
  };
}
export function financialSummary(
  entries: {
    direction: string;
    amount_cents: number;
    status: string;
    currency: string;
  }[],
  currency: string,
) {
  let income = 0,
    expense = 0,
    pending = 0;
  for (const e of entries.filter((e) => e.currency === currency)) {
    if (e.status === "pending")
      pending += e.direction === "income" ? e.amount_cents : -e.amount_cents;
    if (e.status === "settled") {
      if (e.direction === "income") income += e.amount_cents;
      else expense += e.amount_cents;
    }
  }
  return { income, expense, balance: income - expense, pending };
}
export function eligibleRescueCustomers(
  customers: { id: string; phone: string | null }[],
  consents: { customer_id: string; given: boolean }[],
  bookings: Booking[],
  inactiveDays: number,
  now = Date.now(),
) {
  return customers
    .filter(
      (c) => c.phone && consents.some((s) => s.customer_id === c.id && s.given),
    )
    .flatMap((c) => {
      const history = bookings
        .filter(
          (b) =>
            b.customer_phone === c.phone &&
            b.status === "completed" &&
            Date.parse(b.scheduled_at) <= now,
        )
        .sort((a, b) => b.scheduled_at.localeCompare(a.scheduled_at));
      if (
        !history.length ||
        bookings.some(
          (b) =>
            b.customer_phone === c.phone &&
            Date.parse(b.scheduled_at) > now &&
            occupied(b, now),
        )
      )
        return [];
      const lastVisit = history[0].scheduled_at;
      return now - Date.parse(lastVisit) >= inactiveDays * 86400000
        ? [{ customerId: c.id, lastVisit }]
        : [];
    });
}
