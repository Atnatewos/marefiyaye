// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE API — Listing Model
//  * Path: apps/api/src/models/listing.model.js
//  *
//  * Purpose:
//  *   All SQL touching the `listings` table. Public browse supports:
//  *     - legacy: mode, city, type, budget, verified, furnished, wifi, sort
//  *     - extended: min_price, max_price, amenities[], stay_type
//  *     - canonical location codes: region, zone, city_code, subcity, woreda
//  *     - availability: check_in + check_out (dates) OR months (long-term)
//  *     - capacity: guests { adults, children, infants }
//  *
//  * Security:
//  *   - Every filter is passed as a parameter ($1, $2, …). No string
//  *     interpolation anywhere.
//  *   - Public browse hardcodes `status = 'approved'`.
//  *   - Sort keys are whitelisted in the controller, mapped here to fixed SQL.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// import { query } from '../db/pool.js';

// /* ── Column projection ───────────────────────────────────────────────────── */

// const PUBLIC_LISTING_COLUMNS = `
//   l.id, l.title_en, l.title_am, l.description_en, l.description_am,
//   l.city, l.subcity, l.area, l.address, l.latitude, l.longitude,
//   l.region_code, l.zone_code, l.city_code, l.subcity_code, l.woreda_code,
//   l.property_type, l.bedrooms, l.bathrooms, l.max_guests,
//   l.amenities, l.is_furnished, l.short_rate, l.long_rate, l.currency,
//   l.is_verified, l.images, l.created_at,
//   h.id AS host_id, h.display_name AS host_name, h.avatar_url AS host_avatar
// `;

// const FULL_LISTING_COLUMNS = `
//   l.*,
//   h.id AS host_id, h.display_name AS host_name, h.avatar_url AS host_avatar, h.user_id AS host_user_id
// `;

// /**
//  * Booking statuses that "hold" a date range — must exclude from availability.
//  * Cancelled/refunded/completed bookings release their dates back to the pool.
//  */
// const LIVE_BOOKING_STATUSES = ['pending_payment', 'payment_review', 'confirmed'];

// /* ── Public Browse ───────────────────────────────────────────────────────── */

// /**
//  * Filters (all optional):
//  *   - mode:        'short' | 'long' | 'all'
//  *   - city:        legacy case-insensitive substring on city
//  *   - type:        exact property_type
//  *   - budget:      numeric — applies to short_rate (mode=short), long_rate
//  *                  (mode=long), or either (mode=all / undefined)
//  *   - min_price, max_price: numeric — mode-aware bounds
//  *   - amenities:   string[] — JSONB containment (AND match)
//  *   - stay_type:   'short_term' | 'long_term' | 'hybrid'
//  *   - region, zone, city_code, subcity, woreda: canonical location codes
//  *   - check_in, check_out: 'YYYY-MM-DD' — availability window (short-term)
//  *   - months:      number — long-term duration (for future availability filter)
//  *   - guests:      { adults, children, infants } — capacity filter
//  *   - verified, furnished, wifi: booleans
//  *   - sort:        'newest' | 'price_asc' | 'price_desc' | 'rating_desc'
//  *
//  * @param {object} filters
//  * @param {number} limit
//  * @param {number} offset
//  * @returns {Promise<{ rows: object[], total: number }>}
//  */
// export async function browse(filters, limit, offset) {
//   const conditions = [`l.status = 'approved'`];
//   const params = [];

//   /* ── Legacy text-based filters ── */
//   if (filters.city) {
//     params.push(`%${String(filters.city).toLowerCase()}%`);
//     conditions.push(`LOWER(l.city) LIKE $${params.length}`);
//   }

//   if (filters.type) {
//     params.push(filters.type);
//     conditions.push(`l.property_type = $${params.length}`);
//   }

//   /* ── Canonical location code filters ──
//    * If a region code is set, match the listing's region_code OR any
//    * descendant city/subcity/woreda — a listing in "Bole, Addis Ababa" should
//    * match a search for "Addis Ababa" even if the region_code on the listing
//    * is empty (backfilled or set later). Prefix matching via LIKE is safe here
//    * because codes are structured as 'level:parent:leaf'. */
//   if (filters.region) {
//     params.push(filters.region);
//     conditions.push(`l.region_code = $${params.length}`);
//   }

//   if (filters.zone) {
//     params.push(filters.zone);
//     conditions.push(`l.zone_code = $${params.length}`);
//   }

