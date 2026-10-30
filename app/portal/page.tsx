import Link from 'next/link';
import { portalConfigured,session,check } from '@/lib/portal/server';
import { PortalFrame,Unconfigured,statusLabels } from '@/components/portal';
import { logout,activateOrder } from '@/lib/portal/actions';
export default async function Page({searchParams}:{searchParams:Promise<{notice?:string}>}) {
 if(!portalConfigured()) return <Unconfigured/>;
 const {db}=await session(); const {data:orders,error}=await db.from('client_orders').select('*').order('created_at',{ascending:false});check(error);
 const {notice}=await searchParams;
 return <PortalFrame title="Seus projetos, de perto."><p role="status">{notice}</p>{!orders?.length&&<p>Você ainda não possui pedidos.</p>}{orders?.map(o=><article className="portal-card" key={o.id}><h2>{o.plan==='premium'?'Premium SaaS':'Essencial'} · {o.duration} ano(s)</h2><p>{statusLabels[o.access_status]}</p><Link href={`/contratar/${o.id}`}>Acompanhar pedido {o.id}</Link>{o.access_status==='invited'&&<form action={activateOrder}><input type="hidden" name="order" value={o.id}/><p>Pagamento confirmado e requisitos contratuais conferidos. Seu convite está disponível.</p><button className="button">Aceitar convite e ativar acesso</button></form>}{o.access_status==='active'&&<p>Bem-vindo ao espaço do seu projeto. Vou combinar os próximos passos com você pelo contato informado.</p>}</article>)}<form action={logout}><button className="button">Sair</button></form></PortalFrame>;
}
