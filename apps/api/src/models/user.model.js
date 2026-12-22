// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE API — User Model
//  * Path: apps/api/src/models/user.model.js
//  *
//  * Purpose:
//  *   All SQL touching the `users` table lives here. Every query is
//  *   parameterized. No business logic — that belongs in the service layer.
//  *
//  * Column whitelist:
//  *   The `SAFE_USER_COLUMNS` constant defines which columns may leave the
//  *   database toward the API. Password hashes NEVER appear in responses.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// import { query } from '../db/pool.js';

// /* ── Safe Column Projection ──────────────────────────────────────────────── */

// const SAFE_USER_COLUMNS = `
//   id,
//   email,
//   phone,
//   full_name,
//   role,
//   preferred_lang,
//   status,
//   email_verified,
//   phone_verified,
//   last_login_at,
//   created_at,
//   updated_at
// `;

// /* ── Reads ───────────────────────────────────────────────────────────────── */

// /**
//  * Finds a user by id. Returns safe fields only.
//  *
//  * @param {string} id
//  * @returns {Promise<object|null>}
//  */
// export async function findById(id) {
//   const result = await query(
//     `SELECT ${SAFE_USER_COLUMNS} FROM users WHERE id = $1 LIMIT 1`,
//     [id]
//   );
//   return result.rows[0] || null;
// }

// /**
//  * Finds a user by email — case-insensitive.
//  * Returns safe fields only.
//  *
//  * @param {string} email
//  * @returns {Promise<object|null>}
//  */
// export async function findByEmail(email) {
//   const result = await query(
//     `SELECT ${SAFE_USER_COLUMNS} FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
//     [email]
//   );
//   return result.rows[0] || null;
// }

// /**
//  * Finds a user by email INCLUDING password_hash — used only by the login
//  * flow. Never expose this result directly.
//  *
//  * @param {string} email
//  * @returns {Promise<object|null>}
//  */
// export async function findByEmailWithPassword(email) {
//   const result = await query(
//     `SELECT ${SAFE_USER_COLUMNS}, password_hash FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
//     [email]
//   );
//   return result.rows[0] || null;
// }

// /**
//  * Finds a user by phone — used to enforce uniqueness on register.
//  *
//  * @param {string} phone
//  * @returns {Promise<object|null>}
//  */
// export async function findByPhone(phone) {
//   const result = await query(
//     `SELECT ${SAFE_USER_COLUMNS} FROM users WHERE phone = $1 LIMIT 1`,
//     [phone]
//   );
//   return result.rows[0] || null;
// }

// /**
//  * Lists users with optional role/status filters and pagination.
//  *
//  * @param {object} params
//  * @param {string} [params.role]
//  * @param {string} [params.status]
//  * @param {number} params.limit
//  * @param {number} params.offset
//  * @returns {Promise<{ rows: object[], total: number }>}
//  */
// export async function list({ role, status, limit, offset }) {
//   const conditions = [];
//   const params = [];

//   if (role) {
//     params.push(role);
//     conditions.push(`role = $${params.length}`);
//   }
//   if (status) {
//     params.push(status);
//     conditions.push(`status = $${params.length}`);
//   }

//   const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

//   const countResult = await query(
//     `SELECT COUNT(*)::int AS total FROM users ${whereClause}`,
//     params
//   );

//   params.push(limit, offset);
//   const rowsResult = await query(
//     `SELECT ${SAFE_USER_COLUMNS}
//      FROM users
//      ${whereClause}
//      ORDER BY created_at DESC
//      LIMIT $${params.length - 1} OFFSET $${params.length}`,
//     params
//   );

//   return { rows: rowsResult.rows, total: countResult.rows[0].total };
// }

// /**
//  * Returns all active admins and super_admins. Used for admin-facing
//  * notification fan-out (payments pending verification, listing approvals,
//  * host applications).
//  *
//  * Ordered by created_at ASC so the longest-serving admin gets notified
//  * first — deterministic ordering helps tests and audit logs.
//  *
//  * @returns {Promise<Array<{ id: string, email: string, full_name: string }>>}
//  */
// export async function listAdmins() {
//   const result = await query(
//     `SELECT id, email, full_name
//      FROM users
//      WHERE role IN ('admin', 'super_admin')
//        AND status = 'active'
//      ORDER BY created_at ASC`
//   );
//   return result.rows;
// }

// /* ── Writes ──────────────────────────────────────────────────────────────── */

// /**
//  * Creates a new user. Returns safe fields.
//  *
//  * @param {object} data
//  * @param {string} data.email
//  * @param {string|null} data.phone
//  * @param {string} data.password_hash
//  * @param {string} data.full_name
//  * @param {string} data.role
//  * @param {string} data.preferred_lang
//  * @returns {Promise<object>}
//  */
// export async function create(data) {
//   const result = await query(
//     `INSERT INTO users (email, phone, password_hash, full_name, role, preferred_lang, status)
//      VALUES (LOWER($1), $2, $3, $4, $5, $6, 'active')
//      RETURNING ${SAFE_USER_COLUMNS}`,
//     [
//       data.email,
//       data.phone || null,
//       data.password_hash,
//       data.full_name,
//       data.role,
//       data.preferred_lang,
//     ]
//   );
//   return result.rows[0];
// }