//   if (filters.city_code) {
//     params.push(filters.city_code);
//     /* Match the city itself OR any listing whose subcity/woreda is a descendant.
//      * Codes are structured: subcity:<city>:<name> or woreda:<city>:<n>.
//      * So a listing with subcity_code = 'subcity:addis_ababa:bole' should match
//      * when the user searches for city_code = 'city:addis_ababa' — but that
//      * case requires the city's own prefix, which is 'city:addis_ababa'.
//      * We match by exact equality when the user picked a city, plus OR the
//      * parent-prefix forms below. */
//     conditions.push(
//       `(l.city_code = $${params.length}
//         OR l.subcity_code = $${params.length}
//         OR l.woreda_code = $${params.length})`
//     );
//   }

//   if (filters.subcity) {
//     params.push(filters.subcity);
//     conditions.push(`(l.subcity_code = $${params.length} OR l.woreda_code = $${params.length})`);
//   }

//   if (filters.woreda) {
//     params.push(filters.woreda);
//     conditions.push(`l.woreda_code = $${params.length}`);
//   }

//   /* ── Price filtering (mode-aware) ── */
//   const applyPriceBounds = (column) => {
//     if (filters.budget !== undefined && filters.budget !== null) {
//       params.push(filters.budget);
//       conditions.push(`l.${column} <= $${params.length}`);
//     }
//     if (filters.min_price !== undefined) {
//       params.push(filters.min_price);
//       conditions.push(`l.${column} >= $${params.length}`);
//     }
//     if (filters.max_price !== undefined) {
//       params.push(filters.max_price);
//       conditions.push(`l.${column} <= $${params.length}`);
//     }
//   };

//   if (filters.mode === 'short') {
//     applyPriceBounds('short_rate');
//   } else if (filters.mode === 'long') {
//     applyPriceBounds('long_rate');
//   } else if (
//     (filters.budget !== undefined && filters.budget !== null) ||
//     filters.min_price !== undefined ||
//     filters.max_price !== undefined
//   ) {
//     const shortClauses = [];
//     const longClauses = [];

//     if (filters.budget !== undefined && filters.budget !== null) {
//       params.push(filters.budget);
//       const i = params.length;
//       shortClauses.push(`l.short_rate <= $${i}`);
//       longClauses.push(`l.long_rate <= $${i}`);
//     }
//     if (filters.min_price !== undefined) {
//       params.push(filters.min_price);
//       const i = params.length;
//       shortClauses.push(`l.short_rate >= $${i}`);
//       longClauses.push(`l.long_rate >= $${i}`);
//     }
//     if (filters.max_price !== undefined) {
//       params.push(filters.max_price);
//       const i = params.length;
//       shortClauses.push(`l.short_rate <= $${i}`);
//       longClauses.push(`l.long_rate <= $${i}`);
//     }

//     if (shortClauses.length > 0 || longClauses.length > 0) {
//       const s = shortClauses.length ? `(${shortClauses.join(' AND ')})` : 'FALSE';
//       const lng = longClauses.length ? `(${longClauses.join(' AND ')})` : 'FALSE';
//       conditions.push(`(${s} OR ${lng})`);
//     }
//   }

//   /* ── Stay type ── */
//   if (filters.stay_type) {
//     params.push(filters.stay_type);
//     conditions.push(`l.stay_type = $${params.length}`);
//   }

//   /* ── Boolean quick filters ── */
//   if (filters.verified === true) {
//     conditions.push(`l.is_verified = TRUE`);
//   }
//   if (filters.furnished === true) {
//     conditions.push(`l.is_furnished = TRUE`);
//   }
//   if (filters.wifi === true) {
//     conditions.push(`l.amenities @> '["wifi"]'::jsonb`);
//   }

//   /* ── Amenities (AND match) ── */
//   if (Array.isArray(filters.amenities) && filters.amenities.length > 0) {
//     params.push(JSON.stringify(filters.amenities));
//     conditions.push(`l.amenities @> $${params.length}::jsonb`);
//   }

//   /* ── Availability — exclude listings with a conflicting booking ──
//    * For short-term: check_in + check_out are date strings.
//    * For long-term (months): the same range logic still applies — any
//    * overlapping live booking excludes the listing.
//    *
//    * Uses Postgres ::date casts so the caller can pass ISO date strings.
//    * The booking's check_out may be NULL for open-ended long-term bookings —
//    * COALESCE treats those as extending 30 days past check_in (safe default).
//    */
//   if (filters.check_in && filters.check_out) {
//     params.push(filters.check_in, filters.check_out);
//     const ci = params.length - 1;
//     const co = params.length;
//     conditions.push(
//       `NOT EXISTS (
//         SELECT 1 FROM bookings b
//         WHERE b.listing_id = l.id
//           AND b.status = ANY($${params.length + 1}::text[])
//           AND b.check_in < $${co}::date
//           AND COALESCE(b.check_out, b.check_in + INTERVAL '30 days') > $${ci}::date
//       )`
//     );
//     /* Params array push for the status array — goes last to keep numbering */
//     params.push(LIVE_BOOKING_STATUSES);
//   }

