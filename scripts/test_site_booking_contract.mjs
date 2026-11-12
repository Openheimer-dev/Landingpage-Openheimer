import assert from 'node:assert/strict';
import { parseSiteBooking, siteRequestId, siteToken, validSiteToken } from '../lib/saas/site-bookings-contract.ts';

const secret = 'test-secret-longer-than-32-characters-not-for-production';
const tenantA = '00000000-0000-4000-8000-000000000001';
const tenantB = '00000000-0000-4000-8000-000000000002';
const requestId = '00000000-0000-4000-8000-000000000003';
const serviceId = '00000000-0000-4000-8000-000000000004';
const token = siteToken(secret, tenantA);
assert(validSiteToken(secret, tenantA, token));
assert(!validSiteToken(secret, tenantB, token));
assert(!validSiteToken(secret, tenantA, 'x'.repeat(64)));
assert.equal(siteRequestId(secret, tenantA, requestId), siteRequestId(secret, tenantA, requestId));
assert.notEqual(siteRequestId(secret, tenantA, requestId), siteRequestId(secret, tenantB, requestId));
assert.equal(parseSiteBooking({
  idempotencyKey: requestId, intent: 'appointment', customerName: 'Cliente Teste',
  customerPhone: '+55 11 90000-0000', serviceId, scheduledAt: '2026-11-20T15:00:00-03:00',
}).intent, 'appointment');
assert.equal(parseSiteBooking({
  idempotencyKey: requestId, intent: 'waitlist', customerName: 'Cliente Teste',
  customerPhone: '+55 11 90000-0000', serviceId, day: '2026-11-20',
}).intent, 'waitlist');
for (const bad of [
  { intent: 'appointment', idempotencyKey: requestId, customerName: 'X', customerPhone: '123', serviceId, scheduledAt: '2026-11-20T15:00:00-03:00' },
  { intent: 'waitlist', idempotencyKey: requestId, customerName: 'Cliente Teste', customerPhone: '+55 11 90000-0000', serviceId, day: '2026-02-31' },
  { intent: 'appointment', idempotencyKey: requestId, customerName: 'Cliente Teste', customerPhone: '+55 11 90000-0000', serviceId: tenantB, scheduledAt: '2026-11-20T15:00' },
]) assert.throws(() => parseSiteBooking(bad));
console.log('PASS site booking contract: tenant tokens, deterministic request IDs, appointment/waitlist validation.');
