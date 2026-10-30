import { requireUser } from '@/lib/firebase/server';
import { Unconfigured } from '@/components/project-portal/ui';

// Firebase session is required; persistence is still awaiting migration.
export default async function Page() {
  await requireUser(false);
  return <Unconfigured />;
}
