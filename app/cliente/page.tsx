import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth/server';
import { clientWorkspace } from '@/lib/projects/portal';
import { getClientSaaSTenants } from '@/lib/saas/service';
import { ClientChoiceHub } from '@/components/project-portal/client-choice-hub';
import { dateLabel } from '@/lib/projects/model';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requireUser();
  if (user.admin) {
    redirect('/admin');
  }

  const workspace = await clientWorkspace();
  const saasTenants = await getClientSaaSTenants();

  const upcomingProject = workspace.projects
    .filter(p => p.delivery_date && p.status !== 'completed')
    .map(p => p.delivery_date!)
    .sort()[0];

  const upcomingDateStr = upcomingProject ? dateLabel(upcomingProject) : null;

  return (
    <ClientChoiceHub
      clientName={workspace.client.name}
      activeProjectsCount={workspace.projects.length}
      upcomingDeliveryDate={upcomingDateStr}
      saasTenants={saasTenants}
    />
  );
}
