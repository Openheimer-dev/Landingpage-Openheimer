import {
  availability,
  dayInZone,
  shiftDay,
  type Booking,
  type Shift,
  type Block,
  type Hours,
} from "./engine";
export type RetentionRecord = {
  phone: string;
  visits: number;
  lastVisit: string;
  usualDays: number | null;
  elapsedDays: number;
  category: "insufficient" | "early" | "due" | "overdue";
};
/** Three distinct completed visit days are required before inferring a return interval. */
export function customerRetention(
  bookings: Booking[],
  zone: string,
  now = Date.now(),
): RetentionRecord[] {
  const people = new Map<string, string[]>();
  for (const b of bookings) {
    if (
      b.status !== "completed" ||
      !b.customer_phone ||
      Date.parse(b.scheduled_at) > now
    )
      continue;
    const key = b.customer_phone.replace(/\D/g, "");
    if (!key) continue;
    const values = people.get(key) || [];
    values.push(b.scheduled_at);
    people.set(key, values);
  }
  return [...people].map(([phone, values]) => {
    const days = [...new Set(values.map((v) => dayInZone(v, zone)))].sort();
    const lastVisit = values.sort((a, b) => Date.parse(b) - Date.parse(a))[0];
    const gaps = days
      .slice(1)
      .map((d, i) => (Date.parse(d) - Date.parse(days[i])) / 86400000)
      .sort((a, b) => a - b);
    const mid = Math.floor(gaps.length / 2);
    const usualDays =
      days.length < 3
        ? null
        : gaps.length % 2
          ? gaps[mid]
          : (gaps[mid - 1] + gaps[mid]) / 2;
    const elapsedDays = Math.max(
      0,
      Math.floor(
        (Date.parse(dayInZone(now, zone)) - Date.parse(days.at(-1)!)) /
          86400000,
      ),
    );
    const category =
      usualDays === null
        ? "insufficient"
        : elapsedDays > usualDays * 1.25
          ? "overdue"
          : elapsedDays >= usualDays * 0.8
            ? "due"
            : "early";
    return {
      phone,
      visits: days.length,
      lastVisit,
      usualDays,
      elapsedDays,
      category,
    };
  });
}
export function dayComparison(bookings: Booking[], day: string, zone: string) {
  const summarize = (key: string) => {
    const rows = bookings.filter(
      (b) => dayInZone(b.scheduled_at, zone) === key,
    );
    return {
      total: rows.length,
      cancelled: rows.filter((b) => b.status === "cancelled").length,
      completed: rows.filter((b) => b.status === "completed").length,
    };
  };
  const current = summarize(day),
    previous = summarize(shiftDay(day, -1));
  const enough = current.total >= 10 && previous.total >= 10;
  return {
    current,
    previous,
    cancellationIncrease: enough
      ? current.cancelled / current.total > previous.cancelled / previous.total
      : null,
  };
}
export function goalProgress(incomeCents: number, goalCents: number) {
  return goalCents > 0
    ? {
        ratio: incomeCents / goalCents,
        state:
          incomeCents >= goalCents
            ? "reached"
            : incomeCents >= goalCents * 0.8
              ? "near"
              : "below",
      }
    : null;
}
export function serviceOpenings(input: {
  day: string;
  zone: string;
  professionals: { id: string; active: boolean }[];
  service: { id: string; durationMinutes: number; bufferMinutes: number };
  shifts: Shift[];
  blocks: Block[];
  hours: Hours[];
  bookings: Booking[];
  now?: number;
}) {
  const now = input.now ?? Date.now(),
    duration = input.service.durationMinutes + input.service.bufferMinutes;
  if (!Number.isInteger(duration) || duration <= 0 || duration > 1440)
    return [];
  return input.professionals
    .filter((p) => p.active)
    .flatMap((prof) =>
      availability({ ...input, professionalId: prof.id }).free.flatMap(
        (interval) => {
          const slots: {
            professionalId: string;
            serviceId: string;
            start: string;
            end: string;
          }[] = [];
          const earliest = Math.max(interval.start, now + 60000);
          let start =
            interval.start +
            Math.ceil((earliest - interval.start) / 900000) * 900000;
          for (; start + duration * 60000 <= interval.end; start += 900000)
            slots.push({
              professionalId: prof.id,
              serviceId: input.service.id,
              start: new Date(start).toISOString(),
              end: new Date(start + duration * 60000).toISOString(),
            });
          return slots;
        },
      ),
    )
    .sort(
      (a, b) =>
        a.start.localeCompare(b.start) ||
        a.professionalId.localeCompare(b.professionalId),
    )
    .slice(0, 40);
}
export function operationalRules(input: {
  bookings: Booking[];
  day: string;
  zone: string;
  capacityMinutes: number;
  occupiedMinutes: number;
  incomeCents: number;
  goalCents: number;
  lowOccupancyPercent: number;
  now?: number;
}) {
  const comparison = dayComparison(input.bookings, input.day, input.zone),
    retention = customerRetention(input.bookings, input.zone, input.now),
    goal = goalProgress(input.incomeCents, input.goalCents);
  const rules: {
    code:
      | "low"
      | "goalNear"
      | "goalReached"
      | "cancelIncrease"
      | "retentionOverdue";
    value: number;
  }[] = [];
  if (
    input.capacityMinutes > 0 &&
    (input.occupiedMinutes / input.capacityMinutes) * 100 <
      input.lowOccupancyPercent
  )
    rules.push({
      code: "low",
      value: input.capacityMinutes - input.occupiedMinutes,
    });
  if (goal?.state === "near" || goal?.state === "reached")
    rules.push({
      code: goal.state === "near" ? "goalNear" : "goalReached",
      value: Math.round(goal.ratio * 100),
    });
  if (comparison.cancellationIncrease)
    rules.push({ code: "cancelIncrease", value: comparison.current.cancelled });
  const overdue = retention.filter((r) => r.category === "overdue").length;
  if (overdue) rules.push({ code: "retentionOverdue", value: overdue });
  return { comparison, retention, goal, rules };
}
