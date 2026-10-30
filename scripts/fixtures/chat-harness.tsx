import {createRoot} from 'react-dom/client';
import {ChatPanel} from '../../components/project-portal/chat-panel';
import {ChatInbox} from '../../components/project-portal/chat-inbox';
const admin=new URLSearchParams(location.search).has('admin');
createRoot(document.getElementById('root')!).render(<div style={{maxWidth:1100,margin:'auto',padding:16}}><h1 style={{fontSize:24,marginBottom:20}}>Conversas</h1>{admin?<ChatInbox/>:<ChatPanel/>}</div>);
