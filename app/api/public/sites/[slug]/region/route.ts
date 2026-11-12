import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { clients, projects, saasTenants } from "@/lib/db/schema";
import { publicRegionalProfile } from "@/lib/saas/public-profile";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!/^[a-z0-9][a-z0-9_-]{1,100}$/.test(slug))
    return Response.json({ error: "Not found" }, { status: 404 });
  const [row] = await db()
    .select({
      slug: saasTenants.slug,
      name: saasTenants.trade_name,
      locale: saasTenants.locale,
      countryCode: saasTenants.country_code,
      currency: saasTenants.currency,
      timezone: saasTenants.timezone,
      brand: saasTenants.brand_theme,
      website: projects.website_url,
      websiteStatus: projects.website_status,
      status: saasTenants.status,
      clientEnabled: clients.enabled,
    })
    .from(saasTenants)
    .innerJoin(clients, eq(clients.id, saasTenants.client_id))
    .innerJoin(
      projects,
      and(
        eq(projects.id, saasTenants.project_id),
        eq(projects.client_id, clients.id),
      ),
    )
    .where(eq(saasTenants.slug, slug))
    .limit(1);
  const profile = row ? publicRegionalProfile(row) : null;
  // No CORS credentials or private cookies: consumed server-to-server by the linked website.
  return Response.json(profile || { error: "Not found" }, {
    status: profile ? 200 : 404,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
