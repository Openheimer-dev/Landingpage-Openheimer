'use client';
import {useCallback,useEffect,useState} from 'react';
import {ChatPanel,chatStatuses} from './chat-panel';
import s from './chat.module.css';
type Room={id:string;clientName:string;email:string;status:string;lastMessage:string|null;lastMessageAt:string|null;unreadCount:number};
export function ChatInbox(){
 const[rooms,setRooms]=useState<Room[]>([]),[selected,setSelected]=useState<string|null>(null),[error,setError]=useState(''),[loaded,setLoaded]=useState(false);
 const refresh=useCallback(async()=>{try{const response=await fetch('/api/chat/inbox',{cache:'no-store'});if(!response.ok)throw new Error();const data=await response.json();setRooms(data.conversations);setLoaded(true);setError('');}catch{setError('Não consegui carregar as conversas. Tentarei novamente.');}},[]);
 useEffect(()=>{const initial=setTimeout(()=>void refresh(),0);const timer=setInterval(()=>{if(document.visibilityState==='visible')void refresh();},7000);return()=>{clearTimeout(initial);clearInterval(timer);};},[refresh]);
 const room=rooms.find(r=>r.id===selected);
 return <div className={`${s.inbox} ${room?s.mobileSelected:''}`}><aside className={s.rooms} aria-label="Conversas de clientes"><h2>Conversas · {rooms.length}</h2>{error&&<p role="alert" className={s.listError}>{error}</p>}{!rooms.length&&<p>{loaded?'Nenhuma conversa iniciada. As mensagens dos clientes aparecerão aqui.':'Carregando conversas…'}</p>}{rooms.map(r=><button key={r.id} className={s.room} aria-current={r.id===selected?'true':undefined} onClick={()=>setSelected(r.id)}><span className={s.roomTop}><strong>{r.clientName}</strong>{r.lastMessageAt&&<time dateTime={r.lastMessageAt}>{new Date(r.lastMessageAt).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',timeZone:'America/Sao_Paulo'})}</time>}</span><p>{r.lastMessage||'Conversa iniciada'}</p><small>{chatStatuses[r.status]}</small>{r.unreadCount>0&&<span className={s.unread} aria-label={`${r.unreadCount} mensagens não lidas`}>{r.unreadCount}</span>}</button>)}</aside>{room?<ChatPanel key={room.id} admin threadId={room.id} clientName={room.clientName} email={room.email} onBack={()=>setSelected(null)} onActivity={refresh}/>:<div className={s.selection}>Selecione uma conversa para continuar o atendimento.</div>}</div>;
}