//   /* ── Capacity — max_guests must accommodate adults + children ── */
//   if (filters.guests) {
//     const adults = Number(filters.guests.adults) || 0;
//     const children = Number(filters.guests.children) || 0;
//     const totalGuests = adults + children;
//     if (totalGuests > 0) {
//       params.push(totalGuests);
//       conditions.push(`l.max_guests >= $${params.length}`);
//     }
//   }

//   /* ── Sort ── */
//   let orderBy = `l.created_at DESC`;
//   if (filters.sort === 'price_asc') {
//     orderBy = filters.mode === 'long' ? `l.long_rate ASC` : `l.short_rate ASC`;
//   } else if (filters.sort === 'price_desc') {
//     orderBy = filters.mode === 'long' ? `l.long_rate DESC` : `l.short_rate DESC`;
//   } else if (filters.sort === 'rating_desc') {
//     /* rating_avg not yet a column — fall back to newest */
//     orderBy = `l.created_at DESC`;
//   }

//   const whereClause = `WHERE ${conditions.join(' AND ')}`;

//   const countResult = await query(
//     `SELECT COUNT(*)::int AS total FROM listings l ${whereClause}`,
//     params
//   );

//   params.push(limit, offset);
//   const rowsResult = await query(
//     `SELECT ${PUBLIC_LISTING_COLUMNS}
//      FROM listings l
//      JOIN hosts h ON h.id = l.host_id
//      ${whereClause}
//      ORDER BY ${orderBy}
//      LIMIT $${params.length - 1} OFFSET $${params.length}`,
//     params
//   );

//   return { rows: rowsResult.rows, total: countResult.rows[0].total };
// }

// /* ── By ID ───────────────────────────────────────────────────────────────── */

// export async function findPublicById(id) {
//   const result = await query(
//     `SELECT ${PUBLIC_LISTING_COLUMNS}
//      FROM listings l
//      JOIN hosts h ON h.id = l.host_id
//      WHERE l.id = $1 AND l.status = 'approved'
//      LIMIT 1`,
//     [id]
//   );
//   return result.rows[0] || null;
// }

// export async function findById(id) {
//   const result = await query(
//     `SELECT ${FULL_LISTING_COLUMNS}
//      FROM listings l
//      JOIN hosts h ON h.id = l.host_id
//      WHERE l.id = $1
//      LIMIT 1`,
//     [id]
//   );
//   return result.rows[0] || null;
// }

// /* ── Host-scoped ─────────────────────────────────────────────────────────── */

// export async function listByHost(hostId, limit, offset) {
//   const countResult = await query(
//     `SELECT COUNT(*)::int AS total FROM listings WHERE host_id = $1`,
//     [hostId]
//   );

//   const rowsResult = await query(
//     `SELECT ${PUBLIC_LISTING_COLUMNS}
//      FROM listings l
//      JOIN hosts h ON h.id = l.host_id
//      WHERE l.host_id = $1
//      ORDER BY l.created_at DESC
//      LIMIT $2 OFFSET $3`,
//     [hostId, limit, offset]
//   );

//   return { rows: rowsResult.rows, total: countResult.rows[0].total };
// }

// /* ── Admin ───────────────────────────────────────────────────────────────── */

// export async function listAdmin(filters, limit, offset) {
//   const conditions = [];
//   const params = [];

//   if (filters.status) {
//     params.push(filters.status);
//     conditions.push(`l.status = $${params.length}`);
//   }
//   if (filters.host_id) {
//     params.push(filters.host_id);
//     conditions.push(`l.host_id = $${params.length}`);
//   }

//   const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

//   const countResult = await query(
//     `SELECT COUNT(*)::int AS total FROM listings l ${whereClause}`,
//     params
//   );

//   params.push(limit, offset);
//   const rowsResult = await query(
//     `SELECT ${FULL_LISTING_COLUMNS}
//      FROM listings l
//      JOIN hosts h ON h.id = l.host_id
//      ${whereClause}
//      ORDER BY l.created_at DESC
//      LIMIT $${params.length - 1} OFFSET $${params.length}`,
//     params
//   );

