import type { Metadata } from 'next';
import { AdminPortalShell } from '@/components/project-portal/portal-shell';
import { requireUser } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Meu Estúdio | OpenPage',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireUser(true);
  return <AdminPortalShell>{children}</AdminPortalShell>;
}
