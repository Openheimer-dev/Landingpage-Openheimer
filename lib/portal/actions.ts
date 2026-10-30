'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { portalClient, session, check } from './server';
import { ManualPixProvider } from './provider';
const text = (form: FormData,key:string) => String(form.get(key) ?? '').trim();
export async function login(form:FormData) {
  const db=await portalClient();
  // Fixed configured origin prevents Host-header based magic-link redirection.
  const origin=process.env.PORTAL_SITE_URL;
  if (!origin || !/^https?:\/\//.test(origin)) redirect('/entrar?notice=Login%20ainda%20não%20configurado.');
  const email=text(form,'email');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect('/entrar?notice=Informe%20um%20e-mail%20válido.');
  const {error}=await db.auth.signInWithOtp({email,options:{emailRedirectTo:`${new URL(origin).origin}/auth/confirm`}});
  redirect('/entrar?notice='+encodeURIComponent(error ? 'Não foi possível enviar o link. Tente novamente mais tarde.' : 'Se o envio for permitido, você receberá um link de acesso por e-mail.'));
}
export async function logout() { const {db}=await session(); await db.auth.signOut(); redirect('/entrar'); }
export async function createOrder(form:FormData) {
  const admin=text(form,'source')==='whatsapp';
  const {db}=await session(admin);
  const {data,error}=await db.rpc('create_client_order',{
    p_name:text(form,'name'),p_plan:text(form,'plan'),p_duration:Number(form.get('duration')),
    p_consent:form.get('consent')==='on',p_source:admin?'whatsapp':'website',
    p_customer:admin?text(form,'customer'):null,
  });
  check(error); redirect(`/contratar/${data}`);
}
export async function reportPayment(form:FormData) {
  const {db}=await session();
  const id=text(form,'order');
  await new ManualPixProvider(db).reportPayment(id);
  revalidatePath(`/contratar/${id}`); redirect(`/contratar/${id}/status`);
}
export async function uploadReceipt(form:FormData) {
  const {db}=await session(); const id=text(form,'order');
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Pedido inválido.');
  const file=form.get('receipt');
  if (!(file instanceof File) || !file.size || file.size>5242880 || !['application/pdf','image/png','image/jpeg'].includes(file.type)) throw new Error('Envie PDF, PNG ou JPEG de até 5 MB.');
  // Storage RLS authorizes both the owner and the current order state.
  const extension=file.type==='application/pdf'?'pdf':file.type==='image/png'?'png':'jpg';
  const {error}=await db.storage.from('pix-receipts').upload(`${id}/${crypto.randomUUID()}.${extension}`,file,{contentType:file.type,upsert:false});
  check(error); revalidatePath(`/contratar/${id}`);
}
export async function reviewOrder(form:FormData) {
  const {db}=await session(true);
  const {error}=await db.rpc('transition_order',{
    p_order:text(form,'order'),p_action:text(form,'action'),p_notes:text(form,'notes'),
    p_amount:form.get('amount')?Math.round(Number(text(form,'amount').replace(',','.'))*100):null,
    p_date:text(form,'date')||null,p_reference:text(form,'reference')||null,
    p_checked:form.get('checked')==='on',p_contract:form.get('contract')==='on',
  });
  check(error); revalidatePath('/admin/pagamentos'); revalidatePath('/portal');
}
export async function activateOrder(form:FormData) {
  const {db}=await session();
  const {error}=await db.rpc('transition_order',{p_order:text(form,'order'),p_action:'activate'});
  check(error); revalidatePath('/portal');
}
export async function savePix(form:FormData) {
  const {db}=await session(true);
  const key=text(form,'key'),type=text(form,'type'),recipient=text(form,'recipient');
  const valid = type==='email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(key) : type==='phone' ? /^\+[1-9]\d{7,14}$/.test(key) : type==='random' ? /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key) : false;
  if (!valid || recipient.length<2 || form.get('guardian')!=='on') throw new Error('Confira a chave, o titular e o acompanhamento do responsável legal. Use e-mail, telefone internacional ou chave aleatória.');
  const {error}=await db.from('pix_settings').upsert({id:true,pix_key:key,key_type:type,recipient,legal_guardian_confirmed:true,updated_at:new Date().toISOString()});
  check(error); revalidatePath('/admin/pagamentos');
}