//   return { rows: rowsResult.rows, total: countResult.rows[0].total };
// }

// /* ── Writes ──────────────────────────────────────────────────────────────── */

// export async function create(data) {
//   const result = await query(
//     `INSERT INTO listings (
//        host_id,
//        title_en, title_am, description_en, description_am,
//        city, subcity, area, address, latitude, longitude,
//        region_code, zone_code, city_code, subcity_code, woreda_code,
//        property_type, bedrooms, bathrooms, max_guests,
//        amenities, is_furnished,
//        short_rate, long_rate, currency,
//        commission_override, status, images
//      ) VALUES (
//        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
//        $17, $18, $19, $20, $21::jsonb, $22, $23, $24, $25, $26, $27, $28::jsonb
//      )
//      RETURNING *`,
//     [
//       data.host_id,
//       data.title_en,
//       data.title_am || null,
//       data.description_en,
//       data.description_am || null,
//       data.city,
//       data.subcity || null,
//       data.area || null,
//       data.address || null,
//       data.latitude || null,
//       data.longitude || null,
//       data.region_code || null,
//       data.zone_code || null,
//       data.city_code || null,
//       data.subcity_code || null,
//       data.woreda_code || null,
//       data.property_type,
//       data.bedrooms,
//       data.bathrooms,
//       data.max_guests,
//       JSON.stringify(data.amenities || []),
//       data.is_furnished === true,
//       data.short_rate,
//       data.long_rate,
//       data.currency || 'ETB',
//       data.commission_override === undefined ? null : data.commission_override,
//       data.status,
//       JSON.stringify(data.images || []),
//     ]
//   );
//   return result.rows[0];
// }

// export async function update(id, patch) {
//   const columns = [
//     'title_en', 'title_am', 'description_en', 'description_am',
//     'city', 'subcity', 'area', 'address', 'latitude', 'longitude',
//     'region_code', 'zone_code', 'city_code', 'subcity_code', 'woreda_code',
//     'property_type', 'bedrooms', 'bathrooms', 'max_guests',
//     'is_furnished', 'short_rate', 'long_rate',
//     'commission_override', 'images',
//   ];

//   const jsonColumns = new Set(['amenities', 'images']);
//   const fields = [];
//   const params = [];

//   for (const col of columns) {
//     if (Object.prototype.hasOwnProperty.call(patch, col)) {
//       params.push(patch[col]);
//       const cast = jsonColumns.has(col) ? '::jsonb' : '';
//       fields.push(`${col} = $${params.length}${cast}`);
//     }
//   }

//   if (Object.prototype.hasOwnProperty.call(patch, 'amenities')) {
//     params.push(JSON.stringify(patch.amenities));
//     fields.push(`amenities = $${params.length}::jsonb`);
//   }

//   if (fields.length === 0) return findById(id);

//   params.push(id);
//   const result = await query(
//     `UPDATE listings
//      SET ${fields.join(', ')}, updated_at = NOW()
//      WHERE id = $${params.length}
//      RETURNING *`,
//     params
//   );
//   return result.rows[0] || null;
// }

// export async function setStatus({ id, status, reason }) {
//   const result = await query(
//     `UPDATE listings
//      SET status = $1,
//          rejection_reason = $2,
//          is_verified = CASE WHEN $1 = 'approved' THEN TRUE ELSE FALSE END,
//          updated_at = NOW()
//      WHERE id = $3
//      RETURNING *`,
//     [status, reason || null, id]
//   );
//   return result.rows[0] || null;
// }

// export async function recordApproval({ listing_id, admin_id, action, reason = null }) {
//   await query(
//     `INSERT INTO listing_approval_history (listing_id, admin_id, action, reason)
//      VALUES ($1, $2, $3, $4)`,
//     [listing_id, admin_id, action, reason]
//   );
// }

// export default Object.freeze({
//   browse,
//   findPublicById,
//   findById,
//   listByHost,
//   listAdmin,
//   create,
//   update,
//   setStatus,
//   recordApproval,
// });


















