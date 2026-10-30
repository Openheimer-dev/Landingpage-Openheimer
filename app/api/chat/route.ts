import {NextRequest} from 'next/server';
import {and,eq,desc,gt,count,lt,sql} from 'drizzle-orm';
import {currentUser} from '@/lib/auth/server';
import {requireClient} from '@/lib/projects/portal';
import {db} from '@/lib/db';
import {conversations,messages,audit} from '@/lib/db/schema';
import {geminiReply} from '@/lib/ai/gemini';
const handoff='Não consegui resolver sua solicitação por aqui. Vou encaminhar a conversa para que eu possa continuar o atendimento diretamente.';
export const maxDuration=60;
const uuid=(s:unknown):s is string=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
export async function GET(request:NextRequest){
 const user=await currentUser();if(!user)return Response.json({error:'Sem acesso.'},{status:401});const database=db();let thread;
 if(user.admin){const id=request.nextUrl.searchParams.get('thread');if(!uuid(id))return Response.json({error:'Selecione uma conversa.'},{status:400});[thread]=await database.select().from(conversations).where(eq(conversations.id,id));}
 else{const{client}=await requireClient();[thread]=await database.select().from(conversations).where(eq(conversations.client_id,client.id));}
 if(!thread)return Response.json({thread:null,messages:[],aiAvailable:!!process.env.GEMINI_API_KEY&&!!process.env.GEMINI_MODEL},{headers:{'Cache-Control':'no-store'}});
 const before=Number(request.nextUrl.searchParams.get('before'));
 const rows=await database.select({id:messages.id,sequence:messages.sequence,author:messages.author,body:messages.body,created_at:messages.created_at}).from(messages).where(and(eq(messages.conversation_id,thread.id),Number.isSafeInteger(before)&&before>0?lt(messages.sequence,before):undefined)).orderBy(desc(messages.sequence)).limit(100);
 return Response.json({thread,messages:rows.reverse(),aiAvailable:!!process.env.GEMINI_API_KEY&&!!process.env.GEMINI_MODEL},{headers:{'Cache-Control':'no-store'}});
}
export async function POST(request:NextRequest){
 if(request.headers.get('origin')!==request.nextUrl.origin)return Response.json({error:'Origem inválida.'},{status:403});
 const user=await currentUser();if(!user)return Response.json({error:'Sem acesso.'},{status:401});
 if(Number(request.headers.get('content-length')||0)>8000)return Response.json({error:'Mensagem extensa.'},{status:413});
 let input;try{input=await request.json();}catch{return Response.json({error:'Mensagem inválida.'},{status:400});}
 if(!input||typeof input!=='object')return Response.json({error:'Mensagem inválida.'},{status:400});
 const body=typeof input.body==='string'?input.body.trim():'';if(!body||body.length>2000||!uuid(input.requestId))return Response.json({error:'Use uma mensagem de até 2000 caracteres.'},{status:400});
 const database=db();let threadId:string;
 if(user.admin){if(!uuid(input.thread))return Response.json({error:'Conversa inválida.'},{status:400});threadId=input.thread;}
 else{const{client}=await requireClient();await database.insert(conversations).values({client_id:client.id}).onConflictDoNothing({target:conversations.client_id});const[thread]=await database.select().from(conversations).where(eq(conversations.client_id,client.id));threadId=thread.id;}
 try{
 await database.transaction(async tx=>{
 const[thread]=await tx.select().from(conversations).where(eq(conversations.id,threadId)).for('update');if(!thread)throw new Error('Conversa inválida.');
 const[recent]=await tx.select({total:count()}).from(messages).where(and(eq(messages.conversation_id,threadId),gt(messages.created_at,new Date(Date.now()-60000).toISOString())));if(recent.total>=12)throw new Error('Aguarde um minuto antes de enviar novamente.');
 const[message]=await tx.insert(messages).values({id:input.requestId,conversation_id:threadId,author:user.admin?'owner':'client',body}).onConflictDoNothing({target:messages.id}).returning({id:messages.id});if(!message)return;
 let status=thread.status;
 if(user.admin){status=input.resolve===true?'resolved':'owner_active';}
 else if(input.handoff===true||/\b(humano|miguel|responsável|responsavel|pessoa|pagamento|prazo|desconto|contrato)\b/i.test(body)||(!process.env.GEMINI_API_KEY||!process.env.GEMINI_MODEL)){
   if(status!=='owner_active'&&status!=='waiting_for_owner'){status='waiting_for_owner';await tx.insert(messages).values({conversation_id:threadId,author:'assistant',body:handoff});}
 }else if(status==='ai_active'){
   const history=await tx.select({author:messages.author,body:messages.body}).from(messages).where(eq(messages.conversation_id,threadId)).orderBy(desc(messages.sequence)).limit(12);
   try{const reply=await geminiReply(history.reverse());status=reply.handoff?'waiting_for_owner':'ai_active';await tx.insert(messages).values({conversation_id:threadId,author:'assistant',body:reply.handoff?handoff:reply.reply});}catch{status='waiting_for_owner';await tx.insert(messages).values({conversation_id:threadId,author:'assistant',body:handoff});}
 }
 if(!user.admin&&thread.status==='resolved')status='waiting_for_owner';
 await tx.update(conversations).set({status,updated_at:new Date().toISOString()}).where(eq(conversations.id,threadId));
 if(status==='waiting_for_owner'||user.admin)await tx.insert(audit).values({actor_id:user.id,action:status==='waiting_for_owner'?'chat_waiting_for_owner':status==='resolved'?'chat_resolved':'chat_owner_replied',target_id:threadId});
 });
 return Response.json({ok:true});
 }catch{return Response.json({error:'Não foi possível enviar agora. Aguarde um minuto e tente novamente.'},{status:503});}
}
export async function PATCH(request:NextRequest){
 if(request.headers.get('origin')!==request.nextUrl.origin)return Response.json({error:'Origem inválida.'},{status:403});
 const user=await currentUser();if(!user||!user.admin)return Response.json({error:'Sem acesso.'},{status:user?403:401});
 let input;try{input=await request.json();}catch{return Response.json({error:'Dados inválidos.'},{status:400});}
 if(!input||!uuid(input.thread)||!['claim','resolve','reopen','reactivate','read'].includes(input.action))return Response.json({error:'Ação inválida.'},{status:400});
 if(input.action==='reactivate'&&(!process.env.GEMINI_API_KEY||!process.env.GEMINI_MODEL))return Response.json({error:'O assistente virtual ainda não está configurado.'},{status:409});
 if(input.action==='read'&&(!Number.isSafeInteger(input.sequence)||input.sequence<0))return Response.json({error:'Posição inválida.'},{status:400});
 const result=await db().transaction(async tx=>{
  const[thread]=await tx.select().from(conversations).where(eq(conversations.id,input.thread)).for('update');if(!thread)return false;
  if(input.action==='read'){
   const[last]=await tx.select({sequence:messages.sequence}).from(messages).where(eq(messages.conversation_id,thread.id)).orderBy(desc(messages.sequence)).limit(1);
   const sequence=Math.min(input.sequence,last?.sequence||0);await tx.update(conversations).set({owner_read_sequence:sql`greatest(${conversations.owner_read_sequence},${sequence})`}).where(eq(conversations.id,thread.id));
  }else{
   const status=input.action==='resolve'?'resolved':input.action==='reactivate'?'ai_active':'owner_active';await tx.update(conversations).set({status,updated_at:new Date().toISOString()}).where(eq(conversations.id,thread.id));await tx.insert(audit).values({actor_id:user.id,action:'chat_'+input.action,target_id:thread.id});
  }return true;
 });return Response.json({ok:result},{status:result?200:404});
}
