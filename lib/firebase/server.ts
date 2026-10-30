import 'server-only';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const sessionCookie = 'openpage_session';
export const sessionDuration = 5 * 24 * 60 * 60 * 1000;
export const serverAuthConfigured = () => Boolean(process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY);
export function getServerAuth() {
  if (!serverAuthConfigured()) throw new Error('Autenticação do servidor ainda não configurada.');
  const name = 'openpage-server';
  const app = getApps().find(app => app.name === name) ?? initializeApp({
    credential: cert({
      projectId: 'openpage-49620',
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
      privateKey: process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, '\n'),
    }),
  }, name);
  return getAuth(app);
}
export async function currentUser() {
  if (!serverAuthConfigured()) return null;
  const cookie = (await cookies()).get(sessionCookie)?.value;
  if (!cookie) return null;
  try {
    const user = await getServerAuth().verifySessionCookie(cookie, true);
    return user.email_verified === true ? user : null;
  } catch { return null; }
}
export async function requireUser(admin = false) {
  const user = await currentUser();
  if (!user) redirect('/cliente/entrar');
  if (admin && user.admin !== true) redirect('/cliente');
  return user;
}
