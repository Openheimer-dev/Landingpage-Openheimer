import Link from 'next/link';
import { notFound } from 'next/navigation';
import { portalConfigured,session } from '@/lib/portal/server';
import { PortalFrame,Unconfigured,statusLabels } from '@/components/portal';
export default async function Page({params}:{params:Promise<{pedido:string}>}) {
 if(!portalConfigured()) return <Unconfigured/>;
 const {db}=await session();const {pedido}=await params;
 const {data:o}=await db.from('client_orders').select('*').eq('id',pedido).maybeSingle();if(!o)notFound();
 return <PortalFrame title={o.payment_status==='confirmed_manual'?'Pagamento confirmado!':'Acompanhamento do pagamento'}><p>{o.payment_status==='confirmed_manual'?'Pagamento confirmado! Agora você poderá concluir o acesso à área exclusiva do seu projeto após a conferência dos requisitos contratuais.':o.payment_status==='reported_by_customer'?'Recebi sua solicitação de confirmação. O pagamento ainda será verificado.':'Vou conferir o recebimento antes de liberar o acesso ao seu projeto.'}</p><dl><dt>Pedido</dt><dd>{statusLabels[o.order_status]}</dd><dt>Pagamento</dt><dd>{statusLabels[o.payment_status]}</dd><dt>Acesso</dt><dd>{statusLabels[o.access_status]}</dd></dl><p>Atualize esta página para consultar a situação atual.</p><Link className="button" href={`/contratar/${pedido}`}>Voltar ao pedido</Link></PortalFrame>;
}
