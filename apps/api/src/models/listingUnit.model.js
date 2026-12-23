// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE API — Listing Unit Model
//  * Path: apps/api/src/models/listingUnit.model.js
//  *
//  * Purpose:
//  *   All SQL touching `listing_units`. Rooms are owned by a listing and are
//  *   only relevant when `listings.booking_model = 'per_unit'`.
//  *
//  * Public read methods:
//  *   - `listByListing(listingId, { activeOnly })` — all rooms for a listing
//  *   - `findById(id)` — one room
//  *   - `findPublicById(id)` — one room scoped to an approved listing
//  *
//  * Write methods (host + admin):
//  *   - `create(data)` — insert a room
//  *   - `update(id, patch)` — partial edit
//  *   - `delete(id)` — remove a room
//  *   - `reorder(listingId, orderedIds)` — persist display_order
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// import { query } from '../db/pool.js';

// const UNIT_COLUMNS = `
//   id, listing_id,
//   title_en, title_am, description_en, description_am,
//   nightly_rate, monthly_rate, currency,
//   max_guests, bedrooms, bathrooms,
//   amenities, images,
//   is_active, display_order,
//   created_at, updated_at
// `;

// /* ── Reads ───────────────────────────────────────────────────────────────── */

// /**
//  * Returns all units for a listing, ordered by display_order.
//  *
//  * @param {string} listingId
//  * @param {object} [opts]
//  * @param {boolean} [opts.activeOnly=false]
//  * @returns {Promise<Array<object>>}
//  */
// export async function listByListing(listingId, { activeOnly = false } = {}) {
//   const conditions = ['listing_id = $1'];
//   const params = [listingId];
//   if (activeOnly) conditions.push('is_active = TRUE');

//   const result = await query(
//     `SELECT ${UNIT_COLUMNS}
//      FROM listing_units
//      WHERE ${conditions.join(' AND ')}
//      ORDER BY display_order ASC, created_at ASC`,
//     params
//   );
//   return result.rows;
// }

// /**
//  * @param {string} id
//  * @returns {Promise<object|null>}
//  */
// export async function findById(id) {
//   const result = await query(
//     `SELECT ${UNIT_COLUMNS} FROM listing_units WHERE id = $1 LIMIT 1`,
//     [id]
//   );
//   return result.rows[0] || null;
// }

// /**
//  * Public read — only returns a unit whose parent listing is approved.
//  *
//  * @param {string} id
//  * @returns {Promise<object|null>}
//  */
// export async function findPublicById(id) {
//   const result = await query(
//     `SELECT u.${UNIT_COLUMNS.split(', ').join(', u.')},
//             l.title_en AS listing_title_en,
//             l.booking_model AS listing_booking_model
//      FROM listing_units u
//      JOIN listings l ON l.id = u.listing_id
//      WHERE u.id = $1 AND u.is_active = TRUE AND l.status = 'approved'
//      LIMIT 1`,
//     [id]
//   );
//   return result.rows[0] || null;
// }

// /**
//  * Counts active units for a listing — used by search aggregation to show
//  * "N rooms available" without fetching the full list.
//  *
//  * @param {string} listingId
//  * @returns {Promise<number>}
//  */
// export async function countActiveByListing(listingId) {
//   const result = await query(
//     `SELECT COUNT(*)::int AS count
//      FROM listing_units
//      WHERE listing_id = $1 AND is_active = TRUE`,
//     [listingId]
//   );
//   return result.rows[0]?.count || 0;
// }

// /* ── Writes ──────────────────────────────────────────────────────────────── */

// /**
//  * Creates a unit for a listing.
//  *
//  * @param {object} data
//  * @returns {Promise<object>}
//  */
// export async function create(data) {
//   const result = await query(
//     `INSERT INTO listing_units (
//        listing_id,
//        title_en, title_am, description_en, description_am,
//        nightly_rate, monthly_rate, currency,
//        max_guests, bedrooms, bathrooms,
//        amenities, images,
//        is_active, display_order
//      ) VALUES (
//        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, $13::jsonb, $14, $15
//      )
//      RETURNING ${UNIT_COLUMNS}`,
//     [
//       data.listing_id,
//       data.title_en,
//       data.title_am || null,
//       data.description_en || null,
//       data.description_am || null,
//       data.nightly_rate,
//       data.monthly_rate,
//       data.currency || 'ETB',
//       data.max_guests,
//       data.bedrooms,
//       data.bathrooms,
//       JSON.stringify(data.amenities || []),
//       JSON.stringify(data.images || []),
//       data.is_active !== false,
//       data.display_order ?? 0,
//     ]
//   );
//   return result.rows[0];
// }

