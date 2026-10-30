import Link from 'next/link';
import {requireUser} from '@/lib/firebase/server';
import {Frame,s,SignOut} from '@/components/project-portal/ui';
export default async function Page(){
 const user=await requireUser();
 return <Frame title="Seu espaço de acompanhamento."><article className={s.card}><p>Você entrou como {user.email}.</p><p>O login já utiliza Firebase. Estou preparando a migração dos projetos; por enquanto, acompanhe o andamento comigo pelo WhatsApp.</p><Link className="button" href="/contato">Conversar comigo</Link>{user.admin===true&&<p><Link href="/admin">Abrir painel administrativo</Link></p>}</article><SignOut/></Frame>;
}
