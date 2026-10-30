import { portalConfigured } from '@/lib/portal/server';
import { login } from '@/lib/portal/actions';
import { PortalFrame,Unconfigured } from '@/components/portal';
export default async function Page({searchParams}:{searchParams:Promise<{notice?:string}>}) {
 if(!portalConfigured()) return <Unconfigured/>;
 const {notice}=await searchParams;
 return <PortalFrame title="Acesse seu espaço."><p>Use seu e-mail de contato. Vou enviar um link para você entrar sem senha.</p><p role="status">{notice}</p><form action={login} className="portal-form"><label>E-mail<input type="email" name="email" required autoComplete="email"/></label><button className="button">Receber link de acesso</button></form></PortalFrame>;
}
