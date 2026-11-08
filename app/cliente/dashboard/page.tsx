import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth/server';
import { ClientDashboard } from '@/components/project-portal/client-dashboard';
import { ArrowLeft } from 'lucide-react';
import w from '@/components/project-portal/workspace.module.css';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requireUser();
  if (user.admin) {
    redirect('/admin');
  }

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <Link
          href="/cliente"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
            color: '#E8D8BE',
            textDecoration: 'none',
            fontWeight: 600,
            padding: '6px 12px',
            borderRadius: 8,
            background: 'rgba(232, 216, 190, 0.08)',
            border: '1px solid rgba(232, 216, 190, 0.2)',
          }}
        >
          <ArrowLeft size={14} />
          <span>Voltar à central OpenPage</span>
        </Link>
      </div>

      <ClientDashboard />
    </div>
  );
}
