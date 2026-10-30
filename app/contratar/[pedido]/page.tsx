import Link from 'next/link';
import { notFound } from 'next/navigation';
import { portalConfigured,session,check } from '@/lib/portal/server';
import { PortalFrame,Unconfigured,statusLabels } from '@/components/portal';
import { CopyPix } from '@/components/copy-pix';
import { formatPrice } from '@/lib/pricing';
import { reportPayment,uploadReceipt } from '@/lib/portal/actions';
export default async function Page({params}:{params:Promise<{pedido:string}>}) {
 if(!portalConfigured()) return <Unconfigured/>;
 const {db}=await session(); const {pedido}=await params;
 const {data:o}=await db.from('client_orders').select('*').eq('id',pedido).maybeSingle(); if(!o) notFound();
 const {data:pix,error}=await db.rpc('order_pix',{p_order:pedido});check(error);
 const instructions=pix?.[0];
 const pending=['pending_payment','awaiting_review'].includes(o.order_status);
 return <PortalFrame title="Seu pedido, com clareza."><article className="portal-card"><h2>{o.plan==='premium'?'Premium SaaS':'Essencial'} · {o.duration} ano(s)</h2><p>Pedido: {o.id}</p><p>Valor devido agora: <strong>{formatPrice(o.initial_cents/100)}</strong>{o.plan==='premium'?' de implantação única':''}.</p>{o.plan==='premium'&&<p>Mensalidade: {formatPrice(o.monthly_cents/100)}/mês. Primeiro mês grátis, cobrança a partir do segundo mês, por Pix manual. O pagamento da implantação não quita as mensalidades.</p>}<p>{statusLabels[o.payment_status]}</p><Link href={`/contratar/${o.id}/status`}>Acompanhar confirmação</Link></article>
 {pending&&<article className="portal-card"><h2>Pagamento via Pix</h2>{instructions?<><p>Realize o pagamento utilizando os dados apresentados. Depois, você poderá informar que concluiu a transferência.</p><p>Titular: {instructions.recipient}</p><p className="pix-key">{instructions.pix_key}</p><CopyPix value={instructions.pix_key}/><p>Abra o aplicativo do seu banco, escolha Pix, confira a chave, o titular e o valor antes de transferir. Informe o ID do pedido na descrição, quando possível. Uma chave comum não identifica seu pagamento automaticamente.</p><p>Vou conferir o recebimento antes de liberar o acesso ao seu projeto.</p></>:<p>Os dados Pix ainda não estão disponíveis. Aguarde minhas orientações antes de pagar.</p>}
 {['pending','rejected'].includes(o.payment_status)&&<form action={reportPayment}><input type="hidden" name="order" value={o.id}/><button className="button">Já fiz o Pix</button><p>Esse aviso é apenas uma declaração e não confirma o pagamento.</p></form>}
 <form action={uploadReceipt} className="portal-form"><input type="hidden" name="order" value={o.id}/><label>Comprovante opcional (PDF, PNG ou JPEG, até 5 MB)<input name="receipt" type="file" accept="application/pdf,image/png,image/jpeg" required/></label><button className="button">Enviar comprovante</button><p>O comprovante é privado e não libera acesso automaticamente.</p></form></article>}</PortalFrame>;
}
