import {requireClient} from '@/lib/projects/portal';
import {Frame} from '@/components/project-portal/ui';
import {ChatPanel} from '@/components/project-portal/chat-panel';
export default async function Page(){await requireClient();return <Frame title="Vamos conversar."><ChatPanel/></Frame>;}
