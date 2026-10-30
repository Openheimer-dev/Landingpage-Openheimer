import ProjectPage from '@/app/cliente/projetos/[id]/page';
import {requireUser} from '@/lib/auth/server';
export default async function Page(props:{params:Promise<{id:string}>}){await requireUser(true);return <ProjectPage {...props}/>;}
