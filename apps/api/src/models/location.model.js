/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Location Model
 * Path: apps/api/src/models/location.model.js
 *
 * Purpose:
 *   Every SQL query touching the `locations` table. Reads only — locations
 *   are admin-edited (Phase 2) or seeded via migrations.
 *
 * Guarantees:
 *   - Every query uses parameterized placeholders.
 *   - Only active locations are returned (is_active = TRUE).
 *   - Ordered by display_order then name_en for stable UI.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { query } from '../db/pool.js';

/* ── Column projection ───────────────────────────────────────────────────── */

const LOCATION_COLUMNS = `
  id, parent_id, level, code, name_en, latitude, longitude,
  is_active, display_order
`;

/* ── Reads ───────────────────────────────────────────────────────────────── */

/**
 * Returns every active location, ordered by level → parent → display_order.
 * The result is a flat array; the frontend (or a server helper) builds the
 * tree. On a small hierarchy (~200 rows), returning the full list once per
 * session is cheaper than N+1 queries.
 *
 * @returns {Promise<Array<object>>}
 */
export async function findAll() {
  const result = await query(
    `SELECT ${LOCATION_COLUMNS}
     FROM locations
     WHERE is_active = TRUE
     ORDER BY level, parent_id NULLS FIRST, display_order, name_en`
  );
  return result.rows;
}

/**
 * Returns one location by code.
 *
 * @param {string} code
 * @returns {Promise<object|null>}
 */
export async function findByCode(code) {
  const result = await query(
    `SELECT ${LOCATION_COLUMNS}
     FROM locations
     WHERE code = $1 AND is_active = TRUE
     LIMIT 1`,
    [code]
  );
  return result.rows[0] || null;
}

/**
 * Returns the direct children of a parent code.
 * Pass parentCode = null to fetch top-level regions.
 *
 * @param {string|null} parentCode
 * @returns {Promise<Array<object>>}
 */
export async function findChildren(parentCode) {
  if (!parentCode) {
    const result = await query(
      `SELECT ${LOCATION_COLUMNS}
       FROM locations
       WHERE parent_id IS NULL AND is_active = TRUE
       ORDER BY display_order, name_en`
    );
    return result.rows;
  }

  const result = await query(
    `SELECT l.id, l.parent_id, l.level, l.code, l.name_en, l.latitude, l.longitude,
            l.is_active, l.display_order
     FROM locations l
     JOIN locations p ON p.id = l.parent_id
     WHERE p.code = $1 AND l.is_active = TRUE
     ORDER BY l.display_order, l.name_en`,
    [parentCode]
  );
  return result.rows;
}

/**
 * Typeahead — returns up to 20 active locations whose name_en matches the
 * query (case-insensitive, trigram-indexed).
 *
 * @param {string} q
 * @param {number} [limit=20]
 * @returns {Promise<Array<object>>}
 */
export async function search(q, limit = 20) {
  const term = String(q || '').trim();
  if (!term) return [];

  const result = await query(
    `SELECT ${LOCATION_COLUMNS}
     FROM locations
     WHERE is_active = TRUE
       AND LOWER(name_en) LIKE '%' || LOWER($1) || '%'
     ORDER BY
       CASE level WHEN 'region' THEN 1 WHEN 'city' THEN 2 WHEN 'subcity' THEN 3 WHEN 'woreda' THEN 4 ELSE 5 END,
       display_order,
       name_en
     LIMIT $2`,
    [term, limit]
  );
  return result.rows;
}

/**
 * Convenience — returns every location as a tree-shaped object:
 *   { regions: [ { ...region, children: [ ... ] } ] }
 * Not used by the HTTP endpoint (that returns flat) — available for
 * server-side helpers.
 *
 * @returns {Promise<Array<object>>}
 */
export async function findTree() {
  const rows = await findAll();
  const byParent = new Map();
  for (const row of rows) {
    const key = row.parent_id || '__root__';
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(row);
  }
  const build = (parentId) => {
    const list = byParent.get(parentId || '__root__') || [];
    return list.map((item) => ({
      ...item,
      children: build(item.id),
    }));
  };
  return build(null);
}

export default Object.freeze({
  findAll,
  findByCode,
  findChildren,
  search,
  findTree,
});