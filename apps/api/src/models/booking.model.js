/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Booking Model
 * Path: apps/api/src/models/booking.model.js
 *
 * Purpose:
 *   All SQL touching `bookings` and `booking_events`. Bookings capture a
 *   frozen pricing snapshot at creation time — commission rate is written
 *   onto the booking row so future rate changes never retroactively affect
 *   historical bookings.
 *
 * unit_id:
 *   Whole-property bookings: `unit_id = NULL`, `listing_id` set.
 *   Per-unit bookings: `unit_id` set to a `listing_units` row, `listing_id`
 *   also set (the parent listing). The exclusion constraint branches on
 *   `unit_id IS NULL`.
 *
 * hold_expires_at:
 *   Set on INSERT for `pending_payment` rows (created_at + configurable
 *   minutes). Cleared once a payment receipt is submitted (`payment_review`)
 *   so the booking is a committed hold. The lazy sweeper (`sweepExpiredHolds`)
 *   cancels any expired `pending_payment` rows on the next read path.
 *
 * Active-hold guard:
 *   `findActivePendingByGuest` powers the soft gate in the service layer —
 *   a guest can hold at most ONE `pending_payment` booking at a time. The
 *   partial unique index `bookings_one_pending_per_guest` (migration 033)
 *   enforces the invariant at the DB level; the service check is UX.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { query, withTransaction } from '../db/pool.js';

/* ── Code generator ──────────────────────────────────────────────────────── */

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 6;
const CODE_PREFIX = 'MRF';

export function generateBookingCode() {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return `${CODE_PREFIX}-${code}`;
}

/* ── Reads ───────────────────────────────────────────────────────────────── */

