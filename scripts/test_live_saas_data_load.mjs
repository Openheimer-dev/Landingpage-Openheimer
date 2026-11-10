import { Pool } from 'pg';
import assert from 'node:assert/strict';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL required');
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  max: 2,
  ssl: { rejectUnauthorized: false }
});

async function run() {
  console.log('=== VERIFYING LIVE SAAS AUTOMATION DATA QUERIES ===\n');

  // 1. Fetch production tenant
  const tenantRes = await pool.query(`
    SELECT * FROM "saas_tenants" WHERE id = 'ee854f9b-d247-4801-b68f-1563fedb6ca6' LIMIT 1;
  `);
  assert.equal(tenantRes.rowCount, 1, 'Production tenant must exist');
  const tenant = tenantRes.rows[0];
  console.log(`✓ Tenant found: "${tenant.trade_name}" (${tenant.business_type}) [status: ${tenant.status}]`);

  // 2. Query shifts (the query that previously failed with 42P01)
  const shiftsRes = await pool.query(`
    SELECT "id", "tenant_id", "professional_id", "weekday", "start_minute", "end_minute", "lunch_start", "lunch_end", "off" 
    FROM "saas_professional_shifts" 
    WHERE "tenant_id" = $1;
  `, [tenant.id]);
  console.log(`✓ saas_professional_shifts query succeeded (${shiftsRes.rowCount} shifts returned)`);

  // 3. Query blocks
  const blocksRes = await pool.query(`
    SELECT * FROM "saas_schedule_blocks" WHERE "tenant_id" = $1;
  `, [tenant.id]);
  console.log(`✓ saas_schedule_blocks query succeeded (${blocksRes.rowCount} blocks returned)`);

  // 4. Query financial entries
  const financeRes = await pool.query(`
    SELECT * FROM "saas_financial_entries" WHERE "tenant_id" = $1;
  `, [tenant.id]);
  console.log(`✓ saas_financial_entries query succeeded (${financeRes.rowCount} entries returned)`);

  // 5. Query marketing consents
  const consentsRes = await pool.query(`
    SELECT * FROM "saas_marketing_consents" WHERE "tenant_id" = $1;
  `, [tenant.id]);
  console.log(`✓ saas_marketing_consents query succeeded (${consentsRes.rowCount} consents returned)`);

  // 6. Query waitlist
  const waitlistRes = await pool.query(`
    SELECT * FROM "saas_waitlist" WHERE "tenant_id" = $1;
  `, [tenant.id]);
  console.log(`✓ saas_waitlist query succeeded (${waitlistRes.rowCount} items returned)`);

  // 7. Query operational reports
  const reportsRes = await pool.query(`
    SELECT * FROM "saas_operational_reports" WHERE "tenant_id" = $1;
  `, [tenant.id]);
  console.log(`✓ saas_operational_reports query succeeded (${reportsRes.rowCount} reports returned)`);

  // 8. Query push subscriptions and deliveries
  const pushSubRes = await pool.query(`
    SELECT * FROM "saas_push_subscriptions" WHERE "tenant_id" = $1;
  `, [tenant.id]);
  console.log(`✓ saas_push_subscriptions query succeeded (${pushSubRes.rowCount} subscriptions returned)`);

  console.log('\n======================================================');
  console.log('ALL SAAS QUERIES OPERATE FLAWLESSLY ON PRODUCTION DB!');
  console.log('======================================================');

  await pool.end();
}

run().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
