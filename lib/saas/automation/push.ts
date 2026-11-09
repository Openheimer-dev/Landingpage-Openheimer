import "server-only";
import webpush from "web-push";
import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { clients, saasTenants, saasMemberships } from "@/lib/db/schema";
import {
  pushSubscriptions,
  pushDeliveries,
  operationalReports,
} from "@/lib/db/automation-schema";
import { validatePushSubscription } from "./push-contract";
/** Generic notifications only: no customer names, financial values or access tokens in lock-screen payloads. */
export async function dispatchReportNotifications(now = new Date()) {
  if (
    process.env.SAAS_PUSH_ENABLED !== "true" ||
    !process.env.VAPID_PUBLIC_KEY ||
    !process.env.VAPID_PRIVATE_KEY ||
    !process.env.VAPID_SUBJECT
  )
    return { sent: 0, failed: 0, disabled: true };
  const database = db(),
    reports = await database
      .select()
      .from(operationalReports)
      .where(
        gte(
          operationalReports.created_at,
          new Date(now.getTime() - 86400000).toISOString(),
        ),
      );
  let sent = 0,
    failed = 0;
  const deadline = Date.now() + 45000;
  reportLoop: for (const report of reports) {
    const subscriptions = await database
      .select()
      .from(pushSubscriptions)
      .where(
        and(
          eq(pushSubscriptions.tenant_id, report.tenant_id),
          report.kind === "briefing"
            ? eq(pushSubscriptions.morning, true)
            : eq(pushSubscriptions.evening, true),
        ),
      );
    for (const subscription of subscriptions) {
      if (Date.now() > deadline) break reportLoop;
      // Recheck ownership/membership at delivery time, so removed users no longer receive notices.
      const [owner] = await database
        .select({
          userId: clients.user_id,
          enabled: clients.enabled,
          locale: clients.preferred_locale,
          status: saasTenants.status,
        })
        .from(saasTenants)
        .innerJoin(clients, eq(clients.id, saasTenants.client_id))
        .where(eq(saasTenants.id, report.tenant_id));
      const [member] = await database
        .select()
        .from(saasMemberships)
        .where(
          and(
            eq(saasMemberships.tenant_id, report.tenant_id),
            eq(saasMemberships.user_id, subscription.user_id),
            eq(saasMemberships.status, "active"),
          ),
        )
        .limit(1);
      const [recipient] = await database
        .select({ id: clients.id })
        .from(clients)
        .where(
          and(
            eq(clients.user_id, subscription.user_id),
            eq(clients.enabled, true),
          ),
        )
        .limit(1);
      if (!recipient) continue;
      if (
        !owner?.enabled ||
        owner.status !== "active" ||
        (owner.userId !== subscription.user_id && !member)
      )
        continue;
      await database.transaction(async (tx) => {
        // Serializes dispatches; a failed delivery is retried at most three times. Protocol is at-least-once.
        await tx.execute(
          sql`select pg_advisory_xact_lock(hashtextextended(${report.id + subscription.id},0))`,
        );
        await tx
          .insert(pushDeliveries)
          .values({
            tenant_id: report.tenant_id,
            report_id: report.id,
            subscription_id: subscription.id,
          })
          .onConflictDoNothing({
            target: [pushDeliveries.report_id, pushDeliveries.subscription_id],
          });
        const [delivery] = await tx
          .select()
          .from(pushDeliveries)
          .where(
            and(
              eq(pushDeliveries.report_id, report.id),
              eq(pushDeliveries.subscription_id, subscription.id),
            ),
          )
          .for("update");
        if (
          delivery.status === "sent" ||
          delivery.status === "expired" ||
          delivery.attempts >= 3
        )
          return;
        try {
          const value = validatePushSubscription({
            endpoint: subscription.endpoint,
            keys: { p256dh: subscription.p256dh, auth: subscription.auth },
          });
          await webpush.sendNotification(
            value,
            JSON.stringify({
              title: "OpenPage",
              body:
                (
                  {
                    en: "Your report is ready",
                    es: "Tu informe está disponible",
                    "fr-ca": "Votre rapport est disponible",
                    "pt-br": "Seu relatório está disponível",
                  } as Record<string, string>
                )[owner.locale] || "Seu relatório está disponível",
              url: `/cliente/saas?tenant=${report.tenant_id}`,
              tag: report.id,
            }),
            {
              TTL: 300,
              timeout: 5000,
              vapidDetails: {
                subject: process.env.VAPID_SUBJECT!,
                publicKey: process.env.VAPID_PUBLIC_KEY!,
                privateKey: process.env.VAPID_PRIVATE_KEY!,
              },
            },
          );
          await tx
            .update(pushDeliveries)
            .set({
              status: "sent",
              attempts: delivery.attempts + 1,
              sent_at: now.toISOString(),
            })
            .where(eq(pushDeliveries.id, delivery.id));
          sent++;
        } catch (error) {
          const status = (error as { statusCode?: number }).statusCode;
          await tx
            .update(pushDeliveries)
            .set({
              status: status === 404 || status === 410 ? "expired" : "failed",
              attempts: delivery.attempts + 1,
            })
            .where(eq(pushDeliveries.id, delivery.id));
          if (status === 404 || status === 410)
            await tx
              .update(pushSubscriptions)
              .set({ morning: false, evening: false })
              .where(eq(pushSubscriptions.id, subscription.id));
          failed++;
        }
      });
    }
  }
  return { sent, failed, disabled: false };
}
