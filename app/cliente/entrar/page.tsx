import {portalConfigured} from '@/lib/projects/server';
import {login} from '@/lib/projects/actions';
import {Frame,Unconfigured,s} from '@/components/project-portal/ui';
export default async function Page({searchParams}:{searchParams:Promise<{notice?:string}>}){
 if(!portalConfigured())return <Unconfigured/>;
 const {notice}=await searchParams;
 return <Frame title="Entre para acompanhar."><article className={s.card}><p>Use o e-mail que você combinou comigo pelo WhatsApp. Você receberá um link seguro, sem precisar criar senha.</p>{notice&&<p role="status" className={s.notice}>{notice}</p>}<form action={login} className={s.form}><label>E-mail<input type="email" name="email" required autoComplete="email"/></label><button className="button">Receber link de acesso</button></form><p>Ainda não recebeu um convite? Fale comigo pelo contato do site.</p></article></Frame>;
}
