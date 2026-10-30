import {portalConfigured,session,check} from '@/lib/projects/server';
import {Frame,Unconfigured,s} from '@/components/project-portal/ui';
import {ClientForm,InviteForm} from '@/components/project-portal/forms';
export default async function Page({searchParams}:{searchParams:Promise<{notice?:string}>}){
 if(!portalConfigured())return <Unconfigured/>;
 const {db}=await session(true);const {notice}=await searchParams;
 const {data:clients,error}=await db.from('project_clients').select('*').order('created_at',{ascending:false});check(error);
 return <Frame title="Clientes e acessos." admin>{notice&&<p role="status" className={s.notice}>{notice}</p>}<article className={s.card}><h2>Cadastrar cliente</h2><p>Use o e-mail combinado pelo WhatsApp. O envio do convite é uma ação separada.</p><ClientForm/></article>{clients?.map(c=><article className={s.card} key={c.id}><h2>{c.name}</h2><p>{c.email} · {c.user_id?'Conta vinculada':'Aguardando primeiro acesso'} · {c.enabled?'Acesso habilitado':'Acesso suspenso'}</p><details><summary>Editar nome e acesso</summary><ClientForm client={c}/></details>{c.enabled&&<InviteForm id={c.id}/>}</article>)}</Frame>;
}
