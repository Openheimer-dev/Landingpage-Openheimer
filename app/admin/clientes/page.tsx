import { requireUser } from '@/lib/auth/server';
import { Frame, s } from '@/components/project-portal/ui';
import { ClientForm, InviteForm } from '@/components/project-portal/forms';
import { db } from '@/lib/db';
import { clients } from '@/lib/db/schema';

// Firebase session is required; persistence is still awaiting migration.
export default async function Page() {
  await requireUser(true);
  const rows = await db().select().from(clients);
  return <Frame title="Clientes" admin><article className={s.card}><h2>Cadastrar cliente</h2><ClientForm /></article>{rows.map(client => <article className={s.card} key={client.id}><p>{client.email}</p><details><summary>Editar dados e acesso</summary><ClientForm client={client}/></details>{client.enabled&&<InviteForm id={client.id}/>}</article>)}</Frame>;
}
