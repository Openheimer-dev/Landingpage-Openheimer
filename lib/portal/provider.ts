import type { SupabaseClient } from '@supabase/supabase-js';
export interface PaymentProvider {
  reportPayment(orderId: string): Promise<void>;
  getPaymentStatus(orderId: string): Promise<string>;
}
/** Internal state only. This provider never contacts a bank or confirms receipt. */
export class ManualPixProvider implements PaymentProvider {
  constructor(private db: SupabaseClient) {}
  async reportPayment(orderId: string) {
    const {error} = await this.db.rpc('transition_order',{p_order:orderId,p_action:'report'});
    if (error) throw new Error('Não foi possível registrar a declaração. Confira o estado do pedido.');
  }
  async getPaymentStatus(orderId: string) {
    const {data,error} = await this.db.from('client_orders').select('payment_status').eq('id',orderId).single();
    if (error) throw new Error('Pedido indisponível.');
    return data.payment_status;
  }
}