// /**
//  * Updates the last_login_at timestamp.
//  *
//  * @param {string} id
//  */
// export async function touchLastLogin(id) {
//   await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [id]);
// }

// /**
//  * Updates the password hash.
//  *
//  * @param {string} id
//  * @param {string} passwordHash
//  */
// export async function updatePasswordHash(id, passwordHash) {
//   await query(
//     'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
//     [passwordHash, id]
//   );
// }

// /**
//  * Updates the user's preferred language.
//  *
//  * @param {string} id
//  * @param {string} preferredLang
//  */
// export async function updatePreferredLanguage(id, preferredLang) {
//   await query(
//     'UPDATE users SET preferred_lang = $1, updated_at = NOW() WHERE id = $2',
//     [preferredLang, id]
//   );
// }

// /**
//  * Suspends a user account.
//  *
//  * @param {string} id
//  */
// export async function suspend(id) {
//   await query(
//     "UPDATE users SET status = 'suspended', updated_at = NOW() WHERE id = $1",
//     [id]
//   );
// }

// /**
//  * Reactivates a suspended user account.
//  *
//  * @param {string} id
//  */
// export async function reactivate(id) {
//   await query(
//     "UPDATE users SET status = 'active', updated_at = NOW() WHERE id = $1",
//     [id]
//   );
// }

// export default Object.freeze({
//   findById,
//   findByEmail,
//   findByEmailWithPassword,
//   findByPhone,
//   list,
//   listAdmins,
//   create,
//   touchLastLogin,
//   updatePasswordHash,
//   updatePreferredLanguage,
//   suspend,
//   reactivate,
// });



























/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — User Model
 * Path: apps/api/src/models/user.model.js
 *
 * Purpose:
 *   All SQL touching the `users` table. Every query is parameterized.
 *
 *   Admin operations are intentionally separate functions — they never share
 *   a query builder with the self-service paths so an admin grant can never
 *   leak into a regular user flow.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { query } from '../db/pool.js';

/* ── Safe Column Projection ──────────────────────────────────────────────── */

const SAFE_USER_COLUMNS = `
  id,
  email,
  phone,
  full_name,
  role,
  preferred_lang,
  status,
  email_verified,
  phone_verified,
  last_login_at,
  created_at,
  updated_at
`;

/* ── Reads ───────────────────────────────────────────────────────────────── */

export async function findById(id) {
  const result = await query(
    `SELECT ${SAFE_USER_COLUMNS} FROM users WHERE id = $1 LIMIT 1`,
    [id]
  );
  return result.rows[0] || null;
}

/**
 * Returns a user row plus aggregate counts used by the admin detail page.
 * Counts are computed from the user's owned resources in a single round-trip.
 *
 * @param {string} id
 * @returns {Promise<object|null>}
 */
export async function findByIdWithStats(id) {
  const result = await query(
    `SELECT ${SAFE_USER_COLUMNS.replace(/(\w+)/g, 'u.$1')},
            h.id AS host_id,
            h.display_name AS host_display_name,
            h.verification_status AS host_verification_status,
            h.status AS host_status,
            (SELECT COUNT(*)::int FROM bookings WHERE guest_id = u.id) AS bookings_count,
            (SELECT COUNT(*)::int FROM listings l JOIN hosts h2 ON h2.id = l.host_id WHERE h2.user_id = u.id) AS listings_count
     FROM users u
     LEFT JOIN hosts h ON h.user_id = u.id
     WHERE u.id = $1
     LIMIT 1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function findByEmail(email) {
  const result = await query(
    `SELECT ${SAFE_USER_COLUMNS} FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
    [email]
  );
  return result.rows[0] || null;
}

