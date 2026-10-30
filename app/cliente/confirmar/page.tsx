import { AuthExperience } from '@/components/project-portal/auth-experience';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth/server';

export default async function Page({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const user = await currentUser();
  if (user) redirect(user.admin ? '/admin' : '/cliente');
  const params = await searchParams;
  return <AuthExperience mode="verify" initialEmail={params.email} />;
}
