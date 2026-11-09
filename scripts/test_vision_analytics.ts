import assert from "node:assert/strict";
import { operationalSeries } from "../lib/saas/vision-analytics";
import type { SaasOperationalData } from "../lib/saas/types";
const now = new Date("2026-11-09T15:00:00Z");
const data = {
  tenant: { businessType: "coffee_shop", timezone: "America/Sao_Paulo" },
  orders: [],
  appointments: [],
} as unknown as SaasOperationalData;
assert.equal(operationalSeries(data, now).rate, null);
data.orders = [
  { createdAt: "2026-11-09T12:00:00Z", status: "received", totalCents: 1000 },
  { createdAt: "2026-11-09T13:00:00Z", status: "cancelled", totalCents: 9000 },
  { createdAt: "2026-11-09T01:00:00Z", status: "completed", totalCents: 2500 },
] as SaasOperationalData["orders"];
let result = operationalSeries(data, now);
assert.equal(result.rate, 33);
assert.equal(result.revenue, 2500);
assert.equal(result.series.at(-1)?.revenue, 0);
assert.equal(result.series.at(-2)?.revenue, 2500);
data.orders = [
  { createdAt: "2026-11-09T12:00:00Z", status: "received", totalCents: 1000 },
] as SaasOperationalData["orders"];
assert.equal(operationalSeries(data, now).rate, 0);
for (const niche of ["barbershop", "dentist", "clinic"] as const) {
  data.tenant.businessType = niche;
  assert.equal(operationalSeries(data, now).rate, null);
  assert.equal(operationalSeries(data, now).revenue, 0);
}
console.log(
  "PASS: actual analytics empty/null, real zero, completed-only revenue, timezone day boundary, scheduling/order separation.",
);
