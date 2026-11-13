import assert from "node:assert/strict";
import { publicRegionalProfile } from "../lib/saas/public-profile";
const input = {
  slug: "test-store",
  name: "Test",
  locale: "en",
  countryCode: "US",
  currency: "USD",
  timezone: "America/New_York",
  brand: JSON.stringify({
    primary: "#49352b",
    secondary: "#e7c9a5",
    accent: "#a65b35",
    secret: "private",
  }),
  website: "https://customer.example/path",
  websiteStatus: "published",
  status: "active",
  clientEnabled: true,
};
assert.deepEqual(publicRegionalProfile(input), {
  version: 1,
  slug: "test-store",
  name: "Test",
  countryCode: "US",
  locale: "en-US",
  currency: "USD",
  timezone: "America/New_York",
  palette: { primary: "#49352b", secondary: "#e7c9a5", accent: "#a65b35" },
  websiteOrigin: "https://customer.example",
});
for (const patch of [
  { clientEnabled: false },
  { status: "suspended" },
  { websiteStatus: "testing" },
  { website: null },
  { website: "http://insecure.example" },
  { website: "https://user:pass@customer.example" },
])
  assert.equal(publicRegionalProfile({ ...input, ...patch }), null);
assert.deepEqual(
  publicRegionalProfile({ ...input, brand: "broken" })?.palette,
  {},
);
console.log(
  "Public regional profile: explicit public fields, publication gating, HTTPS and private-field exclusion passed.",
);
