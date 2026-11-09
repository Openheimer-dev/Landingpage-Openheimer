import assert from "node:assert/strict";
import { regionalSettings } from "../lib/saas/regional-settings";
import { getVisionTokens } from "../components/saas/vision-theme";
for (const [locale, currency] of [
  ["pt-BR", "BRL"],
  ["en", "USD"],
  ["es", "EUR"],
  ["fr-CA", "CAD"],
])
  assert.equal(regionalSettings(locale).currency, currency);
assert.equal(getVisionTokens({ primary: "#6f4e37" }).tone, "light");
assert.equal(getVisionTokens({ primary: "#14263d" }).tone, "light");
assert.equal(getVisionTokens({ primary: "#e8d8be" }).tone, "dark");
assert.equal(getVisionTokens({ primary: "#6f4e37" }).artTint, "#6f4e37");
console.log(
  "PASS: 4 automatic locale/currency defaults and dark-brand/light-surface theme policy. No FX conversion is performed.",
);
