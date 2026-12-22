// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE API — Host Service
//  * Path: apps/api/src/services/host.service.js
//  *
//  * Purpose:
//  *   Business logic for host profile creation, admin verification, and
//  *   admin host listing.
//  *
//  * Notification dispatch:
//  *   - setVerification (verified)  → notifyHostVerified
//  *   - setVerification (rejected)  → notifyHostRejected (with reason)
//  *   - setVerification (suspended) → no notification (out-of-band admin action)
//  *   - registerHost                → no notification (user just applied —
//  *                                   the admin queue picks it up as a new row)
//  *
//  *   All notification calls are wrapped in try/catch — a notification failure
//  *   must never abort the underlying verification action.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// import hostModel from '../models/host.model.js';
// import auditService from './audit.service.js';
// import notificationService from './notification.service.js';
// import { AUDIT_RESOURCES } from '../config/constants.js';
// import { AppError } from '../middleware/error.middleware.js';
// import { logger } from '../utils/logger.js';

// /* ── Reads ───────────────────────────────────────────────────────────────── */

// /**
//  * @param {string} userId
//  * @returns {Promise<object|null>}
//  */
// export async function getByUserId(userId) {
//   return hostModel.findByUserId(userId);
// }

// /**
//  * @param {string} id
//  * @returns {Promise<object>}
//  */
// export async function getById(id) {
//   const host = await hostModel.findById(id);
//   if (!host) {
//     throw new AppError({
//       status: 404,
//       code: 'host.not_found',
//       message: 'errors.notFound',
//     });
//   }
//   return host;
// }

// /**
//  * @param {object} params
//  * @returns {Promise<{ rows: object[], total: number }>}
//  */
// export async function listAdmin({ verification_status, status, limit, offset }) {
//   return hostModel.list({ verification_status, status, limit, offset });
// }

// /* ── Writes ──────────────────────────────────────────────────────────────── */

// /**
//  * Registers a host profile for the current user. Idempotent — if the user
//  * already has a host profile, the existing one is returned.
//  *
//  * @param {object} params
//  * @param {string} params.userId
//  * @param {object} params.data  — { display_name, bio?, avatar_url? }
//  * @returns {Promise<object>}
//  */
// export async function registerHost({ userId, data }) {
//   const existing = await hostModel.findByUserId(userId);
//   if (existing) return existing;

//   const created = await hostModel.create({
//     user_id: userId,
//     display_name: data.display_name,
//     bio: data.bio,
//     avatar_url: data.avatar_url,
//   });

//   logger.info('[host] registered', { hostId: created.id, userId });
//   return created;
// }

// /**
//  * @param {string} userId
//  * @param {object} patch
//  * @returns {Promise<object>}
//  */
// export async function updateOwnProfile({ userId, patch }) {
//   const host = await hostModel.findByUserId(userId);
//   if (!host) {
//     throw new AppError({
//       status: 404,
//       code: 'host.not_found',
//       message: 'errors.notFound',
//     });
//   }
//   return hostModel.update(host.id, patch);
// }

// /**
//  * Admin sets a host's verification status: verified / rejected / suspended.
//  *
//  * Fires the host notification:
//  *   - verified  → notifyHostVerified
//  *   - rejected  → notifyHostRejected (with reason)
//  *   - suspended → no notification (out-of-band admin action)
//  *
//  * The host user id comes from the host row (host.user_id).
//  *
//  * @param {object} params
//  * @param {string} params.hostId
//  * @param {'verified'|'rejected'|'suspended'} params.status
//  * @param {string|null} [params.reason]
//  * @param {string} params.actorId
//  * @param {string|null} [params.ip]
//  * @param {string|null} [params.userAgent]
//  * @returns {Promise<object>}
//  */
// export async function setVerification({ hostId, status, reason, actorId, ip = null, userAgent = null }) {
//   const existing = await hostModel.findById(hostId);
//   if (!existing) {
//     throw new AppError({
//       status: 404,
//       code: 'host.not_found',
//       message: 'errors.notFound',
//     });
//   }

//   const updated = await hostModel.setVerification({
//     id: hostId,
//     status,
//     reason,
//     actorId,
//   });

//   await auditService.record({
//     actorId,
//     action: `host.${status}`,
//     resourceType: AUDIT_RESOURCES.HOST,
//     resourceId: hostId,
//     before: { verification_status: existing.verification_status },
//     after: { verification_status: status, reason },
//     ip,
//     userAgent,
//   });

//   /* Notify the host user on verified / rejected */
//   try {
//     const hostUserId = existing.user_id || updated?.user_id || null;
//     if (hostUserId) {
//       if (status === 'verified') {
//         await notificationService.notifyHostVerified({ userId: hostUserId });
//       } else if (status === 'rejected') {
//         await notificationService.notifyHostRejected({
//           userId: hostUserId,
//           reason,
//         });
//       }
//       /* suspended → no notification (internal admin action) */
//     }
//   } catch (notifErr) {
//     logger.warn('[host] verification notification failed', {
//       error: notifErr?.message,
//       hostId,
//       status,
//     });
//   }

//   logger.info('[host] verification updated', { hostId, status, actorId });
//   return updated;
// }

// export default Object.freeze({
//   getByUserId,
//   getById,
//   listAdmin,
//   registerHost,
//   updateOwnProfile,
//   setVerification,
// });























/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Host Service
 * Path: apps/api/src/services/host.service.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

