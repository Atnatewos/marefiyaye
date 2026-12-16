/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE — Database Verification Script
 * Path: tools/verify-db.mjs
 *
 * Purpose:
 *   Connects to the database using the same env contract as the API and
 *   verifies that every expected table exists, counts rows in key tables,
 *   and checks for dangling foreign keys. Prints a structured report.
 *
 * Run:
 *   node tools/verify-db.mjs
 * ─────────────────────────────────────────────────────────────────────────────
 */

import 'dotenv/config';
import pg from 'pg';

const { Client } = pg;

const EXPECTED_TABLES = [
  'users',
  'hosts',
  'listings',
  'bookings',
  'payments',
  'favorites',
  'reviews',
  'settings',
  'bank_accounts',
  'banners',
  'broadcasts',
  'notifications',
  'audit_logs',
  'refresh_tokens',
  'viewing_requests',
  'lease_applications',
  'leases',
  'messages',
];

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('❌ DATABASE_URL is not set. Add it to apps/api/.env.local or export it.');
    process.exit(1);
  }

  const client = new Client({
    connectionString: url,
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();
  console.log('\n══ MAREFIYAYE DB VERIFICATION ══\n');

  // 1. Tables
  const { rows: tableRows } = await client.query(
    `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`
  );
  const existing = new Set(tableRows.map((r) => r.tablename));

  console.log('── Expected tables ──');
  for (const t of EXPECTED_TABLES) {
    console.log(`${existing.has(t) ? '✅' : '❌'} ${t}`);
  }

  const extras = [...existing].filter((t) => !EXPECTED_TABLES.includes(t));
  if (extras.length) {
    console.log('\n── Additional tables in DB ──');
    for (const t of extras) console.log(`  • ${t}`);
  }

  // 2. Row counts
  console.log('\n── Row counts ──');
  for (const t of EXPECTED_TABLES) {
    if (!existing.has(t)) continue;
    try {
      const { rows } = await client.query(`SELECT COUNT(*)::int AS c FROM "${t}"`);
      console.log(`  ${t.padEnd(22)} ${rows[0].c}`);
    } catch {
      console.log(`  ${t.padEnd(22)} (could not count)`);
    }
  }

  // 3. Foreign key integrity (sample)
  console.log('\n── Foreign key checks ──');
  try {
    const { rows } = await client.query(`
      SELECT COUNT(*)::int AS orphans
      FROM bookings b
      LEFT JOIN listings l ON l.id = b.listing_id
      WHERE l.id IS NULL
    `);
    console.log(`  bookings → listings orphans: ${rows[0].orphans}`);
  } catch (e) {
    console.log(`  bookings → listings check skipped: ${e.message}`);
  }

  await client.end();
  console.log('\n══ Done ══\n');
}

main().catch((err) => {
  console.error('❌ Verification failed:', err.message);
  process.exit(1);
});