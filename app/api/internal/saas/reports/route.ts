import { timingSafeEqual } from "node:crypto";
import { runOperationalScheduler } from "@/lib/saas/automation/scheduler";
export const runtime = "nodejs";
export const maxDuration = 60;
export async function POST(request: Request) {
  const secret = process.env.SAAS_CRON_SECRET;
  if (process.env.SAAS_AUTOMATIONS_ENABLED !== "true" || !secret)
    return Response.json({ error: "Scheduler disabled" }, { status: 503 });
  const provided = request.headers.get("authorization") || "",
    expected = `Bearer ${secret}`;
  if (
    Buffer.byteLength(provided) !== Buffer.byteLength(expected) ||
    !timingSafeEqual(Buffer.from(provided), Buffer.from(expected))
  )
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  const result = await runOperationalScheduler();
  return Response.json(result, { headers: { "Cache-Control": "no-store" } });
}
