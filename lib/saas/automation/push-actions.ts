"use server";
import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth/server";
import { pushSubscriptions } from "@/lib/db/automation-schema";
import { verifyTenantAccess } from "../service";
import { validatePushSubscription } from "./push-contract";
async function identity(tenantId: string) {
  const { tenant } = await verifyTenantAccess(tenantId);
  const actor = await currentUser();
  if (!actor || tenant.status !== "active")
    throw new Error("Active tenant and session required");
  return actor;
}
export async function getPushPreferences(tenantId: string) {
  const actor = await identity(tenantId);
  const rows = await db()
    .select({
      morning: pushSubscriptions.morning,
      evening: pushSubscriptions.evening,
    })
    .from(pushSubscriptions)
    .where(
      and(
        eq(pushSubscriptions.tenant_id, tenantId),
        eq(pushSubscriptions.user_id, actor.id),
      ),
    );
  return {
    enabled:
      process.env.SAAS_PUSH_ENABLED === "true" &&
      !!process.env.VAPID_PUBLIC_KEY &&
      !!process.env.VAPID_PRIVATE_KEY &&
      !!process.env.VAPID_SUBJECT,
    publicKey: process.env.VAPID_PUBLIC_KEY || "",
    morning: rows.some((r) => r.morning),
    evening: rows.some((r) => r.evening),
  };
}
export async function savePushPreferences(input: {
  tenantId: string;
  subscription: unknown;
  morning: boolean;
  evening: boolean;
}) {
  const actor = await identity(input.tenantId);
  if (process.env.SAAS_PUSH_ENABLED !== "true")
    throw new Error("Push disabled");
  const subscription = validatePushSubscription(input.subscription);
  const values = {
    tenant_id: input.tenantId,
    user_id: actor.id,
    endpoint: subscription.endpoint,
    p256dh: subscription.keys.p256dh,
    auth: subscription.keys.auth,
    morning: input.morning === true,
    evening: input.evening === true,
  };
  await db()
    .insert(pushSubscriptions)
    .values(values)
    .onConflictDoUpdate({
      target: [
        pushSubscriptions.tenant_id,
        pushSubscriptions.user_id,
        pushSubscriptions.endpoint,
      ],
      set: values,
    });
}
export async function disablePushPreferences(tenantId: string) {
  const actor = await identity(tenantId);
  await db()
    .update(pushSubscriptions)
    .set({ morning: false, evening: false })
    .where(
      and(
        eq(pushSubscriptions.tenant_id, tenantId),
        eq(pushSubscriptions.user_id, actor.id),
      ),
    );
}
