import assert from "node:assert/strict";
import {
  availability,
  wallInstant,
  dayInZone,
  financialSummary,
  eligibleRescueCustomers,
  subtract,
  occupied,
  type Booking,
} from "../lib/saas/automation/engine";
const day = "2026-11-09",
  zone = "America/Sao_Paulo",
  p = "prof-a";
const booking = (
  id: string,
  time: string,
  duration = 30,
  extras: Partial<Booking> = {},
): Booking => ({
  id,
  professional_id: p,
  scheduled_at: `${day}T${time}:00-03:00`,
  duration_minutes: duration,
  buffer_minutes: 10,
  status: "confirmed",
  hold_expires_at: null,
  customer_phone: "555",
  ...extras,
});
const input = {
  day,
  zone,
  professionalId: p,
  hours: [
    {
      day_of_week: 1,
      open_time: "09:00",
      close_time: "18:00",
      is_closed: false,
    },
  ],
  shifts: [
    {
      professional_id: p,
      weekday: 1,
      start_minute: 9 * 60,
      end_minute: 18 * 60,
      lunch_start: 12 * 60,
      lunch_end: 13 * 60,
      off: false,
    },
  ],
  blocks: [
    { professional_id: null, day, start_minute: 16 * 60, end_minute: 17 * 60 },
  ],
  bookings: [booking("a", "09:00"), booking("b", "09:20")],
};
const result = availability(input);
assert.equal(result.capacityMinutes, 420);
assert.equal(
  result.occupiedMinutes,
  60,
  "overlapping records are merged, buffers included",
);
assert.equal(
  result.free.reduce((n, i) => n + (i.end - i.start) / 60000, 0),
  360,
);
assert.equal(
  availability({
    ...input,
    bookings: [booking("p", "10:00", 30, { professional_id: "other" })],
  }).occupiedMinutes,
  0,
);
assert.equal(
  availability({ ...input, shifts: [{ ...input.shifts[0], off: true }] })
    .capacityMinutes,
  0,
);
assert.equal(availability({ ...input, hours: [] }).configured, false);
assert.equal(
  availability({ ...input, hours: [{ ...input.hours[0], is_closed: true }] })
    .capacityMinutes,
  0,
);
const now = Date.parse("2026-11-09T09:00:00-03:00");
assert.equal(
  occupied(
    booking("hold", "10:00", 30, {
      status: "pending",
      hold_expires_at: new Date(now - 1).toISOString(),
    }),
    now,
  ),
  false,
);
assert.equal(
  occupied(
    booking("hold", "10:00", 30, {
      status: "pending",
      hold_expires_at: new Date(now + 1).toISOString(),
    }),
    now,
  ),
  true,
);
assert.equal(
  occupied(booking("c", "10:00", 30, { status: "cancelled" }), now),
  false,
);
assert.equal(
  wallInstant(day, 9 * 60, zone),
  Date.parse("2026-11-09T12:00:00Z"),
);
assert.equal(dayInZone("2026-11-10T01:00:00Z", zone), day);
assert.throws(
  () => wallInstant("2026-03-08", 2 * 60 + 30, "America/New_York"),
  /nonexistent/,
);
assert.throws(
  () => wallInstant("2026-11-01", 1 * 60 + 30, "America/New_York"),
  /ambiguous/,
);
assert.throws(() => wallInstant("2026-02-30", 9 * 60, zone), /Invalid/);
assert.equal(
  wallInstant("2026-03-08", 4 * 60, "America/New_York"),
  Date.parse("2026-03-08T08:00:00Z"),
);
assert.deepEqual(
  subtract(
    [{ start: 0, end: 60 }],
    [
      { start: 10, end: 20 },
      { start: 15, end: 40 },
    ],
  ),
  [
    { start: 0, end: 10 },
    { start: 40, end: 60 },
  ],
);
assert.deepEqual(
  financialSummary(
    [
      {
        direction: "income",
        amount_cents: 1000,
        status: "settled",
        currency: "BRL",
      },
      {
        direction: "expense",
        amount_cents: 200,
        status: "settled",
        currency: "BRL",
      },
      {
        direction: "income",
        amount_cents: 500,
        status: "pending",
        currency: "BRL",
      },
      {
        direction: "income",
        amount_cents: 90000,
        status: "void",
        currency: "BRL",
      },
      {
        direction: "income",
        amount_cents: 99999,
        status: "settled",
        currency: "USD",
      },
    ],
    "BRL",
  ),
  { income: 1000, expense: 200, balance: 800, pending: 500 },
);
const customers = [
    { id: "c", phone: "555" },
    { id: "other", phone: "777" },
  ],
  consents = [{ customer_id: "c", given: true }];
