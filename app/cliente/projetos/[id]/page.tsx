import {notFound} from 'next/navigation';
import {portalConfigured,session,check} from '@/lib/projects/server';
import {Frame,Unconfigured,Progress,s} from '@/components/project-portal/ui';
import {labels,dateLabel} from '@/lib/projects/model';
import {whatsappUrl} from '@/lib/site-config';
export default async function Page({params}:{params:Promise<{id:string}>}){
 if(!portalConfigured())return <Unconfigured/>;
 const {db}=await session();const {id}=await params;
 const {data:project}=await db.from('client_projects').select('*').eq('id',id).maybeSingle();if(!project)notFound();
 const {data:steps,error}=await db.from('project_steps').select('*').eq('project_id',id).order('position');check(error);
 const {data:updates,error:updateError}=await db.from('project_updates').select('*').eq('project_id',id).order('created_at',{ascending:false});check(updateError);
 const whatsapp=whatsappUrl(`Olá, Miguel! Gostaria de conversar sobre meu projeto ${project.name}.`);
 return <Frame title={project.name}><article className={s.card}><p className={s.update}>{project.description}</p><p>Status: <strong>{labels[project.status]}</strong></p><Progress steps={steps||[]}/>{project.delivery_date?<p>Previsão de entrega: {dateLabel(project.delivery_date)}</p>:<p>Previsão de entrega a combinar.</p>}<div className={s.row}>{project.preview_url&&<a className="button" href={project.preview_url} target="_blank" rel="noopener noreferrer">Ver pré-visualização</a>}{whatsapp&&<a className="button" href={whatsapp} target="_blank" rel="noopener noreferrer">Conversar comigo no WhatsApp</a>}</div></article><article className={s.card}><h2>Etapas do desenvolvimento</h2><ol className={s.steps}>{steps?.map(step=><li key={step.id}><strong>{step.position}. {step.name}</strong><p>{labels[step.status]}</p></li>)}</ol></article><article className={s.card}><h2>Últimas atualizações</h2>{!updates?.length&&<p>Vou publicar as novidades do seu projeto aqui.</p>}{updates?.map(u=><div key={u.id}><time dateTime={u.created_at}>{dateLabel(u.created_at)}</time><p className={s.update}>{u.body}</p></div>)}</article></Frame>;
}
