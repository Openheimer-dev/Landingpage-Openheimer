import { portalConfigured,session } from '@/lib/portal/server';
import { PortalFrame,Unconfigured,OrderForm } from '@/components/portal';
import { pricingConditions } from '@/lib/pricing';
export default async function Page() {
 if(!portalConfigured()) return <Unconfigured/>;
 const {user}=await session();
 return <PortalFrame title="Vamos começar seu projeto."><p>E-mail de contato: {user.email}</p><ul>{pricingConditions.map(item=><li key={item}>{item}</li>)}</ul><p>O Pix é conferido manualmente. A contratação deve respeitar as condições da conta e contar com acompanhamento do responsável legal.</p><OrderForm/></PortalFrame>;
}
