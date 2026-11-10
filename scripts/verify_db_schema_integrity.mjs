import assert from 'node:assert/strict';
import { Pool } from 'pg';

/**
 * Script de verificação de integridade de schema pré-deploy
 * Valida a existência de todas as tabelas e colunas críticas no banco PostgreSQL
 * antes de qualquer release de código que dependa delas.
 */
async function verifySchemaIntegrity() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error('ERRO: DATABASE_URL não definida.');
    process.exit(1);
  }

  const pool = new Pool({ connectionString, max: 2, ssl: { rejectUnauthorized: false } });

  try {
    console.log('--- VERIFICAÇÃO DE INTEGRIDADE DO SCHEMA POSTGRESQL ---\n');

    // 1. Verificar openpage_projects
    const projectsColsRes = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'openpage_projects';
    `);

    const projectColNames = new Set(projectsColsRes.rows.map(r => r.column_name));
    assert.ok(projectColNames.has('website_url'), 'Coluna "website_url" ausente em openpage_projects!');
    assert.ok(projectColNames.has('website_status'), 'Coluna "website_status" ausente em openpage_projects!');
    console.log('✓ openpage_projects: website_url e website_status confirmados');

    // 2. Verificar openpage_clients
    const clientsColsRes = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'openpage_clients';
    `);
    const clientColNames = new Set(clientsColsRes.rows.map(r => r.column_name));
    assert.ok(clientColNames.has('country_code'), 'Coluna "country_code" ausente em openpage_clients!');
    assert.ok(clientColNames.has('preferred_locale'), 'Coluna "preferred_locale" ausente em openpage_clients!');
    console.log('✓ openpage_clients: country_code e preferred_locale confirmados');

    // 3. Testar query real de projetos (sem erro 42703)
    const testQuery = await pool.query(`
      SELECT id, client_id, name, description, plan, status, delivery_date,
             preview_url, updated_at, start_date, special_delivery_included,
             special_delivery_status, special_delivery_notes,
             website_url, website_status
      FROM openpage_projects
      LIMIT 5;
    `);
    console.log(`✓ Query SELECT em openpage_projects executada com sucesso (${testQuery.rowCount} registros retornados)`);

    // 4. Testar todas as 20 tabelas do SaaS Factory (incluindo migrações 0009 e 0010)
    const saasRes = await pool.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name LIKE 'saas_%';
    `);
    const saasTables = new Set(saasRes.rows.map(r => r.table_name));
    
    const requiredSaasTables = [
      'saas_tenants', 'saas_modules', 'saas_memberships', 'saas_customers',
      'saas_professionals', 'saas_services', 'saas_variants', 'saas_products',
      'saas_operating_hours', 'saas_appointments', 'saas_orders', 'saas_audit',
      // Tabelas da migração 0009 (Paridade Operacional):
      'saas_professional_shifts', 'saas_schedule_blocks', 'saas_waitlist',
      'saas_financial_entries', 'saas_operational_reports', 'saas_marketing_consents',
      // Tabelas da migração 0010 (Web Push Opt-in):
      'saas_push_subscriptions', 'saas_push_deliveries'
    ];

    for (const table of requiredSaasTables) {
      assert.ok(saasTables.has(table), `Tabela obrigatória ausente no banco: ${table}`);
    }
    console.log(`✓ SaaS Factory: Todas as 20 tabelas confirmadas no banco (${saasRes.rowCount} tabelas)`);

    // 5. Testar colunas adicionais da 0009 em saas_appointments
    const apptCols = await pool.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_schema = 'public' AND table_name = 'saas_appointments'
      AND column_name IN ('buffer_minutes', 'hold_expires_at');
    `);
    assert.equal(apptCols.rowCount, 2, 'Colunas buffer_minutes e hold_expires_at ausentes em saas_appointments!');
    console.log('✓ saas_appointments: buffer_minutes e hold_expires_at confirmados');

    // 6. Testar SELECT real em saas_professional_shifts (prevenção direta de 42P01)
    const testShifts = await pool.query(`
      SELECT id, tenant_id, professional_id, weekday, start_minute, end_minute, lunch_start, lunch_end, off 
      FROM saas_professional_shifts 
      LIMIT 1;
    `);
    console.log(`✓ Query SELECT em saas_professional_shifts executada sem erro 42P01 (${testShifts.rowCount} registros)`);

    console.log('\n======================================================');
    console.log('INTEGRIDADE DE SCHEMA POSTGRESQL 100% VALIDADA COM SUCESSO!');
    console.log('======================================================');
  } finally {
    await pool.end();
  }
}

verifySchemaIntegrity().catch(err => {
  console.error('\n❌ Falha na verificação de integridade do banco:', err.message);
  process.exit(1);
});
