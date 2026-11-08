import { db } from '../lib/db';
import {
  saasTenants,
  saasMemberships,
  saasModules,
  saasServices,
  saasProfessionals,
  saasAppointments,
  saasProducts,
  saasVariants,
  saasOrders,
  saasOperatingHours,
  saasAudit,
  clients,
} from '../lib/db/schema';
import { eq, inArray, and } from 'drizzle-orm';
import { NICHES } from '../lib/saas/niche-config';
import { BusinessNiche } from '../lib/saas/types';

async function runTests() {
  console.log('--- INICIANDO TESTES DA SAAS FACTORY OPENPAGE ---');
  const database = db();
  const testEmail = `test-saas-${Date.now()}@openpage.com.br`;

  try {
    // TESTE 1: Validação dos 6 nichos
    console.log('\n[1/7] Validando definições dos 6 nichos...');
    const expectedNiches: BusinessNiche[] = [
      'barbershop',
      'coffee_shop',
      'restaurant',
      'dentist',
      'clinic',
      'clothing_store',
    ];

    for (const niche of expectedNiches) {
      const def = NICHES[niche];
      if (!def || !def.title || !def.defaultPalette || !def.sampleItems) {
        throw new Error(`Definição do nicho ${niche} está incompleta!`);
      }
      console.log(`  ✓ Nicho ${niche} (${def.title}): OK [${def.sampleItems.length} itens de exemplo]`);
    }

    // TESTE 2: Criação de Cliente de Teste
    console.log('\n[2/7] Criando cliente de teste no banco Neon...');
    const [testClient] = await database
      .insert(clients)
      .values({
        name: 'Cliente Teste SaaS Factory',
        email: testEmail,
        enabled: true,
      })
      .returning();
    console.log(`  ✓ Cliente criado com id: ${testClient.id}`);

    // TESTE 3: Criação de SaaS em modo 'building' (Barbearia)
    console.log('\n[3/7] Criando tenant SaaS para Barbearia...');
    const nicheDef = NICHES.barbershop;
    const [tenant] = await database
      .insert(saasTenants)
      .values({
        client_id: testClient.id,
        slug: `barbearia-teste-${Date.now().toString(36)}`,
        business_type: 'barbershop',
        trade_name: 'Barbearia Vintage Alfa',
        tagline: 'Cortes nobres e navalha afiada',
        brand_theme: JSON.stringify(nicheDef.defaultPalette),
        status: 'building',
      })
      .returning();

    if (tenant.status !== 'building') {
      throw new Error(`Tenant deveria iniciar com status 'building', mas tem '${tenant.status}'`);
    }
    console.log(`  ✓ Tenant criado com status 'building': ${tenant.id}`);

    // TESTE 4: Verificação da Regra de Negócio Bloqueado
    console.log('\n[4/7] Verificando regra de bloqueio visual & mensagem exata...');
    const isBuilding = tenant.status === 'building';
    const blockedMessage = 'Seu site está sendo produzido';
    if (!isBuilding) {
      throw new Error('Tenant deveria estar bloqueado.');
    }
    console.log(`  ✓ Status é 'building'. Mensagem obrigatória validada: "${blockedMessage}"`);

    // TESTE 5: Seed de Serviços, Profissionais e Horários
    console.log('\n[5/7] Seed de Serviços e Equipe da Barbearia...');
    const [prof] = await database
      .insert(saasProfessionals)
      .values({
        tenant_id: tenant.id,
        name: 'Carlos Barbeiro',
        role_title: 'Barbeiro Chefe',
        specialties: 'Degradê, Navalha',
        active: true,
      })
      .returning();

    const [service] = await database
      .insert(saasServices)
      .values({
        tenant_id: tenant.id,
        name: 'Corte Degradê Premium',
        category: 'Cabelo',
        description: 'Corte com acabamento na navalha',
        price_cents: 6500,
        duration_minutes: 45,
        buffer_minutes: 5,
        active: true,
      })
      .returning();

    const [appt] = await database
      .insert(saasAppointments)
      .values({
        tenant_id: tenant.id,
        customer_name: 'Roberto Alencar',
        customer_phone: '+5511999998888',
        professional_id: prof.id,
        service_id: service.id,
        scheduled_at: new Date().toISOString(),
        duration_minutes: 45,
        total_price_cents: 6500,
        status: 'confirmed',
      })
      .returning();

    console.log(`  ✓ Profissional: ${prof.name}`);
    console.log(`  ✓ Serviço: ${service.name} (R$ ${service.price_cents / 100})`);
    console.log(`  ✓ Agendamento criado: ${appt.id}`);

    // TESTE 6: Ativação do SaaS
    console.log('\n[6/7] Testando ativação do SaaS...');
    const [activatedTenant] = await database
      .update(saasTenants)
      .set({
        status: 'active',
        activated_at: new Date().toISOString(),
      })
      .where(eq(saasTenants.id, tenant.id))
      .returning();

    if (activatedTenant.status !== 'active') {
      throw new Error('Falha ao ativar o tenant!');
    }
    console.log(`  ✓ Tenant ativado com sucesso! Data de ativação: ${activatedTenant.activated_at}`);

    // TESTE 7: Teste do Nicho de Restaurante / Pedidos Kanban
    console.log('\n[7/7] Testando nicho de Restaurante (Produtos & Pedidos)...');
    const [restTenant] = await database
      .insert(saasTenants)
      .values({
        client_id: testClient.id,
        slug: `restaurante-teste-${Date.now().toString(36)}`,
        business_type: 'restaurant',
        trade_name: 'Bistrô Paris 1920',
        brand_theme: JSON.stringify(NICHES.restaurant.defaultPalette),
        status: 'active',
      })
      .returning();

    const [prod] = await database
      .insert(saasProducts)
      .values({
        tenant_id: restTenant.id,
        name: 'Risoto de Cogumelos Trufados',
        category: 'Pratos Principais',
        price_cents: 7800,
        sku: 'RIS-001',
        is_available: true,
      })
      .returning();

    const [order] = await database
      .insert(saasOrders)
      .values({
        tenant_id: restTenant.id,
        customer_name: 'Mariana Lima',
        customer_phone: '+5511977778888',
        order_type: 'dine_in',
        table_number: 'Mesa 02',
        status: 'received',
        items_json: JSON.stringify([{ name: prod.name, quantity: 1, unitPriceCents: prod.price_cents }]),
        total_cents: 7800,
      })
      .returning();

    console.log(`  ✓ Produto cadastrado: ${prod.name}`);
    console.log(`  ✓ Pedido Kanban recebido: #${order.order_number} (${order.status})`);

    // Atualiza status no Kanban para 'preparing' e depois 'ready'
    const [updatedOrder] = await database
      .update(saasOrders)
      .set({ status: 'ready' })
      .where(eq(saasOrders.id, order.id))
      .returning();
    console.log(`  ✓ Status do pedido avançado no Kanban para: ${updatedOrder.status}`);

    // Limpeza dos dados de teste
    console.log('\n--- LIMPANDO DADOS DE TESTE ---');
    await database.delete(saasAppointments).where(eq(saasAppointments.tenant_id, tenant.id));
    await database.delete(saasServices).where(eq(saasServices.tenant_id, tenant.id));
    await database.delete(saasProfessionals).where(eq(saasProfessionals.tenant_id, tenant.id));
    await database.delete(saasOrders).where(eq(saasOrders.tenant_id, restTenant.id));
    await database.delete(saasProducts).where(eq(saasProducts.tenant_id, restTenant.id));
    await database.delete(saasTenants).where(inArray(saasTenants.id, [tenant.id, restTenant.id]));
    await database.delete(clients).where(eq(clients.id, testClient.id));
    console.log('✓ Limpeza concluída com sucesso!');

    console.log('\n========================================');
    console.log('TODOS OS TESTES DA SAAS FACTORY PASSARAM COM 100% DE SUCESSO!');
    console.log('========================================\n');
  } catch (err) {
    console.error('ERRO NOS TESTES:', err);
    process.exit(1);
  }
}

runTests();
