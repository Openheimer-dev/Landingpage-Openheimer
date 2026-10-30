'use server';
import {and,eq,isNull,sql} from 'drizzle-orm';
import {revalidatePath} from 'next/cache';
import {requireUser} from '@/lib/auth/server';
import {db} from '@/lib/db';
import {audit,documents,projects,clients} from '@/lib/db/schema';
import {documentMime} from './validation';
const categories=['contract','proposal','certificate','material','final','other'];
export async function uploadDocument(data:FormData){
 const user=await requireUser(true);const file=data.get('file');const title=String(data.get('title')||'').trim();const category=String(data.get('category')||'');const client=String(data.get('client')||'');const project=String(data.get('project')||'');const description=String(data.get('description')||'');
 if(!(file instanceof File)||!file.size||file.size>2097152||!title||title.length>180||description.length>2000||!categories.includes(category))throw new Error('Arquivo ou dados inválidos.');
 const content=Buffer.from(await file.arrayBuffer());const mime=documentMime(file.name,content);
 await db().transaction(async tx=>{
  await tx.execute(sql`SELECT pg_advisory_xact_lock(8705175)`);
  const[usage]=await tx.select({bytes:sql<string>`coalesce(sum(${documents.size}),0)`}).from(documents);if(Number(usage.bytes)+file.size>50*1024*1024)throw new Error('Limite inicial de documentos atingido.');
  const[customer]=await tx.select({id:clients.id}).from(clients).where(eq(clients.id,client));if(!customer)throw new Error('Cliente inválido.');
  if(project){const[p]=await tx.select({client:projects.client_id}).from(projects).where(eq(projects.id,project));if(!p||p.client!==client)throw new Error('Projeto de outro cliente.');}
  const replace=String(data.get('replace')||'');if(replace){const[old]=await tx.update(documents).set({removed_at:new Date()}).where(and(eq(documents.id,replace),eq(documents.client_id,client),isNull(documents.removed_at))).returning({id:documents.id});if(!old)throw new Error('Documento não encontrado.');}
  const[document]=await tx.insert(documents).values({client_id:client,project_id:project||null,title,category,description,filename:file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(0,180),mime,size:file.size,content,uploaded_by:user.id}).returning({id:documents.id});await tx.insert(audit).values({actor_id:user.id,action:replace?'document_replaced':'document_uploaded',target_id:document.id});
 });revalidatePath('/admin','layout');revalidatePath('/cliente','layout');
}
export async function removeDocument(data:FormData){const user=await requireUser(true);const id=String(data.get('id')||'');await db().transaction(async tx=>{const[row]=await tx.update(documents).set({removed_at:new Date()}).where(and(eq(documents.id,id),isNull(documents.removed_at))).returning({id:documents.id});if(row)await tx.insert(audit).values({actor_id:user.id,action:'document_removed',target_id:id});});revalidatePath('/admin','layout');revalidatePath('/cliente','layout');}
