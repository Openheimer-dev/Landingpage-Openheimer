import fs from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';

const connectionString = process.env.PRODUCTION_DATABASE_URL;
if (!connectionString) {
  console.error('PRODUCTION_DATABASE_URL required');
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  max: 2,
  ssl: { rejectUnauthorized: false }
});

async function backup() {
  const backupDir = path.resolve(process.cwd(), 'backups');
  fs.mkdirSync(backupDir, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFile = path.join(backupDir, `production_backup_${timestamp}.json`);

  console.log('Connecting to production database...');
  const tablesRes = await pool.query(`
    SELECT table_schema, table_name 
    FROM information_schema.tables 
    WHERE table_schema IN ('public', 'neon_auth') AND table_type = 'BASE TABLE'
    ORDER BY table_schema, table_name;
  `);

  const dump = {
    timestamp: new Date().toISOString(),
    branch: 'production (br-damp-silence-b6ycrhx9)',
    tables: {}
  };

  let totalRows = 0;
  for (const row of tablesRes.rows) {
    const fullTable = `"${row.table_schema}"."${row.table_name}"`;
    try {
      const dataRes = await pool.query(`SELECT * FROM ${fullTable};`);
      dump.tables[`${row.table_schema}.${row.table_name}`] = {
        rowCount: dataRes.rowCount,
        rows: dataRes.rows
      };
      totalRows += dataRes.rowCount;
      console.log(`  ✓ ${row.table_schema}.${row.table_name}: ${dataRes.rowCount} rows`);
    } catch (err) {
      console.warn(`  ⚠️ Could not read ${fullTable}:`, err.message);
    }
  }

  fs.writeFileSync(backupFile, JSON.stringify(dump, null, 2), 'utf-8');
  console.log(`\nBackup saved successfully to: ${backupFile} (${totalRows} total rows backed up)`);
  await pool.end();
}

backup().catch(err => {
  console.error('Backup failed:', err);
  process.exit(1);
});
