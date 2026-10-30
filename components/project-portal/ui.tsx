import Link from 'next/link';
import { PageFrame } from '@/components/page-frame';
import { logout } from '@/lib/projects/actions';
import { type Project,type Step,progress,labels,dateLabel } from '@/lib/projects/model';
import s from './portal.module.css';
export {s};
export function Frame({title,admin=false,children}:{title:string;admin?:boolean;children:React.ReactNode}){
 return <PageFrame title={title} eyebrow={admin?'GESTÃO DE PROJETOS':'ÁREA DO CLIENTE'}><section className={`container ${s.content}`}><nav className={s.nav} aria-label="Portal">{admin?<><Link href="/admin">Visão geral</Link><Link href="/admin/clientes">Clientes</Link><Link href="/admin/projetos">Projetos</Link></>:<Link href="/cliente">Meus projetos</Link>}<Link href="/">Voltar ao site</Link></nav>{children}</section></PageFrame>;
}
export function Unconfigured(){return <Frame title="Seu projeto, mais perto."><article className={s.card}><h2>Estou preparando este espaço.</h2><p>O portal de acompanhamento ainda não está disponível. Fale comigo pelo WhatsApp para acompanhar seu projeto.</p><Link className="button" href="/contato">Conversar comigo</Link></article></Frame>;}
export function SignOut(){return <form action={logout}><button className="button">Sair da conta</button></form>;}
export function Progress({steps}:{steps:Step[]}){const value=progress(steps);return <div><progress className={s.progress} value={value} max={100} aria-label="Conclusão das etapas"/><p>{value}% · {steps.filter(step=>step.status==='completed').length} de {steps.length} etapas concluídas</p></div>;}
export function ProjectCard({project,steps}:{project:Project;steps:Step[]}){return <article className={s.card}><h2><Link href={`/cliente/projetos/${project.id}`}>{project.name}</Link></h2><p>{labels[project.status]}</p><Progress steps={steps}/>{project.delivery_date&&<p>Previsão de entrega: {dateLabel(project.delivery_date)}</p>}<Link href={`/cliente/projetos/${project.id}`}>Acompanhar projeto →</Link></article>;}