/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Listing Model
 * Path: apps/api/src/models/listing.model.js
 *
 * Purpose:
 *   All SQL touching the `listings` table. Public browse supports:
 *     - legacy: mode, city, type, budget, verified, furnished, wifi, sort
 *     - extended: min_price, max_price, amenities[], stay_type
 *     - canonical location codes: region, zone, city_code, subcity, woreda
 *     - availability: check_in + check_out (dates) OR months (long-term)
 *     - capacity: guests { adults, children, infants }
 *
 * Security:
 *   - Every filter is passed as a parameter ($1, $2, …). No string
 *     interpolation anywhere.
 *   - Public browse hardcodes `status = 'approved'`.
 *   - Sort keys are whitelisted in the controller, mapped here to fixed SQL.
 *
 * Admin write surface:
 *   - `update(id, patch)`   — host-facing partial edit (owner whitelist)
 *   - `adminUpdate(id, patch)` — God-mode edit: adds host_id, stay_type,
 *     status, is_verified to the whitelist. Only the admin route calls this.
 *   - `setStatus({ id, status, reason })` — moderation flip with side effects
 *     (is_verified tracks approved status).
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { query } from '../db/pool.js';

/* ── Column projection ───────────────────────────────────────────────────── */

const PUBLIC_LISTING_COLUMNS = `
  l.id, l.title_en, l.title_am, l.description_en, l.description_am,
  l.city, l.subcity, l.area, l.address, l.latitude, l.longitude,
  l.region_code, l.zone_code, l.city_code, l.subcity_code, l.woreda_code,
  l.property_type, l.bedrooms, l.bathrooms, l.max_guests,
  l.amenities, l.is_furnished, l.short_rate, l.long_rate, l.currency,
  l.is_verified, l.images, l.created_at,
  h.id AS host_id, h.display_name AS host_name, h.avatar_url AS host_avatar
`;

const FULL_LISTING_COLUMNS = `
  l.*,
  h.id AS host_id, h.display_name AS host_name, h.avatar_url AS host_avatar, h.user_id AS host_user_id
`;

/**
 * Booking statuses that "hold" a date range — must exclude from availability.
 * Cancelled/refunded/completed bookings release their dates back to the pool.
 */
const LIVE_BOOKING_STATUSES = ['pending_payment', 'payment_review', 'confirmed'];

/* ── Public Browse ───────────────────────────────────────────────────────── */

/**
 * Filters (all optional):
 *   - mode:        'short' | 'long' | 'all'
 *   - city:        legacy case-insensitive substring on city
 *   - type:        exact property_type
 *   - budget:      numeric — applies to short_rate (mode=short), long_rate
 *                  (mode=long), or either (mode=all / undefined)
 *   - min_price, max_price: numeric — mode-aware bounds
 *   - amenities:   string[] — JSONB containment (AND match)
 *   - stay_type:   'short_term' | 'long_term' | 'hybrid'
 *   - region, zone, city_code, subcity, woreda: canonical location codes
 *   - check_in, check_out: 'YYYY-MM-DD' — availability window (short-term)
 *   - months:      number — long-term duration (for future availability filter)
 *   - guests:      { adults, children, infants } — capacity filter
 *   - verified, furnished, wifi: booleans
 *   - sort:        'newest' | 'price_asc' | 'price_desc' | 'rating_desc'
 *
 * @param {object} filters
 * @param {number} limit
 * @param {number} offset
 * @returns {Promise<{ rows: object[], total: number }>}
 */
