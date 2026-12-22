/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Notification Model
 * Path: apps/api/src/models/notification.model.js
 *
 * Purpose:
 *   SQL for in-app notifications. Titles/bodies are stored as i18n keys +
 *   interpolation params so the same row renders in EN or AM.
 *
 *   Functions:
 *     - create               → insert a new notification
 *     - listByUser           → paginated list, returns { rows, total, unread }
 *     - markRead             → flip one notification to read for a user
 *     - markAllRead          → flip all unread notifications to read
 *     - remove               → delete a single notification owned by a user
 *     - deleteReadOlderThan  → cleanup job: delete old read notifications
 *
 * All queries are parameterized. No string interpolation of user input.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { query } from '../db/pool.js';

/**
 * Inserts a new notification and returns the full row.
 *
 * @param {object} data
 * @param {string} data.user_id      — recipient
 * @param {string} data.type         — NOTIFICATION_TYPES value
 * @param {string} data.title_key    — i18n key (e.g. 'notifications.booking.created.title')
 * @param {string} data.body_key     — i18n key (e.g. 'notifications.booking.created.body')
 * @param {object} [data.body_params] — interpolation params for the body
 * @param {string|null} [data.link]  — optional deep-link destination
 * @returns {Promise<object>}
 */
export async function create(data) {
  const result = await query(
    `INSERT INTO notifications (user_id, type, title_key, body_key, body_params, link)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6)
     RETURNING *`,
    [
      data.user_id,
      data.type,
      data.title_key,
      data.body_key,
      JSON.stringify(data.body_params || {}),
      data.link || null,
    ]
  );
  return result.rows[0];
}

/**
 * Lists notifications for a user, newest first.
 *
 * Returns both the page of rows AND aggregate counts so a single call
 * serves both the dropdown (unread badge) and the notifications page.
 *
 * @param {object} params
 * @param {string} params.user_id
 * @param {boolean} [params.unread_only=false]
 * @param {number} params.limit
 * @param {number} params.offset
 * @returns {Promise<{ rows: object[], total: number, unread: number }>}
 */
export async function listByUser({ user_id, unread_only = false, limit, offset }) {
  const conditions = ['user_id = $1'];
  const params = [user_id];

  if (unread_only) {
    conditions.push('is_read = FALSE');
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;

  /* Aggregate counts — total in filter scope + total unread overall */
  const countResult = await query(
    `SELECT COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE is_read = FALSE)::int AS unread
     FROM notifications
     ${whereClause}`,
    params
  );

  params.push(limit, offset);
  const rowsResult = await query(
    `SELECT id, type, title_key, body_key, body_params, link, is_read, created_at
     FROM notifications
     ${whereClause}
     ORDER BY created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return {
    rows: rowsResult.rows,
    total: countResult.rows[0].total,
    unread: countResult.rows[0].unread,
  };
}

/**
 * Marks a single notification as read, scoped to the owning user.
 * A notification belonging to another user is a no-op (returns null).
 *
 * @param {string} id
 * @param {string} userId
 * @returns {Promise<object|null>}
 */
export async function markRead(id, userId) {
  const result = await query(
    `UPDATE notifications
     SET is_read = TRUE
     WHERE id = $1 AND user_id = $2
     RETURNING id, is_read`,
    [id, userId]
  );
  return result.rows[0] || null;
}

/**
 * Marks all unread notifications for a user as read.
 *
 * @param {string} userId
 * @returns {Promise<number>} rows updated
 */
export async function markAllRead(userId) {
  const result = await query(
    `UPDATE notifications SET is_read = TRUE
     WHERE user_id = $1 AND is_read = FALSE
     RETURNING id`,
    [userId]
  );
  return result.rowCount;
}

/**
 * Removes a single notification, scoped to the owning user.
 *
 * @param {string} id
 * @param {string} userId
 * @returns {Promise<boolean>} true if deleted, false if not found
 */
export async function remove(id, userId) {
  const result = await query(
    'DELETE FROM notifications WHERE id = $1 AND user_id = $2 RETURNING id',
    [id, userId]
  );
  return result.rowCount > 0;
}

/**
 * Deletes read notifications older than `days` days.
 * Used by the cleanup job (config-driven via `notifications.retention_days`).
 *
 * @param {number} days
 * @returns {Promise<number>} rows deleted
 */
export async function deleteReadOlderThan(days) {
  const result = await query(
    `DELETE FROM notifications
     WHERE is_read = TRUE
       AND created_at < NOW() - ($1 || ' days')::interval`,
    [days]
  );
  return result.rowCount;
}

export default Object.freeze({
  create,
  listByUser,
  markRead,
  markAllRead,
  remove,
  deleteReadOlderThan,
});