// /**
//  * Partial edit — only the whitelist below can be changed.
//  *
//  * @param {string} id
//  * @param {object} patch
//  * @returns {Promise<object|null>}
//  */
// export async function update(id, patch) {
//   const scalarColumns = [
//     'title_en', 'title_am', 'description_en', 'description_am',
//     'nightly_rate', 'monthly_rate', 'currency',
//     'max_guests', 'bedrooms', 'bathrooms',
//     'is_active', 'display_order',
//   ];
//   const jsonColumns = new Set(['amenities', 'images']);
//   const fields = [];
//   const params = [];

//   for (const col of scalarColumns) {
//     if (Object.prototype.hasOwnProperty.call(patch, col)) {
//       params.push(patch[col]);
//       fields.push(`${col} = $${params.length}`);
//     }
//   }
//   for (const col of jsonColumns) {
//     if (Object.prototype.hasOwnProperty.call(patch, col)) {
//       params.push(JSON.stringify(patch[col]));
//       fields.push(`${col} = $${params.length}::jsonb`);
//     }
//   }

//   if (fields.length === 0) return findById(id);

//   params.push(id);
//   const result = await query(
//     `UPDATE listing_units
//      SET ${fields.join(', ')}, updated_at = NOW()
//      WHERE id = $${params.length}
//      RETURNING ${UNIT_COLUMNS}`,
//     params
//   );
//   return result.rows[0] || null;
// }

// /**
//  * @param {string} id
//  * @returns {Promise<boolean>}
//  */
// export async function deleteUnit(id) {
//   const result = await query(
//     'DELETE FROM listing_units WHERE id = $1 RETURNING id',
//     [id]
//   );
//   return result.rowCount > 0;
// }

// /**
//  * Persist display order for a set of unit IDs. Each id's position in the
//  * array becomes its `display_order` value. Only units belonging to the
//  * given listing are touched — a mismatched id is silently skipped.
//  *
//  * @param {string} listingId
//  * @param {string[]} orderedIds
//  * @returns {Promise<Array<object>>}
//  */
// export async function reorder(listingId, orderedIds) {
//   for (let i = 0; i < orderedIds.length; i += 1) {
//     await query(
//       `UPDATE listing_units
//        SET display_order = $1, updated_at = NOW()
//        WHERE listing_id = $2 AND id = $3`,
//       [i, listingId, orderedIds[i]]
//     );
//   }
//   return listByListing(listingId);
// }

// export default Object.freeze({
//   listByListing,
//   findById,
//   findPublicById,
//   countActiveByListing,
//   create,
//   update,
//   deleteUnit,
//   reorder,
// });






















/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Listing Unit Model
 * Path: apps/api/src/models/listingUnit.model.js
 *
 * Purpose:
 *   All SQL touching `listing_units`. Rooms are owned by a listing and are
 *   only relevant when `listings.booking_model = 'per_unit'`.
 *
 * category:
 *   Optional tier grouping (Standard / Deluxe / Suite / Premium / Other).
 *   Read by the public RoomPicker to build accordion sections. Nullable —
 *   rooms with no category fall into a single "All Rooms" fallback.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { query } from '../db/pool.js';

const UNIT_COLUMNS = `
  id, listing_id,
  title_en, title_am, description_en, description_am,
  category,
  nightly_rate, monthly_rate, currency,
  max_guests, bedrooms, bathrooms,
  amenities, images,
  is_active, display_order,
  created_at, updated_at
`;

/* ── Reads ───────────────────────────────────────────────────────────────── */

