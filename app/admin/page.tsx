import {requireUser} from '@/lib/auth/server';
import {Frame,s} from '@/components/project-portal/ui';
import {db} from '@/lib/db';
import {clients,projects,steps,updates,tickets,conversations} from '@/lib/db/schema';
import {count,eq,ne,desc} from 'drizzle-orm';
import {dateLabel} from '@/lib/projects/model';
import Link from 'next/link';
import w from '@/components/project-portal/workspace.module.css';
export default async function Page(){
 await requireUser(true);const database=db();
 const [customerCount,activeCount,completedCount,approvals,openTickets,news,waiting]=await Promise.all([
 database.select({total:count()}).from(clients),database.select({total:count()}).from(projects).where(eq(projects.status,'in_progress')),
 database.select({total:count()}).from(projects).where(eq(projects.status,'completed')),database.select({total:count()}).from(steps).where(eq(steps.status,'awaiting_approval')),
 database.select({total:count()}).from(tickets).where(ne(tickets.status,'resolved')),database.select().from(updates).orderBy(desc(updates.created_at)).limit(5),database.select({total:count()}).from(conversations).where(eq(conversations.status,'waiting_for_owner'))]);
 const metrics=[['Conversas aguardando minha resposta',waiting[0].total],['Clientes cadastrados',customerCount[0].total],['Projetos em andamento',activeCount[0].total],['Projetos concluídos',completedCount[0].total],['Etapas aguardando aprovação',approvals[0].total],['Solicitações abertas',openTickets[0].total]];
 return <Frame title="Meu estúdio, em movimento." admin><p className={w.muted}>Uma visão dos projetos, clientes e próximas conversas.</p><div className={w.stats}>{metrics.map(([label,total])=><div className={w.stat} key={label}><span>{label}</span><strong>{total}</strong></div>)}</div><div className={s.row}><Link className="button" href="/admin/clientes">Cadastrar cliente</Link><Link className="button" href="/admin/projetos">Gerenciar projetos</Link></div><article className={s.card}><h2>Atualizações recentes</h2>{!news.length&&<p className={w.muted}>Nenhuma atualização publicada ainda.</p>}{news.map(n=><div key={n.id}><time>{dateLabel(n.created_at)}</time><p>{n.body}</p><Link href={`/admin/projetos/${n.project_id}`}>Abrir projeto →</Link></div>)}</article></Frame>;
}
