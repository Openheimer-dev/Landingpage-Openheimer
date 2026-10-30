import Link from 'next/link';
import {clientWorkspace} from '@/lib/projects/portal';
import {Frame,ProjectCard,s} from './ui';
import {dateLabel} from '@/lib/projects/model';
import {whatsappUrl} from '@/lib/site-config';
import w from './workspace.module.css';
import {ProjectRefresh} from './project-refresh';
export async function ClientDashboard({listOnly=false}:{listOnly?:boolean}) {
 const data=await clientWorkspace();const upcoming=data.projects.filter(p=>p.delivery_date&&p.status!=='completed').map(p=>p.delivery_date!).sort()[0];const latest=data.updates[0];
 return <Frame title={listOnly?'Meus projetos':`Olá, ${data.client.name.split(' ')[0]}.`}><ProjectRefresh/><p className={w.muted}>Acompanhe seus projetos e todas as novidades em um só lugar.</p>{!listOnly&&<div className={w.stats}><div className={w.stat}><span>Meus projetos</span><strong>{data.projects.length}</strong></div><div className={w.stat}><span>Em andamento</span><strong>{data.projects.filter(p=>p.status==='in_progress').length}</strong></div><div className={w.stat}><span>Próxima entrega</span><strong>{upcoming?dateLabel(upcoming):'A combinar'}</strong></div><div className={w.stat}><span>Última atualização</span><strong>{latest?dateLabel(latest.created_at):'Sem novidades'}</strong></div></div>}{!data.projects.length?<div className={w.empty}><h2>Seu espaço está pronto.</h2><p>Quando seu projeto for cadastrado, você poderá acompanhar todas as etapas por aqui.</p><a className="button" href={whatsappUrl()||'/contato'}>Conversar pelo WhatsApp</a></div>:<div className={s.grid}>{data.projects.map(project=><ProjectCard key={project.id} project={project} steps={data.steps.filter(step=>step.project_id===project.id)}/>)}</div>}{latest&&!listOnly&&<article className={s.card}><span className={w.pill}>Última novidade</span><p className={s.update}>{latest.body}</p><Link href="/cliente/atualizacoes">Ver todas as atualizações →</Link></article>}</Frame>;
}
