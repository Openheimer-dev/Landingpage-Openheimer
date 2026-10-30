'use server';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { requireUser } from '@/lib/auth/server';
import { getAuth } from '@/lib/auth/server';
import { randomBytes } from 'node:crypto';
import { headers } from 'next/headers';
import { db } from '@/lib/db';
import { clients, projects, steps, updates, audit } from '@/lib/db/schema';
function field(data: FormData, key: string, max = 5000) {
  const value = data.get(key);
  if (typeof value !== 'string' || value.length > max) throw new Error('Dados inválidos.');
  return value.trim();
}
function uuid(value: string) { if (!/^[0-9a-f-]{36}$/i.test(value)) throw new Error('Identificador inválido.'); return value; }
function refresh() { revalidatePath('/admin', 'layout'); revalidatePath('/cliente', 'layout'); }
export async function saveClient(data: FormData) {
  const user = await requireUser(true); const name = field(data, 'name', 120);
  if (name.length < 2) throw new Error('Informe o nome.');
  await db().transaction(async tx => {
    const id = data.has('id') ? uuid(field(data, 'id')) : null;
    let target: string;
    if (id) { await tx.update(clients).set({ name, enabled: data.get('enabled') === 'on' }).where(eq(clients.id, id)); target = id; }
    else {
      const email = field(data, 'email', 254).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('E-mail inválido.');
      const [client] = await tx.insert(clients).values({ name, email }).returning(); target = client.id;
    }
    await tx.insert(audit).values({ actor_id: user.id, action: 'client_saved', target_id: target });
  }); refresh();
}
export async function saveProject(data: FormData) {
  const user = await requireUser(true); const name = field(data, 'name', 180);
  if (name.length < 2) throw new Error('Informe o nome.');
  const status = field(data, 'status'); if (!['planned','in_progress','paused','completed'].includes(status)) throw new Error('Status inválido.');
  const preview = field(data, 'preview', 2000); if (preview && new URL(preview).protocol !== 'https:') throw new Error('Use HTTPS.');
  const delivery = field(data, 'delivery', 10); if (delivery && !/^\d{4}-\d{2}-\d{2}$/.test(delivery)) throw new Error('Data inválida.');
  await db().transaction(async tx => {
    const start = field(data,'start',10); if(start&&!/^\d{4}-\d{2}-\d{2}$/.test(start))throw new Error('Data inválida.');
    const values = { name, description: field(data, 'description'), plan:field(data,'plan',120), start_date:start||null, client_id: uuid(field(data, 'client')), status, preview_url: preview || null, delivery_date: delivery || null, updated_at: new Date().toISOString() };
    const id = data.has('id') ? uuid(field(data, 'id')) : null;
    const [project] = id ? await tx.update(projects).set(values).where(eq(projects.id, id)).returning() : await tx.insert(projects).values(values).returning();
    if (!project) throw new Error('Projeto não encontrado.');
    if (!id) await tx.insert(steps).values(['Briefing','Planejamento','Design','Desenvolvimento','Testes e revisão','Publicação e entrega'].map((name, i) => ({ project_id: project.id, name, position: i + 1 })));
    await tx.insert(audit).values({ actor_id: user.id, action: 'project_saved', target_id: project.id });
  }); refresh();
}
export async function saveStep(data: FormData) {
  const user = await requireUser(true); const id = uuid(field(data, 'id')); const status = field(data, 'status');
  if (!['pending','in_progress','awaiting_approval','completed'].includes(status)) throw new Error('Status inválido.');
  await db().transaction(async tx => { await tx.update(steps).set({ status }).where(eq(steps.id, id)); await tx.insert(audit).values({ actor_id: user.id, action: 'step_saved', target_id: id }); }); refresh();
}
export async function addDefaultSteps(data:FormData){
 const user=await requireUser(true);const id=uuid(field(data,'id'));
 await db().transaction(async tx=>{const[project]=await tx.select({id:projects.id}).from(projects).where(eq(projects.id,id)).for('update');if(!project)throw new Error('Projeto não encontrado.');const existing=await tx.select({id:steps.id}).from(steps).where(eq(steps.project_id,id)).limit(1);if(existing.length)return;await tx.insert(steps).values(['Briefing','Planejamento','Design','Desenvolvimento','Testes e revisão','Publicação e entrega'].map((name,i)=>({project_id:id,name,position:i+1})));await tx.insert(audit).values({actor_id:user.id,action:'default_steps_added',target_id:id});});refresh();
}
export async function addUpdate(data: FormData) {
  const user = await requireUser(true); const id = uuid(field(data, 'id')); const body = field(data, 'body'); if (!body) throw new Error('Informe a atualização.');
  const link=field(data,'link',2000);if(link&&new URL(link).protocol!=='https:')throw new Error('Use HTTPS.');
  const step=data.get('step');
  await db().transaction(async tx => {
    const stepId=typeof step==='string'&&step?uuid(step):null;
    if(stepId){const[stage]=await tx.select().from(steps).where(eq(steps.id,stepId));if(!stage||stage.project_id!==id)throw new Error('Etapa inválida.');}
    await tx.insert(updates).values({ project_id: id, body,step_id:stepId,link_url:link||null }); await tx.update(projects).set({ updated_at: new Date().toISOString() }).where(eq(projects.id, id)); await tx.insert(audit).values({ actor_id: user.id, action: 'update_published', target_id: id }); }); refresh();
}
export async function inviteClient(data:FormData) {
 const actor=await requireUser(true);const id=uuid(field(data,'id'));const database=db();const[client]=await database.select().from(clients).where(eq(clients.id,id));
 if(!client||!client.enabled)throw new Error('Cliente não habilitado.');
 const auth=getAuth();
 if(!client.user_id){
   const found=await auth.admin.listUsers({query:{searchValue:client.email,searchField:'email',limit:100}});
   if(found.error)throw new Error('Não foi possível consultar as identidades.');
   const existing=found.data?.users.find(user=>user.email.toLowerCase()===client.email.toLowerCase());
   let userId=existing?.id;
   if(!userId){const result=await auth.admin.createUser({email:client.email,name:client.name,password:randomBytes(36).toString('base64url'),role:'user'});if(result.error||!result.data?.user)throw new Error('Não foi possível provisionar a identidade.');userId=result.data.user.id;}
   await database.update(clients).set({user_id:userId}).where(eq(clients.id,id));
 }
 const origin=(await headers()).get('origin');if(!origin||!/^https?:\/\//.test(origin))throw new Error('Origem inválida.');
 const result=await auth.requestPasswordReset({email:client.email,redirectTo:new URL('/cliente/redefinir',origin).href});
 if(result.error)throw new Error('O envio de ativação não foi aceito.');
 await database.insert(audit).values({actor_id:actor.id,action:'invitation_reset_email_requested',target_id:id});refresh();
}
