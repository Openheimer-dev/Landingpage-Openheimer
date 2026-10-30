import {portalConfigured,session,check} from '@/lib/projects/server';
import {Frame,Unconfigured,ProjectCard,SignOut,s} from '@/components/project-portal/ui';
export default async function Page({searchParams}:{searchParams:Promise<{notice?:string}>}){
 if(!portalConfigured())return <Unconfigured/>;
 const {db}=await session();const {notice}=await searchParams;
 const {data:projects,error}=await db.from('client_projects').select('*').order('updated_at',{ascending:false});check(error);
 const {data:steps,error:stepError}=await db.from('project_steps').select('*').order('position');check(stepError);
 return <Frame title="Acompanhe seu projeto.">{notice&&<p role="status">{notice}</p>}{!projects?.length&&<p className={s.card}>Ainda não há projetos disponíveis para esta conta. Se você já combinou um projeto comigo, fale pelo WhatsApp para conferir o acesso.</p>}<div className={s.grid}>{projects?.map(p=><ProjectCard key={p.id} project={p} steps={(steps||[]).filter(step=>step.project_id===p.id)}/>)}</div><SignOut/></Frame>;
}
