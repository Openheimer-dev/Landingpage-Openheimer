import 'server-only';
import { createNeonAuth } from '@neondatabase/auth/next/server';
import { redirect } from 'next/navigation';
import { and, eq, or, isNull } from 'drizzle-orm';
import { db } from '@/lib/db';
import { clients } from '@/lib/db/schema';

export function getAuth() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  if (!baseUrl || !secret || secret.length < 32) throw new Error('Configure NEON_AUTH_BASE_URL e NEON_AUTH_COOKIE_SECRET no servidor.');
  return createNeonAuth({ baseUrl, cookies: { secret } });
}
export async function currentUser() {
  if (!process.env.NEON_AUTH_BASE_URL || !process.env.NEON_AUTH_COOKIE_SECRET) return null;
  const { data, error } = await getAuth().getSession();
  if (error || !data?.user || !data.user.emailVerified) return null;
  const user = data.user;
  const admin = (user as { role?: string }).role === 'admin';
  if (!admin) {
    const [client] = await db().select({ id: clients.id }).from(clients).where(and(eq(clients.email,user.email.toLowerCase()),eq(clients.enabled,true),or(isNull(clients.user_id),eq(clients.user_id,user.id)))).limit(1);
    if (!client) return null;
  }
  return { id: user.id, email: user.email, name: user.name, admin };
}
export async function requireUser(admin = false) {
  const user = await currentUser();
  if (!user) redirect('/cliente/entrar');
  if (admin && !user.admin) redirect('/cliente');
  return user;
}
