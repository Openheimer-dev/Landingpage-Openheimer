import assert from "node:assert/strict";
import { deriveNotificationEvents } from "../lib/saas/notification-events";

const now = new Date("2026-11-12T12:00:00.000Z");
const day = 86400000;
const current = Array.from({ length: 12 }, (_, index) => ({ status: index < 4 ? "cancelled" : "confirmed", created_at: new Date(now.getTime() - (index + 1) * day).toISOString() }));
const previous = Array.from({ length: 12 }, (_, index) => ({ status: index === 0 ? "cancelled" : "confirmed", created_at: new Date(now.getTime() - (index + 15) * day).toISOString() }));
const input = {
  orders: [{ id: "order-1", created_at: now.toISOString() }],
  appointments: [{ id: "appointment-1", created_at: now.toISOString(), status: "confirmed" }],
  reports: [{ id: "report-1", created_at: now.toISOString() }],
  cancellationHistory: [...current, ...previous], now, canManage: true,
};
const events = deriveNotificationEvents(input);
assert.deepEqual(events.map(event => event.kind).sort(), ["appointment", "cancellations", "order", "report"]);
assert(events.every(event => !JSON.stringify(event).includes("customer")));
assert.equal(deriveNotificationEvents(input).find(event => event.kind === "cancellations")?.key, events.find(event => event.kind === "cancellations")?.key);
assert.equal(deriveNotificationEvents({ ...input, now: new Date(now.getTime() + day) }).find(event => event.kind === "cancellations")?.key, events.find(event => event.kind === "cancellations")?.key);
assert(!deriveNotificationEvents({ ...input, cancellationHistory: current.slice(0, 2) }).some(event => event.kind === "cancellations"));
assert(!deriveNotificationEvents({ ...input, canManage: false }).some(event => event.category !== "operations"));
assert.equal(deriveNotificationEvents({ ...input, orders: [], appointments: [], reports: [], cancellationHistory: [] }).length, 0);
console.log("PASS notification sources, minimum sample, deterministic deduplication and role filtering.");
