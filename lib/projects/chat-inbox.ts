import 'server-only';
import {desc,eq,sql} from 'drizzle-orm';
import {db} from '@/lib/db';
import {clients,conversations} from '@/lib/db/schema';
export async function chatInbox(){return db().select({id:conversations.id,clientName:clients.name,email:clients.email,status:conversations.status,updatedAt:conversations.updated_at,lastMessage:sql<string|null>`(SELECT body FROM openpage_messages WHERE conversation_id=${conversations.id} ORDER BY sequence DESC LIMIT 1)`,lastMessageAt:sql<string|null>`(SELECT created_at FROM openpage_messages WHERE conversation_id=${conversations.id} ORDER BY sequence DESC LIMIT 1)`,unreadCount:sql<number>`(SELECT count(*)::int FROM openpage_messages WHERE conversation_id=${conversations.id} AND author='client' AND sequence>${conversations.owner_read_sequence})`}).from(conversations).innerJoin(clients,eq(conversations.client_id,clients.id)).orderBy(desc(conversations.updated_at)).limit(100);}
