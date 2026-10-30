import { requireUser } from '@/lib/auth/server';
import Link from 'next/link';
import { Frame, s } from '@/components/project-portal/ui';
import { ProjectForm } from '@/components/project-portal/forms';
import { db } from '@/lib/db';
import { clients, projects } from '@/lib/db/schema';

// Firebase session is required; persistence is still awaiting migration.
export default async function Page() {
  await requireUser(true);
  const database = db(); const customers = await database.select().from(clients); const rows = await database.select().from(projects);
  return <Frame title="Projetos" admin><article className={s.card}>{customers.length ? <ProjectForm clients={customers}/> : <p>Cadastre um cliente para criar o primeiro projeto.</p>}</article>{rows.map(project => <article className={s.card} key={project.id}><Link href={`/admin/projetos/${project.id}`}>{project.name}</Link><ProjectForm clients={customers} project={project}/></article>)}</Frame>;
}
