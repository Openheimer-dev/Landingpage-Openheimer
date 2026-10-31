import type { Metadata } from 'next';
import { ClientePortalShell } from '@/components/project-portal/portal-shell';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Área do Cliente | OpenPage',
  robots: { index: false, follow: false },
};

export default function ClienteLayout({ children }: { children: React.ReactNode }) {
  return <ClientePortalShell>{children}</ClientePortalShell>;
}
