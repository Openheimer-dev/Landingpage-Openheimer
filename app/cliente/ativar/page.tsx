import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth/server';
import { validateInvitationToken } from '@/lib/projects/invitations';
import { ActivateExperience } from '@/components/project-portal/activate-experience';

export const metadata: Metadata = {
  title: 'Ativar Acesso — OpenPage',
  description: 'Ativação do seu acesso exclusivo ao portal de clientes OpenPage.',
};

export default async function AtivarPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const user = await currentUser();
  if (user) {
    redirect(user.admin ? '/admin' : '/cliente');
  }

  const params = await searchParams;
  const token = params.token?.trim() || '';

  if (!token) {
    return (
      <ActivateExperience
        token=""
        error="Nenhum código de ativação foi informado no endereço."
      />
    );
  }

  const validation = await validateInvitationToken(token);

  return (
    <ActivateExperience
      token={token}
      client={validation.client}
      error={validation.error}
      expired={validation.expired}
      alreadyAccepted={validation.alreadyAccepted}
    />
  );
}
