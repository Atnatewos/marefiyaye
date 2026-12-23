/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Backfill listing_units.category (Option 4)
 * Path: apps/api/scripts/backfill-unit-categories.js
 *
 * Purpose:
 *   One-time backfill — sets `category` on the 10 Fitche Grand Hotel rooms
 *   and the 2 Bole Embassy Row Guest House rooms based on their title_en.
 *   Idempotent: only updates rows where category IS NULL.
 *
 *   Title → category mapping (matches seed-hotel.js + the Bole seed):
 *     "Standard Room *"     → Standard
 *     "Deluxe Room *"       → Deluxe
 *     "Executive Suite *"   → Suite
 *     "Deluxe Suite *"      → Suite
 *
 *   Run:  node apps/api/scripts/backfill-unit-categories.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '..', '.env.local') });
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'false'
    ? false
    : { rejectUnauthorized: false },
});

/**
 * Maps a room's title_en to a category. Returns null if no mapping applies.
 * @param {string} title
 * @returns {string|null}
 */
function categoryForTitle(title) {
  if (!title) return null;
  if (/^Standard Room /i.test(title)) return 'Standard';
  if (/^Deluxe Room /i.test(title)) return 'Deluxe';
  if (/^Executive Suite /i.test(title)) return 'Suite';
  if (/^Deluxe Suite /i.test(title)) return 'Suite';
  return null;
}

async function run() {
  console.log('[backfill-categories] starting');

  /* Only touch rows with NULL category — safe to re-run */
  const { rows } = await pool.query(
    `SELECT id, title_en FROM listing_units WHERE category IS NULL`
  );

  if (rows.length === 0) {
    console.log('[backfill-categories] nothing to backfill');
    return;
  }

  let updated = 0;
  let skipped = 0;

  for (const row of rows) {
    const cat = categoryForTitle(row.title_en);
    if (!cat) {
      console.log(`  ⚠ no category rule for "${row.title_en}" — skipped`);
      skipped += 1;
      continue;
    }

    await pool.query(
      `UPDATE listing_units SET category = $1, updated_at = NOW() WHERE id = $2`,
      [cat, row.id]
    );
    updated += 1;
    console.log(`  ✓ "${row.title_en}" → ${cat}`);
  }

  console.log(`[backfill-categories] complete — updated: ${updated}, skipped: ${skipped}`);
}

run()
  .then(async () => {
    await pool.end();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('[backfill-categories] aborted:', err);
    await pool.end();
    process.exit(1);
  });