import 'server-only';
import { eq, and, asc, desc } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth/server';
import { db } from '@/lib/db';
import { clients, projects, steps, updates } from '@/lib/db/schema';
export async function portalProjects() {
  const user = await requireUser();
  const database = db();
  const own = await database.select().from(clients).where(and(eq(clients.email, user.email.toLowerCase()), eq(clients.enabled, true)));
  if (!own.length) return [];
  return database.select().from(projects).where(eq(projects.client_id, own[0].id));
}
export async function projectDetails(id: string) {
  const user = await requireUser();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const database = db();
  const [project] = await database.select().from(projects).where(eq(projects.id, id));
  if (!project) notFound();
  if (!user.admin) {
    const [client] = await database.select().from(clients).where(and(eq(clients.id, project.client_id), eq(clients.email, user.email.toLowerCase()), eq(clients.enabled, true)));
    if (!client) notFound();
  }
  return { project, steps: await database.select().from(steps).where(eq(steps.project_id, id)).orderBy(asc(steps.position)), updates: await database.select().from(updates).where(eq(updates.project_id, id)).orderBy(desc(updates.created_at)) };
}