import hostModel from '../models/host.model.js';
import auditService from './audit.service.js';
import notificationService from './notification.service.js';
import { AUDIT_RESOURCES } from '../config/constants.js';
import { AppError } from '../middleware/error.middleware.js';
import { logger } from '../utils/logger.js';

export async function getByUserId(userId) {
  return hostModel.findByUserId(userId);
}

export async function getById(id) {
  const host = await hostModel.findById(id);
  if (!host) {
    throw new AppError({ status: 404, code: 'host.not_found', message: 'errors.notFound' });
  }
  return host;
}

export async function listAdmin({ verification_status, status, search, limit, offset }) {
  return hostModel.list({ verification_status, status, search, limit, offset });
}

export async function registerHost({ userId, data }) {
  const existing = await hostModel.findByUserId(userId);
  if (existing) return existing;
  const created = await hostModel.create({
    user_id: userId,
    display_name: data.display_name,
    bio: data.bio,
    avatar_url: data.avatar_url,
  });
  logger.info('[host] registered', { hostId: created.id, userId });
  return created;
}

export async function updateOwnProfile({ userId, patch }) {
  const host = await hostModel.findByUserId(userId);
  if (!host) {
    throw new AppError({ status: 404, code: 'host.not_found', message: 'errors.notFound' });
  }
  return hostModel.update(host.id, patch);
}

export async function setVerification({ hostId, status, reason, actorId, ip = null, userAgent = null }) {
  const existing = await hostModel.findById(hostId);
  if (!existing) {
    throw new AppError({ status: 404, code: 'host.not_found', message: 'errors.notFound' });
  }

  const updated = await hostModel.setVerification({
    id: hostId,
    status,
    reason,
    actorId,
  });

  await auditService.record({
    actorId,
    action: `host.${status}`,
    resourceType: AUDIT_RESOURCES.HOST,
    resourceId: hostId,
    before: { verification_status: existing.verification_status },
    after: { verification_status: status, reason },
    ip,
    userAgent,
  });

  try {
    const hostUserId = existing.user_id || updated?.user_id || null;
    if (hostUserId) {
      if (status === 'verified') {
        await notificationService.notifyHostVerified({ userId: hostUserId });
      } else if (status === 'rejected') {
        await notificationService.notifyHostRejected({ userId: hostUserId, reason });
      }
    }
  } catch (notifErr) {
    logger.warn('[host] verification notification failed', {
      error: notifErr?.message,
      hostId,
      status,
    });
  }

  logger.info('[host] verification updated', { hostId, status, actorId });
  return updated;
}

/**
 * Admin full edit — profile fields + status. Writes an audit row.
 *
 * @param {object} params
 * @param {string} params.hostId
 * @param {object} params.patch
 * @param {string} params.actorId
 * @param {string|null} [params.ip]
 * @param {string|null} [params.userAgent]
 */
export async function adminUpdateHost({ hostId, patch, actorId, ip = null, userAgent = null }) {
  const existing = await hostModel.findById(hostId);
  if (!existing) {
    throw new AppError({ status: 404, code: 'host.not_found', message: 'errors.notFound' });
  }

  const updated = await hostModel.adminUpdate(hostId, patch);

  await auditService.record({
    actorId,
    action: 'host.update',
    resourceType: AUDIT_RESOURCES.HOST,
    resourceId: hostId,
    before: {
      display_name: existing.display_name,
      bio: existing.bio,
      avatar_url: existing.avatar_url,
      status: existing.status,
    },
    after: {
      display_name: updated?.display_name,
      bio: updated?.bio,
      avatar_url: updated?.avatar_url,
      status: updated?.status,
    },
    ip,
    userAgent,
  });

  logger.info('[host] admin edit', { hostId, actorId });
  return updated;
}

export async function adminSuspend({ hostId, actorId, ip = null, userAgent = null }) {
  const existing = await hostModel.findById(hostId);
  if (!existing) {
    throw new AppError({ status: 404, code: 'host.not_found', message: 'errors.notFound' });
  }
  if (existing.status === 'suspended') {
    throw new AppError({ status: 409, code: 'host.already_suspended', message: 'errors.conflict' });
  }

  const updated = await hostModel.setStatus(hostId, 'suspended');

  await auditService.record({
    actorId,
    action: 'host.suspend',
    resourceType: AUDIT_RESOURCES.HOST,
    resourceId: hostId,
    before: { status: existing.status },
    after: { status: 'suspended' },
    ip,
    userAgent,
  });

  logger.info('[host] suspended', { hostId, actorId });
  return updated;
}

export async function adminReactivate({ hostId, actorId, ip = null, userAgent = null }) {
  const existing = await hostModel.findById(hostId);
  if (!existing) {
    throw new AppError({ status: 404, code: 'host.not_found', message: 'errors.notFound' });
  }
  if (existing.status === 'active') {
    throw new AppError({ status: 409, code: 'host.already_active', message: 'errors.conflict' });
  }

  const updated = await hostModel.setStatus(hostId, 'active');

  await auditService.record({
    actorId,
    action: 'host.reactivate',
    resourceType: AUDIT_RESOURCES.HOST,
    resourceId: hostId,
    before: { status: existing.status },
    after: { status: 'active' },
    ip,
    userAgent,
  });

  logger.info('[host] reactivated', { hostId, actorId });
  return updated;
}

export default Object.freeze({
  getByUserId,
  getById,
  listAdmin,
  registerHost,
  updateOwnProfile,
  setVerification,
  adminUpdateHost,
  adminSuspend,
  adminReactivate,
});