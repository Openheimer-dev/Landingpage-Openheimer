import Link from 'next/link';
import { PageFrame } from './page-frame';
export { OrderForm } from './portal-order-form';
export function PortalFrame({title,children}:{title:string;children:React.ReactNode}) {
  return <PageFrame title={title} eyebrow="ÁREA DO CLIENTE"><section className="container portal-content"><nav aria-label="Portal"><Link href="/portal">Meus pedidos</Link> · <Link href="/contratar">Contratar</Link></nav>{children}</section></PageFrame>;
}
export function Unconfigured() { return <PortalFrame title="Estou preparando seu acesso."><p>A contratação online ainda não está disponível. Você pode conversar comigo pelo contato do site.</p><Link className="button" href="/contato">Falar comigo</Link></PortalFrame>; }
export const statusLabels:Record<string,string>={pending_payment:'Aguardando pagamento',awaiting_review:'Aguardando confirmação',paid:'Pagamento inicial confirmado',pending:'Pendente',reported_by_customer:'Aguardando conferência',under_review:'Em conferência',confirmed_manual:'Confirmado manualmente',rejected:'Confirmação rejeitada',not_invited:'Ainda sem convite',invited:'Convite disponível',active:'Acesso ativo',suspended:'Acesso suspenso',revoked:'Acesso revogado',cancelled:'Cancelado',refunded:'Reembolsado'};
