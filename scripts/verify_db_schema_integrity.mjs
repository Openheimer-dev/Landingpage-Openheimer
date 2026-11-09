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

    // 4. Testar contagem de tabelas do SaaS Factory
    const saasRes = await pool.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name LIKE 'saas_%';
    `);
    assert.ok(saasRes.rowCount >= 8, 'Tabelas do SaaS Factory incompletas!');
    console.log(`✓ SaaS Factory: ${saasRes.rowCount} tabelas confirmadas no banco`);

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