const past = booking("old", "09:00", 30, {
  status: "completed",
  scheduled_at: "2026-01-01T12:00:00Z",
});
assert.equal(
  eligibleRescueCustomers(customers, consents, [past], 30, now).length,
  1,
);
assert.equal(
  eligibleRescueCustomers(
    customers,
    [{ customer_id: "c", given: false }],
    [past],
    30,
    now,
  ).length,
  0,
);
assert.equal(
  eligibleRescueCustomers(
    customers,
    consents,
    [past, booking("future", "10:00")],
    30,
    now,
  ).length,
  0,
);
assert.equal(
  eligibleRescueCustomers(
    customers,
    consents,
    [
      past,
      booking("expired", "10:00", 30, {
        status: "pending",
        hold_expires_at: new Date(now - 1).toISOString(),
      }),
    ],
    30,
    now,
  ).length,
  1,
);
console.log(
  "Operational rules: capacity, overlap, breaks, absences, timezone/DST, expiring holds, settled ledger, consent and rescue passed.",
);

import {
  customerRetention,
  dayComparison,
  goalProgress,
  serviceOpenings,
} from "../lib/saas/automation/insights";
const visits = [
  "2026-09-01T12:00:00Z",
  "2026-09-11T12:00:00Z",
  "2026-09-21T12:00:00Z",
].map((scheduled_at, i) =>
  booking("visit" + i, "09:00", 30, { status: "completed", scheduled_at }),
);
const retention = customerRetention(
  visits,
  zone,
  Date.parse("2026-10-05T12:00:00Z"),
)[0];
assert.equal(retention.usualDays, 10);
assert.equal(retention.category, "overdue");
assert.equal(
  customerRetention(visits.slice(0, 2), zone, now)[0].usualDays,
  null,
);
assert.equal(goalProgress(8000, 10000)?.state, "near");
assert.equal(goalProgress(10000, 10000)?.state, "reached");
assert.equal(goalProgress(1000, 0), null);
assert.equal(
  dayComparison(
    [booking("cancel", "10:00", 30, { status: "cancelled" })],
    day,
    zone,
  ).cancellationIncrease,
  null,
);
const many = [
  ...Array.from({ length: 10 }, (_, i) =>
    booking("today" + i, "10:00", 30, {
      status: i < 4 ? "cancelled" : "confirmed",
    }),
  ),
  ...Array.from({ length: 10 }, (_, i) =>
    booking("yesterday" + i, "10:00", 30, {
      scheduled_at: "2026-11-08T10:00:00-03:00",
      status: i < 1 ? "cancelled" : "confirmed",
    }),
  ),
];
assert.equal(dayComparison(many, day, zone).cancellationIncrease, true);
const openings = serviceOpenings({
  ...input,
  professionals: [{ id: p, active: true }],
  service: { id: "service", durationMinutes: 30, bufferMinutes: 10 },
  now: Date.parse("2026-11-09T08:00:00-03:00"),
});
assert(openings.length > 0);
assert(
  openings.every(
    (s) =>
      !(
        Date.parse(s.start) < Date.parse(day + "T13:00:00-03:00") &&
        Date.parse(s.end) > Date.parse(day + "T12:00:00-03:00")
      ),
  ),
);
assert(
  openings.every((s) => Date.parse(s.end) - Date.parse(s.start) === 40 * 60000),
);
console.log(
  "Insights: three-visit retention/median, minimum sample comparison, goal progress and service openings passed.",
);

import { validatePushSubscription } from "../lib/saas/automation/push-contract";
const pub = Buffer.alloc(65, 1);
pub[0] = 4;
const subscription = {
  endpoint: "https://fcm.googleapis.com/fcm/send/fixture",
  keys: {
    p256dh: pub.toString("base64url"),
    auth: Buffer.alloc(16, 1).toString("base64url"),
  },
};
assert.equal(
  validatePushSubscription(subscription).endpoint,
  subscription.endpoint,
);
for (const endpoint of [
  "http://fcm.googleapis.com/token",
  "https://127.0.0.1/internal",
  "https://169.254.169.254/metadata",
  "https://fcm.googleapis.com.evil.test/token",
  "https://user:password@fcm.googleapis.com/token",
  "https://fcm.googleapis.com:8443/token",
])
  assert.throws(() => validatePushSubscription({ ...subscription, endpoint }));
assert.throws(() =>
  validatePushSubscription({
    ...subscription,
    keys: { ...subscription.keys, auth: "invalid" },
  }),
);
console.log(
  "Push contract: provider allow-list, HTTPS, credentials/ports, SSRF and encryption-key validation passed. No delivery sent.",
);
