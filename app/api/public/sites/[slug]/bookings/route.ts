import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { saasCustomers, saasProfessionals, saasServices, saasTenants } from "@/lib/db/schema";
import { waitlist } from "@/lib/db/automation-schema";
import { reserveAppointment } from "@/lib/saas/automation/booking";
import { dayInZone, shiftDay } from "@/lib/saas/automation/engine";
import { parseSiteBooking, siteRequestId, validSiteSlug, validSiteToken } from "@/lib/saas/site-bookings-contract";

export const runtime = "nodejs";
const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const reply = (body: object, status: number) => Response.json(body, { status, headers });

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  // The capability is intended for the linked website's server, never browser JavaScript.
  const secret = process.env.SAAS_SITE_BOOKING_SECRET;
  if (process.env.SAAS_SITE_BOOKINGS_ENABLED !== "true" || !secret || secret.length < 32)
    return reply({ error: "Integration unavailable" }, 503);
  const { slug } = await params;
  if (!validSiteSlug(slug)) return reply({ error: "Not found" }, 404);
  const [tenant] = await db().select().from(saasTenants).where(eq(saasTenants.slug, slug)).limit(1);
  if (!tenant || tenant.status !== "active" || !["barbershop", "dentist", "clinic"].includes(tenant.business_type))
    return reply({ error: "Not found" }, 404);
  const bearer = request.headers.get("authorization")?.match(/^Bearer ([a-f0-9]{64})$/i)?.[1] || "";
  if (!validSiteToken(secret, tenant.id, bearer)) return reply({ error: "Unauthorized" }, 401);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return reply({ error: "JSON required" }, 415);
  if (Number(request.headers.get("content-length") || 0) > 4096)
    return reply({ error: "Request too large" }, 413);

  let input;
  try {
    const raw = await request.text();
    if (raw.length > 4096) return reply({ error: "Request too large" }, 413);
    input = parseSiteBooking(JSON.parse(raw));
  } catch {
    return reply({ error: "Invalid booking request" }, 400);
  }
  const recordId = siteRequestId(secret, tenant.id, input.idempotencyKey);
  if (input.intent === "appointment") {
    try {
      const result = await reserveAppointment({
        tenant,
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        serviceId: input.serviceId,
        professionalId: input.professionalId,
        scheduledAt: input.scheduledAt!,
        notes: input.notes || "",
        idempotencyId: recordId,
      });
      return reply({ id: result.id, status: result.status }, 200);
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (/Slot unavailable|No professional available|opening hours|future appointment/.test(message))
        return reply({ error: "Slot unavailable" }, 409);
      if (/Idempotency key reused|Active service required/.test(message))
        return reply({ error: "Invalid booking request" }, 400);
      return reply({ error: "Booking failed" }, 500);
    }
  }

  const requestedDay = input.day!;
  const today = dayInZone(Date.now(), tenant.timezone);
  if (requestedDay < today || requestedDay > shiftDay(today, 366))
    return reply({ error: "Day outside booking window" }, 400);
  try {
    const result = await db().transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${tenant.id},0))`);
      const [existing] = await tx.select().from(waitlist).where(and(eq(waitlist.id, recordId), eq(waitlist.tenant_id, tenant.id))).limit(1);
      if (existing) {
        const [owner] = await tx.select({ phone: saasCustomers.phone }).from(saasCustomers).where(and(eq(saasCustomers.id, existing.customer_id), eq(saasCustomers.tenant_id, tenant.id))).limit(1);
        if (existing.day !== requestedDay || existing.service_id !== input.serviceId || existing.professional_id !== (input.professionalId || null) || owner?.phone !== input.customerPhone)
          throw new Error("Idempotency key reused");
        return { id: existing.id, status: existing.status };
      }
      const [service] = await tx.select().from(saasServices).where(and(eq(saasServices.id, input.serviceId), eq(saasServices.tenant_id, tenant.id), eq(saasServices.active, true))).limit(1);
      if (!service) throw new Error("Invalid service");
      if (input.professionalId) {
        const [professional] = await tx.select().from(saasProfessionals).where(and(eq(saasProfessionals.id, input.professionalId), eq(saasProfessionals.tenant_id, tenant.id), eq(saasProfessionals.active, true))).limit(1);
        if (!professional) throw new Error("Invalid professional");
      }
      let [customer] = await tx.select().from(saasCustomers).where(and(eq(saasCustomers.tenant_id, tenant.id), eq(saasCustomers.phone, input.customerPhone))).limit(1);
      if (!customer) [customer] = await tx.insert(saasCustomers).values({ tenant_id: tenant.id, name: input.customerName, phone: input.customerPhone }).returning();
      await tx.insert(waitlist).values({
        id: recordId, tenant_id: tenant.id, customer_id: customer.id,
        service_id: service.id, professional_id: input.professionalId || null,
        day: requestedDay,
      });
      return { id: recordId, status: "waiting" };
    });
    return reply(result, 200);
  } catch (error) {
    if (error instanceof Error && /Idempotency key reused|Invalid service|Invalid professional/.test(error.message))
      return reply({ error: "Invalid booking request" }, 400);
    return reply({ error: "Waitlist request failed" }, 500);
  }
}