export async function listByListing(listingId, { activeOnly = false } = {}) {
  const conditions = ['listing_id = $1'];
  const params = [listingId];
  if (activeOnly) conditions.push('is_active = TRUE');

  const result = await query(
    `SELECT ${UNIT_COLUMNS}
     FROM listing_units
     WHERE ${conditions.join(' AND ')}
     ORDER BY display_order ASC, created_at ASC`,
    params
  );
  return result.rows;
}

export async function findById(id) {
  const result = await query(
    `SELECT ${UNIT_COLUMNS} FROM listing_units WHERE id = $1 LIMIT 1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function findPublicById(id) {
  const result = await query(
    `SELECT u.${UNIT_COLUMNS.split(', ').join(', u.')},
            l.title_en AS listing_title_en,
            l.booking_model AS listing_booking_model
     FROM listing_units u
     JOIN listings l ON l.id = u.listing_id
     WHERE u.id = $1 AND u.is_active = TRUE AND l.status = 'approved'
     LIMIT 1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function countActiveByListing(listingId) {
  const result = await query(
    `SELECT COUNT(*)::int AS count
     FROM listing_units
     WHERE listing_id = $1 AND is_active = TRUE`,
    [listingId]
  );
  return result.rows[0]?.count || 0;
}

/* ── Writes ──────────────────────────────────────────────────────────────── */

export async function create(data) {
  const result = await query(
    `INSERT INTO listing_units (
       listing_id,
       title_en, title_am, description_en, description_am,
       category,
       nightly_rate, monthly_rate, currency,
       max_guests, bedrooms, bathrooms,
       amenities, images,
       is_active, display_order
     ) VALUES (
       $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13::jsonb, $14::jsonb, $15, $16
     )
     RETURNING ${UNIT_COLUMNS}`,
    [
      data.listing_id,
      data.title_en,
      data.title_am || null,
      data.description_en || null,
      data.description_am || null,
      data.category || null,
      data.nightly_rate,
      data.monthly_rate,
      data.currency || 'ETB',
      data.max_guests,
      data.bedrooms,
      data.bathrooms,
      JSON.stringify(data.amenities || []),
      JSON.stringify(data.images || []),
      data.is_active !== false,
      data.display_order ?? 0,
    ]
  );
  return result.rows[0];
}

export async function update(id, patch) {
  const scalarColumns = [
    'title_en', 'title_am', 'description_en', 'description_am',
    'category',
    'nightly_rate', 'monthly_rate', 'currency',
    'max_guests', 'bedrooms', 'bathrooms',
    'is_active', 'display_order',
  ];
  const jsonColumns = new Set(['amenities', 'images']);
  const fields = [];
  const params = [];

  for (const col of scalarColumns) {
    if (Object.prototype.hasOwnProperty.call(patch, col)) {
      params.push(patch[col]);
      fields.push(`${col} = $${params.length}`);
    }
  }
  for (const col of jsonColumns) {
    if (Object.prototype.hasOwnProperty.call(patch, col)) {
      params.push(JSON.stringify(patch[col]));
      fields.push(`${col} = $${params.length}::jsonb`);
    }
  }

  if (fields.length === 0) return findById(id);

  params.push(id);
  const result = await query(
    `UPDATE listing_units
     SET ${fields.join(', ')}, updated_at = NOW()
     WHERE id = $${params.length}
     RETURNING ${UNIT_COLUMNS}`,
    params
  );
  return result.rows[0] || null;
}

export async function deleteUnit(id) {
  const result = await query(
    'DELETE FROM listing_units WHERE id = $1 RETURNING id',
    [id]
  );
  return result.rowCount > 0;
}

export async function reorder(listingId, orderedIds) {
  for (let i = 0; i < orderedIds.length; i += 1) {
    await query(
      `UPDATE listing_units
       SET display_order = $1, updated_at = NOW()
       WHERE listing_id = $2 AND id = $3`,
      [i, listingId, orderedIds[i]]
    );
  }
  return listByListing(listingId);
}

export default Object.freeze({
  listByListing,
  findById,
  findPublicById,
  countActiveByListing,
  create,
  update,
  deleteUnit,
  reorder,
});