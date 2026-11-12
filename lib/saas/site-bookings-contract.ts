import { createHmac, timingSafeEqual } from "node:crypto";

const uuid = /^[\da-f]{8}-[\da-f]{4}-[1-5][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
const slug = /^[a-z0-9][a-z0-9_-]{1,100}$/;
const day = /^\d{4}-\d{2}-\d{2}$/;

export type SiteBookingRequest = {
  idempotencyKey: string;
  intent: "appointment" | "waitlist";
  customerName: string;
  customerPhone: string;
  serviceId: string;
  professionalId?: string;
  scheduledAt?: string;
  day?: string;
  notes?: string;
};

export function validSiteSlug(value: string) { return slug.test(value); }

export function parseSiteBooking(value: unknown): SiteBookingRequest {
  if (!value || typeof value !== "object") throw new Error("Invalid request");
  const v = value as Record<string, unknown>;
  if (v.intent !== "appointment" && v.intent !== "waitlist") throw new Error("Invalid intent");
  if (typeof v.idempotencyKey !== "string" || !uuid.test(v.idempotencyKey)) throw new Error("Invalid idempotency key");
  if (typeof v.customerName !== "string" || v.customerName.trim().length < 2 || v.customerName.length > 160) throw new Error("Invalid name");
  if (typeof v.customerPhone !== "string" || !/^\+?[\d ()-]{8,30}$/.test(v.customerPhone)) throw new Error("Invalid phone");
  if (typeof v.serviceId !== "string" || !uuid.test(v.serviceId)) throw new Error("Invalid service");
  if (v.professionalId != null && (typeof v.professionalId !== "string" || !uuid.test(v.professionalId))) throw new Error("Invalid professional");
  if (v.notes != null && (typeof v.notes !== "string" || v.notes.length > 500)) throw new Error("Invalid notes");
  if (v.intent === "appointment" && (typeof v.scheduledAt !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(v.scheduledAt))) throw new Error("Invalid appointment time");
  if (v.intent === "waitlist" && (typeof v.day !== "string" || !day.test(v.day) || new Date(`${v.day}T00:00:00Z`).toISOString().slice(0, 10) !== v.day)) throw new Error("Invalid day");
  return {
    idempotencyKey: v.idempotencyKey,
    intent: v.intent,
    customerName: v.customerName.trim(),
    customerPhone: v.customerPhone.trim(),
    serviceId: v.serviceId,
    professionalId: typeof v.professionalId === "string" ? v.professionalId : undefined,
    scheduledAt: typeof v.scheduledAt === "string" ? v.scheduledAt : undefined,
    day: typeof v.day === "string" ? v.day : undefined,
    notes: typeof v.notes === "string" ? v.notes.trim() : undefined,
  };
}

export function siteToken(secret: string, tenantId: string) {
  if (secret.length < 32 || !uuid.test(tenantId)) throw new Error("Site booking secret is not configured");
  return createHmac("sha256", secret).update(`openpage:site-booking:v1:${tenantId}`).digest("hex");
}

export function validSiteToken(secret: string, tenantId: string, supplied: string) {
  if (!/^[\da-f]{64}$/i.test(supplied)) return false;
  const expected = Buffer.from(siteToken(secret, tenantId), "hex");
  return timingSafeEqual(expected, Buffer.from(supplied, "hex"));
}

export function siteRequestId(secret: string, tenantId: string, key: string) {
  if (!uuid.test(key)) throw new Error("Invalid idempotency key");
  const bytes = createHmac("sha256", secret).update(`openpage:site-request:v1:${tenantId}:${key}`).digest().subarray(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
