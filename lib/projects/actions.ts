'use server';
import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { portalClient,session,check } from './server';
const text=(f:FormData,key:string)=>String(f.get(key)??'').trim();
export async function login(f:FormData) {
 const db=await portalClient();const origin=process.env.PORTAL_SITE_URL;
 if(!origin)redirect('/cliente/entrar?notice=Login%20ainda%20não%20configurado.');
 const email=text(f,'email');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))redirect('/cliente/entrar?notice=Confira%20seu%20e-mail.');
 // Login never creates an account. Customers are provisioned by the administrator.
 await db.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:`${new URL(origin).origin}/cliente/confirmar`}});
 redirect('/cliente/entrar?notice='+encodeURIComponent('Se seu acesso estiver habilitado, você receberá um link por e-mail. Confira também a pasta de spam ou tente novamente mais tarde.'));
}
export async function logout(){const {db}=await session();await db.auth.signOut();redirect('/cliente/entrar');}
function refresh(){revalidatePath('/admin','layout');revalidatePath('/cliente','layout');}
export async function saveClient(f:FormData){
 const {db}=await session(true);const {error}=await db.rpc('manage_project_client',{p_name:text(f,'name'),p_email:text(f,'email'),p_id:text(f,'id')||null,p_enabled:f.get('enabled')==='on'});check(error);refresh();
}
export async function inviteClient(f:FormData){
 const {db}=await session(true);
 const {data:client,error}=await db.from('project_clients').select('*').eq('id',text(f,'id')).eq('enabled',true).single();check(error);
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY,origin=process.env.PORTAL_SITE_URL;
 if(!key||!origin)redirect('/admin/clientes?notice=Configure%20o%20envio%20de%20convites%20no%20servidor.');
 // Privileged Auth client is used only here, after administrator authorization.
 const auth=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const {error:inviteError}=await auth.auth.admin.inviteUserByEmail(client.email,{redirectTo:`${new URL(origin).origin}/cliente/confirmar`});
 redirect('/admin/clientes?notice='+encodeURIComponent(inviteError?'Convite não enviado. Se a conta já existe, oriente o cliente a usar o login por e-mail; confira também os limites de envio no Supabase.':'Convite enviado pelo Supabase.'));
}
export async function saveProject(f:FormData){
 const {db}=await session(true);const preview=text(f,'preview');
 if(preview){try{const url=new URL(preview);if(url.protocol!=='https:'||url.username||url.password)throw new Error();}catch{throw new Error('Use um link HTTPS válido e sem credenciais.');}}
 const {error}=await db.rpc('save_client_project',{p_client:text(f,'client'),p_name:text(f,'name'),p_description:text(f,'description'),p_status:text(f,'status'),p_delivery:text(f,'delivery')||null,p_preview:preview||null,p_id:text(f,'id')||null});check(error);refresh();
}
export async function saveStep(f:FormData){const {db}=await session(true);const {error}=await db.rpc('set_project_step',{p_step:text(f,'id'),p_status:text(f,'status')});check(error);refresh();}
export async function addUpdate(f:FormData){const {db}=await session(true);const {error}=await db.rpc('add_project_update',{p_project:text(f,'id'),p_body:text(f,'body')});check(error);refresh();}
