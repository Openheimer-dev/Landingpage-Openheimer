import { siteToken } from '../lib/saas/site-bookings-contract.ts';

const tenantId = process.argv[2];
const secret = process.env.SAAS_SITE_BOOKING_SECRET;
if (!tenantId || !secret) {
  process.stderr.write('Usage: SAAS_SITE_BOOKING_SECRET=<server secret> node --import tsx scripts/issue_site_booking_token.mjs <tenant UUID>\n');
  process.exit(1);
}
try {
  process.stdout.write(`${siteToken(secret, tenantId)}\n`);
} catch {
  process.stderr.write('Invalid tenant UUID or secret configuration.\n');
  process.exit(1);
}
