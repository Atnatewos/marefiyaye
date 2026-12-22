/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Impersonation Log Model
 * Path: apps/api/src/models/impersonationLog.model.js
 *
 * Purpose:
 *   Every admin impersonation session is recorded here. The row opens when
 *   start-impersonation fires and closes (ended_at set) when the admin stops
 *   — or is auto-closed by the cleanup job if the admin never returns.
 *
 *   This is the immutable session ledger; the audit_logs table records the
 *   two discrete events (start / stop) alongside it.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { query } from '../db/pool.js';

/**
 * Opens a new impersonation session row.
 *
 * @param {object} data
 * @param {string} data.admin_id
 * @param {string} data.target_user_id
 * @param {string|null} [data.reason]
 * @param {string|null} [data.ip_address]
 * @returns {Promise<object>}
 */
export async function open({ admin_id, target_user_id, reason = null, ip_address = null }) {
  const result = await query(
    `INSERT INTO impersonation_logs (admin_id, target_user_id, reason, ip_address)
     VALUES ($1, $2, $3, $4)
     RETURNING id, admin_id, target_user_id, reason, ip_address, started_at`,
    [admin_id, target_user_id, reason, ip_address]
  );
  return result.rows[0];
}

/**
 * Closes the most recent open session for an admin. Called from
 * stop-impersonation. Returns the closed row, or null if none was open.
 *
 * @param {string} adminId
 * @returns {Promise<object|null>}
 */
export async function closeLatestForAdmin(adminId) {
  const result = await query(
    `UPDATE impersonation_logs
     SET ended_at = NOW()
     WHERE id = (
       SELECT id FROM impersonation_logs
       WHERE admin_id = $1 AND ended_at IS NULL
       ORDER BY started_at DESC
       LIMIT 1
     )
     RETURNING id, admin_id, target_user_id, started_at, ended_at`,
    [adminId]
  );
  return result.rows[0] || null;
}

/**
 * Lists impersonation sessions for the admin audit view.
 *
 * @param {object} params
 * @param {number} params.limit
 * @param {number} params.offset
 * @param {string} [params.admin_id]
 * @param {string} [params.target_user_id]
 * @returns {Promise<{ rows: object[], total: number }>}
 */
export async function list({ limit, offset, admin_id, target_user_id }) {
  const conditions = [];
  const params = [];

  if (admin_id) {
    params.push(admin_id);
    conditions.push(`il.admin_id = $${params.length}`);
  }
  if (target_user_id) {
    params.push(target_user_id);
    conditions.push(`il.target_user_id = $${params.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const countResult = await query(
    `SELECT COUNT(*)::int AS total FROM impersonation_logs il ${whereClause}`,
    params
  );

  params.push(limit, offset);
  const rowsResult = await query(
    `SELECT il.id, il.admin_id, il.target_user_id, il.reason, il.ip_address,
            il.started_at, il.ended_at,
            a.email AS admin_email, a.full_name AS admin_name,
            t.email AS target_email, t.full_name AS target_name
     FROM impersonation_logs il
     JOIN users a ON a.id = il.admin_id
     JOIN users t ON t.id = il.target_user_id
     ${whereClause}
     ORDER BY il.started_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return { rows: rowsResult.rows, total: countResult.rows[0].total };
}

export default Object.freeze({
  open,
  closeLatestForAdmin,
  list,
});