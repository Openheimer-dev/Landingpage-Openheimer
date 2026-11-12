const fs = require("node:fs"),
  assert = require("node:assert/strict");
(async () => {
  const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3100";
  let r = await fetch(base + "/api/internal/saas/reports", { method: "POST" });
  assert.equal(
    r.status,
    503,
    "Scheduler must remain disabled without explicit server config",
  );
  r = await fetch(base + "/api/public/sites/!!/region");
  assert.equal(r.status, 404);
  r = await fetch(base + "/admin", { redirect: "manual" });
  const body = await r.text();
  assert(
    r.headers.get("location") === "/cliente/entrar" ||
      body.includes("/cliente/entrar"),
    "Unauthenticated admin request redirects to login, including streamed redirects",
  );
  assert(
    !body.includes('id="admin-content-area"'),
    "Admin navigation must not stream before the authorization check",
  );
  const manifest = JSON.parse(
    fs.readFileSync(".next/server/server-reference-manifest.json", "utf8"),
  );
  for (const name of [
    "saveFinancialEntry",
    "getAutomationData",
    "addToWaitlist",
    "getPushPreferences",
  ]) {
    const entry = Object.entries(manifest.node).find(
      ([, v]) => v.exportedName === name,
    );
    assert(entry);
    r = await fetch(base + "/cliente/saas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Next-Action": entry[0],
        Origin: base,
      },
      body: JSON.stringify([
        name === "getAutomationData" || name === "getPushPreferences"
          ? "c2e33cca-8aff-4c77-9e5b-4e7efa793fe0"
          : { tenantId: "c2e33cca-8aff-4c77-9e5b-4e7efa793fe0" },
      ]),
    });
    assert(
      r.status >= 400 || r.headers.has("x-action-redirect"),
      `${name}: reject missing session`,
    );
  }
  console.log(
    "PASS HTTP: scheduler disabled, invalid public slug rejected, /admin and operational actions reject an unauthenticated caller. No two-account validation claimed.",
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
