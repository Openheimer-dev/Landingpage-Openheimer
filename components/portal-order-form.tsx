'use client';
import { useState } from 'react';
import { createOrder } from '@/lib/portal/actions';
import { formatPrice,planPrices,premiumBilling,type Duration,type PlanId } from '@/lib/pricing';
export function OrderForm({admin=false}:{admin?:boolean}) {
 const [plan,setPlan]=useState<PlanId>('essencial');const [duration,setDuration]=useState<Duration>(1);
 return <form action={createOrder} className="portal-form">
 <label>Nome do cliente<input name="name" required minLength={2} maxLength={120}/></label>
 {admin&&<><input type="hidden" name="source" value="whatsapp"/><label>ID do cliente já cadastrado no Auth<input name="customer" required placeholder="UUID do usuário"/></label></>}
 <label>Plano<select name="plan" value={plan} onChange={e=>setPlan(e.target.value as PlanId)}><option value="essencial">Essencial</option><option value="premium">Premium SaaS</option></select></label>
 <label>Prazo<select name="duration" value={duration} onChange={e=>setDuration(Number(e.target.value) as Duration)}><option value="1">1 ano</option><option value="2">2 anos</option><option value="3">3 anos</option></select></label>
 <div aria-live="polite"><p>Valor inicial: <strong>{formatPrice(plan==='premium'?premiumBilling.setup:planPrices.essencial[duration])}</strong>.</p>{plan==='premium'&&<p>Implantação única. Primeiro mês grátis; {formatPrice(premiumBilling.monthly[duration])}/mês a partir do segundo mês, com conferência manual de cada Pix. O pagamento inicial não quita as mensalidades.</p>}<p>Prazo: {duration} {duration===1?'ano':'anos'}. O pedido preservará esses valores, calculados no servidor.</p></div>
 <label className="portal-check"><input type="checkbox" name="consent" required/>Aceito seguir com a solicitação de contratação e o uso do meu nome e e-mail para acompanhar meu pedido.</label>
 <button className="button" type="submit">Criar solicitação</button></form>;
}