export async function findById(id) {
  const result = await query(
    `SELECT b.*,
            l.title_en AS listing_title_en,
            l.title_am AS listing_title_am,
            l.city AS listing_city,
            l.images AS listing_images,
            h.id AS host_id,
            h.user_id AS host_user_id,
            h.display_name AS host_name,
            u.title_en AS unit_title_en,
            u.title_am AS unit_title_am
     FROM bookings b
     JOIN listings l ON l.id = b.listing_id
     JOIN hosts h ON h.id = l.host_id
     LEFT JOIN listing_units u ON u.id = b.unit_id
     WHERE b.id = $1
     LIMIT 1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function findByCode(code) {
  const result = await query(
    `SELECT b.*, l.title_en AS listing_title_en, l.images AS listing_images
     FROM bookings b
     JOIN listings l ON l.id = b.listing_id
     WHERE b.code = $1
     LIMIT 1`,
    [code]
  );
  return result.rows[0] || null;
}

export async function listByGuest({ guest_id, status, limit, offset }) {
  const conditions = ['b.guest_id = $1'];
  const params = [guest_id];

  if (status) {
    params.push(status);
    conditions.push(`b.status = $${params.length}`);
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;

  const countResult = await query(
    `SELECT COUNT(*)::int AS total FROM bookings b ${whereClause}`,
    params
  );

  params.push(limit, offset);
  const rowsResult = await query(
    `SELECT b.*,
            l.title_en AS listing_title_en,
            l.images AS listing_images,
            h.display_name AS host_name,
            u.title_en AS unit_title_en
     FROM bookings b
     JOIN listings l ON l.id = b.listing_id
     JOIN hosts h ON h.id = l.host_id
     LEFT JOIN listing_units u ON u.id = b.unit_id
     ${whereClause}
     ORDER BY b.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return { rows: rowsResult.rows, total: countResult.rows[0].total };
}

export async function listAdmin(filters, limit, offset) {
  const conditions = [];
  const params = [];

  if (filters.status) {
    params.push(filters.status);
    conditions.push(`b.status = $${params.length}`);
  }
  if (filters.listing_id) {
    params.push(filters.listing_id);
    conditions.push(`b.listing_id = $${params.length}`);
  }
  if (filters.guest_id) {
    params.push(filters.guest_id);
    conditions.push(`b.guest_id = $${params.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const countResult = await query(
    `SELECT COUNT(*)::int AS total FROM bookings b ${whereClause}`,
    params
  );

  params.push(limit, offset);
  const rowsResult = await query(
    `SELECT b.*,
            l.title_en AS listing_title_en,
            l.images AS listing_images,
            u.email AS guest_email,
            u.full_name AS guest_name,
            un.title_en AS unit_title_en
     FROM bookings b
     JOIN listings l ON l.id = b.listing_id
     JOIN users u ON u.id = b.guest_id
     LEFT JOIN listing_units un ON un.id = b.unit_id
     ${whereClause}
     ORDER BY b.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return { rows: rowsResult.rows, total: countResult.rows[0].total };
}

/* ── Writes ──────────────────────────────────────────────────────────────── */

export async function create(data) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const code = generateBookingCode();
    try {
      const result = await query(
        `INSERT INTO bookings (
           code, listing_id, guest_id, unit_id,
           rent_mode, check_in, check_out, months, guests,
           nightly_or_monthly_rate, subtotal, cleaning_fee, service_fee, total, currency,
           commission_rate, commission_amount, status, hold_expires_at
         ) VALUES (
           $1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb,
           $10, $11, $12, $13, $14, $15, $16, $17, $18, $19
         )
         RETURNING *`,
        [
          code,
          data.listing_id,
          data.guest_id,
          data.unit_id || null,
          data.rent_mode,
          data.check_in,
          data.check_out || null,
          data.months || null,
          JSON.stringify(data.guests),
          data.nightly_or_monthly_rate,
          data.subtotal,
          data.cleaning_fee,
          data.service_fee,
          data.total,
          data.currency || 'ETB',
          data.commission_rate,
          data.commission_amount,
          data.status || 'pending_payment',
          data.hold_expires_at || null,
        ]
      );
      return result.rows[0];
    } catch (err) {
      if (err.code === '23505' && attempt === 0) continue;
      throw err;
    }
  }
  throw new Error('[booking] failed to generate unique booking code');
}

export async function setStatus({ id, status, reason = null, actorId = null, eventType = null, payload = null }) {
  return withTransaction(async (tx) => {
    const result = await tx.query(
      `UPDATE bookings
       SET status = $1,
           cancellation_reason = $2,
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [status, reason, id]
    );
    const row = result.rows[0] || null;
    if (!row) return null;

    if (eventType) {
      await tx.query(
        `INSERT INTO booking_events (booking_id, actor_id, event_type, payload)
         VALUES ($1, $2, $3, $4::jsonb)`,
        [id, actorId, eventType, JSON.stringify(payload || {})]
      );
    }

    return row;
  });
}

export async function recordEvent({ booking_id, actor_id = null, event_type, payload = {} }) {
  await query(
    `INSERT INTO booking_events (booking_id, actor_id, event_type, payload)
     VALUES ($1, $2, $3, $4::jsonb)`,
    [booking_id, actor_id, event_type, JSON.stringify(payload)]
  );
}

/* ── Hold expiry helpers ─────────────────────────────────────────────────── */

export async function clearHoldExpiry(id) {
  const result = await query(
    `UPDATE bookings
     SET hold_expires_at = NULL,
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0] || null;
}

export async function sweepExpiredHolds() {
  return withTransaction(async (tx) => {
    const result = await tx.query(
      `WITH expired AS (
         SELECT b.id, b.guest_id, b.code, b.listing_id
         FROM bookings b
         WHERE b.status = 'pending_payment'
           AND b.hold_expires_at IS NOT NULL
           AND b.hold_expires_at < NOW()
       )
       UPDATE bookings b
          SET status = 'cancelled',
              cancellation_reason = 'Payment hold expired',
              hold_expires_at = NULL,
              updated_at = NOW()
         FROM expired e
        WHERE b.id = e.id
        RETURNING b.id, b.guest_id, b.code, b.listing_id`
    );

    if (result.rows.length === 0) return [];

    const ids = result.rows.map((r) => r.id);
    await tx.query(
      `INSERT INTO booking_events (booking_id, actor_id, event_type, payload)
       SELECT unnest($1::uuid[]), NULL, 'booking.hold_expired', '{"reason":"Payment hold expired"}'::jsonb`,
      [ids]
    );

    const titleResult = await tx.query(
      `SELECT b.id, l.title_en AS listing_title_en
       FROM bookings b
       JOIN listings l ON l.id = b.listing_id
       WHERE b.id = ANY($1::uuid[])`,
      [ids]
    );
    const titleMap = new Map(titleResult.rows.map((r) => [r.id, r.listing_title_en]));

    return result.rows.map((row) => ({
      ...row,
      listing_title_en: titleMap.get(row.id) || 'your booking',
    }));
  });
}

/* ── Active-hold lookup (soft gate for the single-hold invariant) ────────── */

/**
 * Finds the guest's current active `pending_payment` booking, if any.
 * Returns `null` when the guest has no live hold (or when their previous
 * hold has expired — the sweeper will cancel it on the next read).
 *
 * Used by `booking.service.createBooking` as a pre-check before INSERT:
 *   - If a row exists → throw `booking.active_hold_exists` with the
 *     booking id + code + hold_expires_at so the client can route the
 *     guest to `/bookings/:id` to complete or cancel.
 *
 * The DB partial unique index `bookings_one_pending_per_guest` (migration
 * 033) is the authoritative rule — this query is the friendly error path.
 *
 * @param {string} guestId
 * @returns {Promise<object|null>}
 */
export async function findActivePendingByGuest(guestId) {
  const result = await query(
    `SELECT b.id, b.code, b.hold_expires_at, b.created_at,
            b.listing_id, b.total, b.currency,
            l.title_en AS listing_title_en,
            l.title_am AS listing_title_am,
            l.city AS listing_city
     FROM bookings b
     JOIN listings l ON l.id = b.listing_id
     WHERE b.guest_id = $1
       AND b.status = 'pending_payment'
       AND (b.hold_expires_at IS NULL OR b.hold_expires_at > NOW())
     ORDER BY b.created_at DESC
     LIMIT 1`,
    [guestId]
  );
  return result.rows[0] || null;
}

export default Object.freeze({
  generateBookingCode,
  findById,
  findByCode,
  listByGuest,
  listAdmin,
  create,
  setStatus,
  recordEvent,
  clearHoldExpiry,
  sweepExpiredHolds,
  findActivePendingByGuest,
});