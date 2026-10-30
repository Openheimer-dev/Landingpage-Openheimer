import {redirect} from 'next/navigation';
import {currentUser} from '@/lib/firebase/server';
import {Frame,s} from '@/components/project-portal/ui';
import {LoginForm} from '@/components/project-portal/login';
export default async function Page(){
 if(await currentUser())redirect('/cliente');
 return <Frame title="Entre para acompanhar."><article className={s.card}><p>Use o e-mail e a senha da conta que você combinou comigo pelo WhatsApp.</p><LoginForm/><p>Ainda não tem acesso? Fale comigo para habilitar sua conta.</p></article></Frame>;
}