export async function findByEmailWithPassword(email) {
  const result = await query(
    `SELECT ${SAFE_USER_COLUMNS}, password_hash FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
    [email]
  );
  return result.rows[0] || null;
}

export async function findByPhone(phone) {
  const result = await query(
    `SELECT ${SAFE_USER_COLUMNS} FROM users WHERE phone = $1 LIMIT 1`,
    [phone]
  );
  return result.rows[0] || null;
}

/**
 * Lists users with role/status filters, an optional case-insensitive search
 * across email/full_name/phone, and pagination. Used by the admin users page.
 *
 * @param {object} params
 * @param {string} [params.role]
 * @param {string} [params.status]
 * @param {string} [params.search]
 * @param {number} params.limit
 * @param {number} params.offset
 * @returns {Promise<{ rows: object[], total: number }>}
 */
export async function list({ role, status, search, limit, offset }) {
  const conditions = [];
  const params = [];

  if (role) {
    params.push(role);
    conditions.push(`role = $${params.length}`);
  }
  if (status) {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }
  if (search && String(search).trim().length > 0) {
    params.push(`%${String(search).trim().toLowerCase()}%`);
    const idx = params.length;
    conditions.push(
      `(LOWER(email) LIKE $${idx} OR LOWER(full_name) LIKE $${idx} OR COALESCE(phone, '') LIKE $${idx})`
    );
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const countResult = await query(
    `SELECT COUNT(*)::int AS total FROM users ${whereClause}`,
    params
  );

  params.push(limit, offset);
  const rowsResult = await query(
    `SELECT ${SAFE_USER_COLUMNS}
     FROM users
     ${whereClause}
     ORDER BY created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return { rows: rowsResult.rows, total: countResult.rows[0].total };
}

/**
 * Returns all active admins and super_admins for admin-facing notification
 * fan-out.
 *
 * @returns {Promise<Array<{ id: string, email: string, full_name: string }>>}
 */
export async function listAdmins() {
  const result = await query(
    `SELECT id, email, full_name
     FROM users
     WHERE role IN ('admin', 'super_admin')
       AND status = 'active'
     ORDER BY created_at ASC`
  );
  return result.rows;
}

/* ── Writes ──────────────────────────────────────────────────────────────── */

export async function create(data) {
  const result = await query(
    `INSERT INTO users (email, phone, password_hash, full_name, role, preferred_lang, status)
     VALUES (LOWER($1), $2, $3, $4, $5, $6, 'active')
     RETURNING ${SAFE_USER_COLUMNS}`,
    [
      data.email,
      data.phone || null,
      data.password_hash,
      data.full_name,
      data.role,
      data.preferred_lang,
    ]
  );
  return result.rows[0];
}

export async function touchLastLogin(id) {
  await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [id]);
}

export async function updatePasswordHash(id, passwordHash) {
  await query(
    'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
    [passwordHash, id]
  );
}

export async function updatePreferredLanguage(id, preferredLang) {
  await query(
    'UPDATE users SET preferred_lang = $1, updated_at = NOW() WHERE id = $2',
    [preferredLang, id]
  );
}

export async function suspend(id) {
  await query(
    "UPDATE users SET status = 'suspended', updated_at = NOW() WHERE id = $1",
    [id]
  );
}

export async function reactivate(id) {
  await query(
    "UPDATE users SET status = 'active', updated_at = NOW() WHERE id = $1",
    [id]
  );
}

/**
 * Admin profile edit — full_name / phone / email change. Email changes are
 * guarded at the service layer (uniqueness check).
 *
 * @param {string} id
 * @param {object} patch
 * @returns {Promise<object|null>}
 */
export async function updateProfile(id, patch) {
  const columns = ['full_name', 'phone', 'email'];
  const fields = [];
  const params = [];

  for (const col of columns) {
    if (Object.prototype.hasOwnProperty.call(patch, col)) {
      let value = patch[col];
      if (col === 'email' && typeof value === 'string') value = value.toLowerCase();
      params.push(value);
      fields.push(`${col} = $${params.length}`);
    }
  }

  if (fields.length === 0) return findById(id);

  params.push(id);
  const result = await query(
    `UPDATE users
     SET ${fields.join(', ')}, updated_at = NOW()
     WHERE id = $${params.length}
     RETURNING ${SAFE_USER_COLUMNS}`,
    params
  );
  return result.rows[0] || null;
}

/**
 * Changes a user's role. Only the super_admin path should call this — the
 * service layer enforces the privilege gate.
 *
 * @param {string} id
 * @param {'guest'|'host'|'admin'|'super_admin'} role
 * @returns {Promise<object|null>}
 */
export async function updateRole(id, role) {
  const result = await query(
    'UPDATE users SET role = $1, updated_at = NOW() WHERE id = $2 RETURNING ' +
      SAFE_USER_COLUMNS,
    [role, id]
  );
  return result.rows[0] || null;
}

/**
 * Soft delete — flips status to 'deleted'. The row stays so bookings/reviews
 * keep their foreign keys intact. Sessions are revoked by the service layer.
 *
 * @param {string} id
 * @returns {Promise<object|null>}
 */
export async function softDelete(id) {
  const result = await query(
    "UPDATE users SET status = 'deleted', updated_at = NOW() WHERE id = $1 RETURNING " +
      SAFE_USER_COLUMNS,
    [id]
  );
  return result.rows[0] || null;
}

/**
 * Hard delete — removes the user row. Foreign-key cascades drop owned
 * hosts, listings, bookings, payments, favorites, reviews. Admin-only.
 *
 * @param {string} id
 * @returns {Promise<boolean>}
 */
export async function hardDelete(id) {
  const result = await query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
  return result.rowCount > 0;
}

export default Object.freeze({
  findById,
  findByIdWithStats,
  findByEmail,
  findByEmailWithPassword,
  findByPhone,
  list,
  listAdmins,
  create,
  touchLastLogin,
  updatePasswordHash,
  updatePreferredLanguage,
  suspend,
  reactivate,
  updateProfile,
  updateRole,
  softDelete,
  hardDelete,
});