export async function browse(filters, limit, offset) {
  const conditions = [`l.status = 'approved'`];
  const params = [];

  /* ── Legacy text-based filters ── */
  if (filters.city) {
    params.push(`%${String(filters.city).toLowerCase()}%`);
    conditions.push(`LOWER(l.city) LIKE $${params.length}`);
  }

  if (filters.type) {
    params.push(filters.type);
    conditions.push(`l.property_type = $${params.length}`);
  }

  /* ── Canonical location code filters ──
   * If a region code is set, match the listing's region_code OR any
   * descendant city/subcity/woreda — a listing in "Bole, Addis Ababa" should
   * match a search for "Addis Ababa" even if the region_code on the listing
   * is empty (backfilled or set later). Prefix matching via LIKE is safe here
   * because codes are structured as 'level:parent:leaf'. */
  if (filters.region) {
    params.push(filters.region);
    conditions.push(`l.region_code = $${params.length}`);
  }

  if (filters.zone) {
    params.push(filters.zone);
    conditions.push(`l.zone_code = $${params.length}`);
  }

  if (filters.city_code) {
    params.push(filters.city_code);
    /* Match the city itself OR any listing whose subcity/woreda is a descendant.
     * Codes are structured: subcity:<city>:<name> or woreda:<city>:<n>.
     * So a listing with subcity_code = 'subcity:addis_ababa:bole' should match
     * when the user searches for city_code = 'city:addis_ababa' — but that
     * case requires the city's own prefix, which is 'city:addis_ababa'.
     * We match by exact equality when the user picked a city, plus OR the
     * parent-prefix forms below. */
    conditions.push(
      `(l.city_code = $${params.length}
        OR l.subcity_code = $${params.length}
        OR l.woreda_code = $${params.length})`
    );
  }

  if (filters.subcity) {
    params.push(filters.subcity);
    conditions.push(`(l.subcity_code = $${params.length} OR l.woreda_code = $${params.length})`);
  }

  if (filters.woreda) {
    params.push(filters.woreda);
    conditions.push(`l.woreda_code = $${params.length}`);
  }

  /* ── Price filtering (mode-aware) ── */
  const applyPriceBounds = (column) => {
    if (filters.budget !== undefined && filters.budget !== null) {
      params.push(filters.budget);
      conditions.push(`l.${column} <= $${params.length}`);
    }
    if (filters.min_price !== undefined) {
      params.push(filters.min_price);
      conditions.push(`l.${column} >= $${params.length}`);
    }
    if (filters.max_price !== undefined) {
      params.push(filters.max_price);
      conditions.push(`l.${column} <= $${params.length}`);
    }
  };

  if (filters.mode === 'short') {
    applyPriceBounds('short_rate');
  } else if (filters.mode === 'long') {
    applyPriceBounds('long_rate');
  } else if (
    (filters.budget !== undefined && filters.budget !== null) ||
    filters.min_price !== undefined ||
    filters.max_price !== undefined
  ) {
    const shortClauses = [];
    const longClauses = [];

    if (filters.budget !== undefined && filters.budget !== null) {
      params.push(filters.budget);
      const i = params.length;
      shortClauses.push(`l.short_rate <= $${i}`);
      longClauses.push(`l.long_rate <= $${i}`);
    }
    if (filters.min_price !== undefined) {
      params.push(filters.min_price);
      const i = params.length;
      shortClauses.push(`l.short_rate >= $${i}`);
      longClauses.push(`l.long_rate >= $${i}`);
    }
    if (filters.max_price !== undefined) {
      params.push(filters.max_price);
      const i = params.length;
      shortClauses.push(`l.short_rate <= $${i}`);
      longClauses.push(`l.long_rate <= $${i}`);
    }

    if (shortClauses.length > 0 || longClauses.length > 0) {
      const s = shortClauses.length ? `(${shortClauses.join(' AND ')})` : 'FALSE';
      const lng = longClauses.length ? `(${longClauses.join(' AND ')})` : 'FALSE';
      conditions.push(`(${s} OR ${lng})`);
    }
  }

  /* ── Stay type ── */
  if (filters.stay_type) {
    params.push(filters.stay_type);
    conditions.push(`l.stay_type = $${params.length}`);
  }

  /* ── Boolean quick filters ── */
  if (filters.verified === true) {
    conditions.push(`l.is_verified = TRUE`);
  }
  if (filters.furnished === true) {
    conditions.push(`l.is_furnished = TRUE`);
  }
  if (filters.wifi === true) {
    conditions.push(`l.amenities @> '["wifi"]'::jsonb`);
  }

  /* ── Amenities (AND match) ── */
  if (Array.isArray(filters.amenities) && filters.amenities.length > 0) {
    params.push(JSON.stringify(filters.amenities));
    conditions.push(`l.amenities @> $${params.length}::jsonb`);
  }

  /* ── Availability — exclude listings with a conflicting booking ──
   * For short-term: check_in + check_out are date strings.
   * For long-term (months): the same range logic still applies — any
   * overlapping live booking excludes the listing.
   *
   * Uses Postgres ::date casts so the caller can pass ISO date strings.
   * The booking's check_out may be NULL for open-ended long-term bookings —
   * COALESCE treats those as extending 30 days past check_in (safe default).
   */
  if (filters.check_in && filters.check_out) {
    params.push(filters.check_in, filters.check_out);
    const ci = params.length - 1;
    const co = params.length;
    conditions.push(
      `NOT EXISTS (
        SELECT 1 FROM bookings b
        WHERE b.listing_id = l.id
          AND b.status = ANY($${params.length + 1}::text[])
          AND b.check_in < $${co}::date
          AND COALESCE(b.check_out, b.check_in + INTERVAL '30 days') > $${ci}::date
      )`
    );
    /* Params array push for the status array — goes last to keep numbering */
    params.push(LIVE_BOOKING_STATUSES);
  }

  /* ── Capacity — max_guests must accommodate adults + children ── */
  if (filters.guests) {
    const adults = Number(filters.guests.adults) || 0;
    const children = Number(filters.guests.children) || 0;
    const totalGuests = adults + children;
    if (totalGuests > 0) {
      params.push(totalGuests);
      conditions.push(`l.max_guests >= $${params.length}`);
    }
  }

  /* ── Sort ── */
  let orderBy = `l.created_at DESC`;
  if (filters.sort === 'price_asc') {
    orderBy = filters.mode === 'long' ? `l.long_rate ASC` : `l.short_rate ASC`;
  } else if (filters.sort === 'price_desc') {
    orderBy = filters.mode === 'long' ? `l.long_rate DESC` : `l.short_rate DESC`;
  } else if (filters.sort === 'rating_desc') {
    /* rating_avg not yet a column — fall back to newest */
    orderBy = `l.created_at DESC`;
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;

  const countResult = await query(
    `SELECT COUNT(*)::int AS total FROM listings l ${whereClause}`,
    params
  );

  params.push(limit, offset);
  const rowsResult = await query(
    `SELECT ${PUBLIC_LISTING_COLUMNS}
     FROM listings l
     JOIN hosts h ON h.id = l.host_id
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return { rows: rowsResult.rows, total: countResult.rows[0].total };
}

/* ── By ID ───────────────────────────────────────────────────────────────── */

export async function findPublicById(id) {
  const result = await query(
    `SELECT ${PUBLIC_LISTING_COLUMNS}
     FROM listings l
     JOIN hosts h ON h.id = l.host_id
     WHERE l.id = $1 AND l.status = 'approved'
     LIMIT 1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function findById(id) {
  const result = await query(
    `SELECT ${FULL_LISTING_COLUMNS}
     FROM listings l
     JOIN hosts h ON h.id = l.host_id
     WHERE l.id = $1
     LIMIT 1`,
    [id]
  );
  return result.rows[0] || null;
}

/* ── Host-scoped ─────────────────────────────────────────────────────────── */

export async function listByHost(hostId, limit, offset) {
  const countResult = await query(
    `SELECT COUNT(*)::int AS total FROM listings WHERE host_id = $1`,
    [hostId]
  );

  const rowsResult = await query(
    `SELECT ${PUBLIC_LISTING_COLUMNS}
     FROM listings l
     JOIN hosts h ON h.id = l.host_id
     WHERE l.host_id = $1
     ORDER BY l.created_at DESC
     LIMIT $2 OFFSET $3`,
    [hostId, limit, offset]
  );

  return { rows: rowsResult.rows, total: countResult.rows[0].total };
}

/* ── Admin ───────────────────────────────────────────────────────────────── */

/**
 * Admin list — all listings with optional filters (status, host, search).
 *
 * @param {object} filters
 * @param {string} [filters.status]
 * @param {string} [filters.host_id]
 * @param {string} [filters.search]   — case-insensitive substring on title_en / title_am / city
 * @param {number} limit
 * @param {number} offset
 * @returns {Promise<{ rows: object[], total: number }>}
 */
export async function listAdmin(filters, limit, offset) {
  const conditions = [];
  const params = [];

  if (filters.status) {
    params.push(filters.status);
    conditions.push(`l.status = $${params.length}`);
  }
  if (filters.host_id) {
    params.push(filters.host_id);
    conditions.push(`l.host_id = $${params.length}`);
  }
  if (filters.search && String(filters.search).trim().length > 0) {
    params.push(`%${String(filters.search).trim().toLowerCase()}%`);
    const idx = params.length;
    conditions.push(
      `(LOWER(l.title_en) LIKE $${idx} OR LOWER(COALESCE(l.title_am, '')) LIKE $${idx} OR LOWER(l.city) LIKE $${idx})`
    );
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const countResult = await query(
    `SELECT COUNT(*)::int AS total FROM listings l ${whereClause}`,
    params
  );

  params.push(limit, offset);
  const rowsResult = await query(
    `SELECT ${FULL_LISTING_COLUMNS}
     FROM listings l
     JOIN hosts h ON h.id = l.host_id
     ${whereClause}
     ORDER BY l.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return { rows: rowsResult.rows, total: countResult.rows[0].total };
}

/* ── Writes ──────────────────────────────────────────────────────────────── */

export async function create(data) {
  const result = await query(
    `INSERT INTO listings (
       host_id,
       title_en, title_am, description_en, description_am,
       city, subcity, area, address, latitude, longitude,
       region_code, zone_code, city_code, subcity_code, woreda_code,
       property_type, bedrooms, bathrooms, max_guests,
       amenities, is_furnished,
       short_rate, long_rate, currency,
       commission_override, status, images
     ) VALUES (
       $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
       $17, $18, $19, $20, $21::jsonb, $22, $23, $24, $25, $26, $27, $28::jsonb
     )
     RETURNING *`,
    [
      data.host_id,
      data.title_en,
      data.title_am || null,
      data.description_en,
      data.description_am || null,
      data.city,
      data.subcity || null,
      data.area || null,
      data.address || null,
      data.latitude || null,
      data.longitude || null,
      data.region_code || null,
      data.zone_code || null,
      data.city_code || null,
      data.subcity_code || null,
      data.woreda_code || null,
      data.property_type,
      data.bedrooms,
      data.bathrooms,
      data.max_guests,
      JSON.stringify(data.amenities || []),
      data.is_furnished === true,
      data.short_rate,
      data.long_rate,
      data.currency || 'ETB',
      data.commission_override === undefined ? null : data.commission_override,
      data.status,
      JSON.stringify(data.images || []),
    ]
  );
  return result.rows[0];
}

export async function update(id, patch) {
  const columns = [
    'title_en', 'title_am', 'description_en', 'description_am',
    'city', 'subcity', 'area', 'address', 'latitude', 'longitude',
    'region_code', 'zone_code', 'city_code', 'subcity_code', 'woreda_code',
    'property_type', 'bedrooms', 'bathrooms', 'max_guests',
    'is_furnished', 'short_rate', 'long_rate',
    'commission_override', 'images',
  ];

  const jsonColumns = new Set(['amenities', 'images']);
  const fields = [];
  const params = [];

  for (const col of columns) {
    if (Object.prototype.hasOwnProperty.call(patch, col)) {
      params.push(patch[col]);
      const cast = jsonColumns.has(col) ? '::jsonb' : '';
      fields.push(`${col} = $${params.length}${cast}`);
    }
  }

  if (Object.prototype.hasOwnProperty.call(patch, 'amenities')) {
    params.push(JSON.stringify(patch.amenities));
    fields.push(`amenities = $${params.length}::jsonb`);
  }

  if (fields.length === 0) return findById(id);

  params.push(id);
  const result = await query(
    `UPDATE listings
     SET ${fields.join(', ')}, updated_at = NOW()
     WHERE id = $${params.length}
     RETURNING *`,
    params
  );
  return result.rows[0] || null;
}

/**
 * Admin God-mode full edit. Same whitelist as `update` PLUS the fields only
 * admins may touch:
 *   - `host_id`       — reassign ownership of the listing to another host
 *   - `stay_type`     — short_term / long_term / hybrid (derived column)
 *   - `status`        — draft / pending_approval / approved / rejected / suspended
 *   - `is_verified`   — the public "Verified" badge flag
 *
 * Called only by the admin route (PATCH /admin/listings/:id). The host
 * self-edit path continues to use `update`, which cannot change any of these.
 *
 * @param {string} id
 * @param {object} patch
 * @returns {Promise<object|null>}
 */
export async function adminUpdate(id, patch) {
  const scalarColumns = [
    'host_id',
    'title_en', 'title_am', 'description_en', 'description_am',
    'city', 'subcity', 'area', 'address', 'latitude', 'longitude',
    'region_code', 'zone_code', 'city_code', 'subcity_code', 'woreda_code',
    'property_type', 'bedrooms', 'bathrooms', 'max_guests',
    'is_furnished', 'short_rate', 'long_rate',
    'commission_override', 'stay_type', 'status', 'is_verified',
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
    `UPDATE listings
     SET ${fields.join(', ')}, updated_at = NOW()
     WHERE id = $${params.length}
     RETURNING *`,
    params
  );
  return result.rows[0] || null;
}

export async function setStatus({ id, status, reason }) {
  const result = await query(
    `UPDATE listings
     SET status = $1,
         rejection_reason = $2,
         is_verified = CASE WHEN $1 = 'approved' THEN TRUE ELSE FALSE END,
         updated_at = NOW()
     WHERE id = $3
     RETURNING *`,
    [status, reason || null, id]
  );
  return result.rows[0] || null;
}

export async function recordApproval({ listing_id, admin_id, action, reason = null }) {
  await query(
    `INSERT INTO listing_approval_history (listing_id, admin_id, action, reason)
     VALUES ($1, $2, $3, $4)`,
    [listing_id, admin_id, action, reason]
  );
}

export default Object.freeze({
  browse,
  findPublicById,
  findById,
  listByHost,
  listAdmin,
  create,
  update,
  adminUpdate,
  setStatus,
  recordApproval,
});