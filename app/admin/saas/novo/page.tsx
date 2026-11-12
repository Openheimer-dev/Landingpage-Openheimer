import React from 'react';
import { requireUser } from '@/lib/auth/server';
import { db } from '@/lib/db';
import { clients, projects } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { Frame } from '@/components/project-portal/ui';
import { SaasWizard } from '@/components/admin/saas-wizard';

export const metadata = {
  title: 'Criar Novo SaaS — Assistente OpenPage',
};

export default async function AdminNovoSaasPage() {
  await requireUser(true);
  const database = db();

  const [clientRows, projectRows] = await Promise.all([
    database
      .select({
        id: clients.id,
        name: clients.name,
        email: clients.email,
        country_code: clients.country_code,
        preferred_locale: clients.preferred_locale,
      })
      .from(clients)
      .where(eq(clients.enabled, true))
      .orderBy(clients.name),
    database
      .select({
        id: projects.id,
        client_id: projects.client_id,
        name: projects.name,
      })
      .from(projects)
      .orderBy(projects.name),
  ]);

  return (
    <Frame title="Criar Novo SaaS — Assistente Multi-Nicho" admin>
      <SaasWizard clients={clientRows} projects={projectRows} />
    </Frame>
  );
}
