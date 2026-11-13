import assert from "node:assert/strict";
import { countryDefaults, regionalLocale, isSupportedSaasCurrency, isValidSaasTimezone } from "../lib/saas/regional-settings";
import { formatSaasMoney } from "../lib/saas/i18n";
import { getVisionTokens } from "../components/saas/vision-theme";

for (const [country, locale, currency, zone] of [
  ["BR", "pt-BR", "BRL", "America/Sao_Paulo"],
  ["US", "en-US", "USD", "America/New_York"],
  ["CA", "en-CA", "CAD", "America/Toronto"],
  ["MX", "es-MX", "MXN", "America/Mexico_City"],
  ["AR", "es-AR", "ARS", "America/Argentina/Buenos_Aires"],
  ["ES", "es-ES", "EUR", "Europe/Madrid"],
  ["GB", "en-GB", "GBP", "Europe/London"],
  ["PT", "pt-PT", "EUR", "Europe/Lisbon"],
]) {
  assert.deepEqual(countryDefaults(country), { country, known: true, locale, currency, timezone: zone });
  assert(isSupportedSaasCurrency(currency));
  assert(isValidSaasTimezone(zone));
}
assert.equal(regionalLocale("CA", "fr-ca"), "fr-CA");
assert.equal(regionalLocale("MX", "es"), "es-MX");
assert.equal(countryDefaults("XX").known, false);
assert.equal(isSupportedSaasCurrency("JPY"), false);
assert.match(formatSaasMoney(4000, "BRL", "en"), /40/);
assert.equal(getVisionTokens({ primary: "#6f4e37" }).tone, "dark");
console.log("PASS regional defaults, currencies, editable zones and existing BRL values.");
