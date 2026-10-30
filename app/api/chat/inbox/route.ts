import {currentUser} from '@/lib/auth/server';
import {chatInbox} from '@/lib/projects/chat-inbox';
export async function GET(){const user=await currentUser();if(!user||!user.admin)return Response.json({error:'Sem acesso.'},{status:user?403:401});return Response.json({conversations:await chatInbox()},{headers:{'Cache-Control':'no-store'}});}
