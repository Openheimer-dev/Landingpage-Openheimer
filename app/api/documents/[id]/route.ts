import {and,eq,isNull} from 'drizzle-orm';
import {currentUser} from '@/lib/auth/server';
import {db} from '@/lib/db';
import {clients,documents} from '@/lib/db/schema';
import {NextRequest} from 'next/server';
export async function GET(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 const user=await currentUser();if(!user)return new Response(null,{status:401});const{id}=await params;if(!/^[0-9a-f-]{36}$/i.test(id))return new Response(null,{status:404});const database=db();
 const[row]=await database.select({document:documents,clientEmail:clients.email}).from(documents).innerJoin(clients,eq(documents.client_id,clients.id)).where(and(eq(documents.id,id),isNull(documents.removed_at)));
 if(!row||(!user.admin&&row.clientEmail!==user.email.toLowerCase()))return new Response(null,{status:404});
 const doc=row.document;return new Response(new Uint8Array(doc.content),{headers:{'Content-Type':doc.mime,'Content-Length':String(doc.size),'Content-Disposition':`${request.nextUrl.searchParams.get('download')==='1'?'attachment':'inline'}; filename="${doc.filename}"`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"sandbox; default-src 'none'",'Referrer-Policy':'no-referrer'}});
}
