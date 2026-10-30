import 'server-only';
import { and, eq, desc, inArray } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { clients, projects, steps, updates, tickets, replies, payments } from '@/lib/db/schema';
import { requireUser } from '@/lib/auth/server';
export async function requireClient() {
 const user=await requireUser(); const [client]=await db().select().from(clients).where(and(eq(clients.email,user.email.toLowerCase()),eq(clients.enabled,true))).limit(1);
 if(!client)notFound(); return {user,client};
}
export async function clientWorkspace() {
 const{user,client}=await requireClient();const database=db();
 const rows=await database.select().from(projects).where(eq(projects.client_id,client.id));const ids=rows.map(p=>p.id);
 const[stages,news]=ids.length?await Promise.all([database.select().from(steps).where(inArray(steps.project_id,ids)),database.select().from(updates).where(inArray(updates.project_id,ids)).orderBy(desc(updates.created_at))]):[[],[]];
 return {user,client,projects:rows,steps:stages,updates:news};
}
export async function supportWorkspace(admin=false) {
 const database=db();const user=await requireUser(admin);let rows;
 if(admin)rows=await database.select().from(tickets).orderBy(desc(tickets.created_at));
 else{const{client}=await requireClient();rows=await database.select().from(tickets).where(eq(tickets.client_id,client.id)).orderBy(desc(tickets.created_at));}
 const ids=rows.map(t=>t.id);return{user,tickets:rows,replies:ids.length?await database.select().from(replies).where(inArray(replies.ticket_id,ids)).orderBy(desc(replies.created_at)):[]};
}
export async function paymentWorkspace(admin=false) {
 await requireUser(admin);if(admin)return db().select().from(payments).orderBy(desc(payments.created_at));
 const{client}=await requireClient();return db().select().from(payments).where(eq(payments.client_id,client.id)).orderBy(desc(payments.created_at));
}
