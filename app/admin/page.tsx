import Link from 'next/link';
import {portalConfigured,session,check} from '@/lib/projects/server';
import {Frame,Unconfigured,SignOut,s} from '@/components/project-portal/ui';
export default async function Page(){
 if(!portalConfigured())return <Unconfigured/>;
 const {db}=await session(true);
 const {count:clients,error}=await db.from('project_clients').select('*',{head:true,count:'exact'});check(error);
 const {count:projects,error:projectError}=await db.from('client_projects').select('*',{head:true,count:'exact'});check(projectError);
 return <Frame title="Seus projetos organizados." admin><div className={s.grid}><article className={s.card}><h2>{clients} clientes</h2><Link href="/admin/clientes">Gerenciar clientes e convites</Link></article><article className={s.card}><h2>{projects} projetos</h2><Link href="/admin/projetos">Gerenciar etapas e atualizações</Link></article></div><SignOut/></Frame>;
}
