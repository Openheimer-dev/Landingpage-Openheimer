import {portalConfigured,session,check} from '@/lib/projects/server';
import {Frame,Unconfigured,Progress,s} from '@/components/project-portal/ui';
import {ProjectForm,StepForm,UpdateForm} from '@/components/project-portal/forms';
import {dateLabel} from '@/lib/projects/model';
export default async function Page(){
 if(!portalConfigured())return <Unconfigured/>;
 const {db}=await session(true);
 const {data:clients,error}=await db.from('project_clients').select('*').order('name');check(error);
 const {data:projects,error:projectError}=await db.from('client_projects').select('*').order('updated_at',{ascending:false});check(projectError);
 const {data:steps,error:stepError}=await db.from('project_steps').select('*').order('position');check(stepError);
 const {data:updates,error:updateError}=await db.from('project_updates').select('*').order('created_at',{ascending:false});check(updateError);
 return <Frame title="Gestão dos projetos." admin><article className={s.card}><h2>Novo projeto</h2>{clients?.length?<ProjectForm clients={clients}/>:<p>Cadastre um cliente antes de criar o primeiro projeto.</p>}</article>{projects?.map(p=><article className={s.card} key={p.id}><h2>{p.name}</h2><p>Cliente: {clients?.find(c=>c.id===p.client_id)?.name}</p><Progress steps={(steps||[]).filter(step=>step.project_id===p.id)}/><details><summary>Editar informações e status</summary><ProjectForm clients={clients||[]} project={p}/></details><details><summary>Atualizar etapas</summary>{steps?.filter(step=>step.project_id===p.id).map(step=><StepForm step={step} key={step.id}/>)}</details><UpdateForm id={p.id}/><details><summary>Atualizações publicadas</summary>{updates?.filter(u=>u.project_id===p.id).map(u=><div key={u.id}><time dateTime={u.created_at}>{dateLabel(u.created_at)}</time><p className={s.update}>{u.body}</p></div>)}</details></article>)}</Frame>;
}
