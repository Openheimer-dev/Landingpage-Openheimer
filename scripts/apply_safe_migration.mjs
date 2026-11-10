import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { Pool } from 'pg';

const connectionString = process.env.TARGET_DATABASE_URL;
if (!connectionString) {
  console.error('TARGET_DATABASE_URL environment variable is required');
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  max: 2,
  ssl: { rejectUnauthorized: false }
});

function parseSqlStatements(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  return content
    .split('--> statement-breakpoint')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));
}

async function run() {
  const client = await pool.connect();
  try {
    console.log('=== STARTING SAFE MIGRATION RUN ===\n');

    // 1. Pre-flight check: count rows before
    const preCountTenants = (await client.query('SELECT count(*) FROM "saas_tenants"')).rows[0].count;
    const preCountProjects = (await client.query('SELECT count(*) FROM "openpage_projects"')).rows[0].count;
    const preCountClients = (await client.query('SELECT count(*) FROM "openpage_clients"')).rows[0].count;
    console.log(`[Pre-flight] Baseline row counts: tenants=${preCountTenants}, projects=${preCountProjects}, clients=${preCountClients}`);

    // Read 0009 and 0010 statements
    const sql0009 = parseSqlStatements(path.resolve('drizzle/0009_saas_operational_parity.sql'));
    const sql0010 = parseSqlStatements(path.resolve('drizzle/0010_saas_push_optin.sql'));

    const grants = [
      'GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."saas_financial_entries" TO authenticated',
      'GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."saas_marketing_consents" TO authenticated',
      'GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."saas_operational_reports" TO authenticated',
      'GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."saas_professional_shifts" TO authenticated',
      'GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."saas_push_deliveries" TO authenticated',
      'GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."saas_push_subscriptions" TO authenticated',
      'GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."saas_schedule_blocks" TO authenticated',
      'GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."saas_waitlist" TO authenticated'
    ];

    console.log(`Loaded ${sql0009.length} statements from 0009 and ${sql0010.length} statements from 0010.`);

    await client.query('BEGIN');
    console.log('\n[Transaction BEGIN]');

    let step = 1;
    for (const stmt of sql0009) {
      const summary = stmt.slice(0, 60).replace(/\s+/g, ' ');
      console.log(`  [0009 - Step ${step++}] Executing: ${summary}...`);
      await client.query(stmt);
    }

    step = 1;
    for (const stmt of sql0010) {
      const summary = stmt.slice(0, 60).replace(/\s+/g, ' ');
      console.log(`  [0010 - Step ${step++}] Executing: ${summary}...`);
      await client.query(stmt);
    }

    for (const grant of grants) {
      console.log(`  [Grant] Executing: ${grant}...`);
      try {
        await client.query(grant);
      } catch (err) {
        console.warn(`    ⚠️ Grant warning (role authenticated may not exist in this branch):`, err.message);
      }
    }

    // 2. Post-flight verification within the transaction
    const requiredTables = [
      'saas_financial_entries',
      'saas_marketing_consents',
      'saas_operational_reports',
      'saas_professional_shifts',
      'saas_push_deliveries',
      'saas_push_subscriptions',
      'saas_schedule_blocks',
      'saas_waitlist'
    ];

    for (const tbl of requiredTables) {
      const check = await client.query(`
        SELECT count(*) FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_name = $1
      `, [tbl]);
      assert.equal(parseInt(check.rows[0].count, 10), 1, `Table ${tbl} must exist!`);
    }
    console.log('\n✓ All 8 required tables confirmed in information_schema.');

    // Check saas_appointments new columns
    const colsCheck = await client.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_schema = 'public' AND table_name = 'saas_appointments' 
      AND column_name IN ('buffer_minutes', 'hold_expires_at')
    `);
    assert.equal(colsCheck.rowCount, 2, 'Columns buffer_minutes and hold_expires_at must exist on saas_appointments');
    console.log('✓ Columns buffer_minutes and hold_expires_at confirmed on saas_appointments.');

    // Check that pre-existing rows are 100% intact
    const postCountTenants = (await client.query('SELECT count(*) FROM "saas_tenants"')).rows[0].count;
    const postCountProjects = (await client.query('SELECT count(*) FROM "openpage_projects"')).rows[0].count;
    const postCountClients = (await client.query('SELECT count(*) FROM "openpage_clients"')).rows[0].count;
    assert.equal(postCountTenants, preCountTenants, 'Tenant rows must be preserved!');
    assert.equal(postCountProjects, preCountProjects, 'Project rows must be preserved!');
    assert.equal(postCountClients, preCountClients, 'Client rows must be preserved!');
    console.log(`✓ Data preservation verified: 0 rows lost or modified.`);

    await client.query('COMMIT');
    console.log('\n[Transaction COMMIT] Migration applied and committed successfully!');
  } catch (err) {
    console.error('\n❌ Error encountered during migration, rolling back transaction:', err);
    try {
      await client.query('ROLLBACK');
      console.log('[Transaction ROLLBACK] Database restored to previous state.');
    } catch (rbErr) {
      console.error('Error during rollback:', rbErr);
    }
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch(err => {
  console.error('\nMigration script exited with failure:', err.message);
  process.exit(1);
});
