import type { Metadata } from 'next';
import { AdminPortalShell } from '@/components/project-portal/portal-shell';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Meu Estúdio | OpenPage',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminPortalShell>{children}</AdminPortalShell>;
}
