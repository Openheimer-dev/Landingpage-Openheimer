import {requireUser} from '@/lib/auth/server';
import {Frame} from '@/components/project-portal/ui';
import {ChatInbox} from '@/components/project-portal/chat-inbox';
export default async function Page(){await requireUser(true);return <Frame title="Conversas" admin><ChatInbox/></Frame>;}
