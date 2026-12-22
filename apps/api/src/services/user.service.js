/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — User Service (Admin Operations)
 * Path: apps/api/src/services/user.service.js
 *
 * Purpose:
 *   Business logic for admin user management: list, detail, update profile,
 *   suspend, reactivate, change role, soft/hard delete, force logout.
 *
 *   Every mutation:
 *     - writes an audit row with before/after snapshots
 *     - revokes the user's refresh tokens where appropriate
 *     - refuses to act on the acting admin themselves
 *     - enforces the super_admin gate for privileged actions
 *
 * Privilege gates:
 *   - update profile / suspend / reactivate: admin or super_admin
 *   - change role:                           super_admin only
 *   - delete (soft or hard):                 super_admin only
 *   - force logout:                          admin or super_admin
 * ─────────────────────────────────────────────────────────────────────────────
 */

import userModel from '../models/user.model.js';
import refreshTokenModel from '../models/refreshToken.model.js';
import auditService from './audit.service.js';
import { AppError } from '../middleware/error.middleware.js';
import { logger } from '../utils/logger.js';
import {
  ROLES,
  ROLE_VALUES,
  USER_STATUS,
  AUDIT_ACTIONS,
} from '@marefiyaye/shared/constants';
import { AUDIT_RESOURCES } from '../config/constants.js';

/* ── Internal helpers ────────────────────────────────────────────────────── */

function assertSuperAdmin(actorRole) {
  if (actorRole !== ROLES.SUPER_ADMIN) {
    throw new AppError({
      status: 403,
      code: 'admin.super_admin_only',
      message: 'errors.admin.superAdminOnly',
    });
  }
}

function assertCanActOnUser({ actor, target }) {
  if (actor.id === target.id) {
    throw new AppError({
      status: 400,
      code: 'admin.cannot_act_on_self',
      message: 'errors.admin.cannotImpersonateSelf',
    });
  }
  if (target.role === ROLES.SUPER_ADMIN) {
    throw new AppError({
      status: 403,
      code: 'admin.cannot_act_on_super_admin',
      message: 'errors.admin.superAdminOnly',
    });
  }
  if (actor.role !== ROLES.SUPER_ADMIN && target.role === ROLES.ADMIN) {
    throw new AppError({
      status: 403,
      code: 'admin.cannot_act_on_admin',
      message: 'errors.forbidden',
    });
  }
}

/* ── Reads ───────────────────────────────────────────────────────────────── */

export async function list({ role, status, search, limit, offset }) {
  return userModel.list({ role, status, search, limit, offset });
}

export async function getByIdWithStats(id) {
  const user = await userModel.findByIdWithStats(id);
  if (!user) {
    throw new AppError({ status: 404, code: 'user.not_found', message: 'errors.notFound' });
  }
  return user;
}

/* ── Writes ──────────────────────────────────────────────────────────────── */

/**
 * Admin profile edit — full_name, email, phone, preferred_lang.
 * Writes before/after audit; enforces email uniqueness on change.
 */
export async function updateProfile({
  userId,
  patch,
  actorId,
  actorRole,
  ip = null,
  userAgent = null,
}) {
  const target = await userModel.findById(userId);
  if (!target) {
    throw new AppError({ status: 404, code: 'user.not_found', message: 'errors.notFound' });
  }

  /* Email uniqueness when changed */
  if (patch.email && patch.email.toLowerCase() !== (target.email || '').toLowerCase()) {
    const existing = await userModel.findByEmail(patch.email);
    if (existing && existing.id !== userId) {
      throw new AppError({
        status: 409,
        code: 'auth.email_taken',
        message: 'errors.auth.emailTaken',
      });
    }
  }

  const updated = await userModel.updateProfile(userId, patch);

  await auditService.record({
    actorId,
    action: 'user.update',
    resourceType: AUDIT_RESOURCES.USER,
    resourceId: userId,
    before: {
      full_name: target.full_name,
      email: target.email,
      phone: target.phone,
      preferred_lang: target.preferred_lang,
    },
    after: {
      full_name: updated.full_name,
      email: updated.email,
      phone: updated.phone,
      preferred_lang: updated.preferred_lang,
    },
    ip,
    userAgent,
  });

  logger.info('[admin] user profile updated', { userId, actorId });
  return updated;
}

export async function suspend({
  userId,
  reason,
  actorId,
  actorRole,
  ip = null,
  userAgent = null,
}) {
  const target = await userModel.findById(userId);
  if (!target) {
    throw new AppError({ status: 404, code: 'user.not_found', message: 'errors.notFound' });
  }

  assertCanActOnUser({ actor: { id: actorId, role: actorRole }, target });

  if (target.status === USER_STATUS.SUSPENDED) {
    throw new AppError({
      status: 409,
      code: 'user.already_suspended',
      message: 'errors.conflict',
    });
  }

  await userModel.suspend(userId);
  await refreshTokenModel.revokeAllForUser(userId);

  await auditService.record({
    actorId,
    action: AUDIT_ACTIONS.USER_SUSPEND,
    resourceType: AUDIT_RESOURCES.USER,
    resourceId: userId,
    before: { status: target.status },
    after: { status: USER_STATUS.SUSPENDED, reason: reason || null },
    ip,
    userAgent,
  });

  logger.info('[admin] user suspended', { userId, actorId, reason });
  return userModel.findById(userId);
}

export async function reactivate({
  userId,
  actorId,
  actorRole,
  ip = null,
  userAgent = null,
}) {
  const target = await userModel.findById(userId);
  if (!target) {
    throw new AppError({ status: 404, code: 'user.not_found', message: 'errors.notFound' });
  }

  assertCanActOnUser({ actor: { id: actorId, role: actorRole }, target });

  if (target.status === USER_STATUS.ACTIVE) {
    throw new AppError({
      status: 409,
      code: 'user.already_active',
      message: 'errors.conflict',
    });
  }

  await userModel.reactivate(userId);

  await auditService.record({
    actorId,
    action: AUDIT_ACTIONS.USER_REACTIVATE,
    resourceType: AUDIT_RESOURCES.USER,
    resourceId: userId,
    before: { status: target.status },
    after: { status: USER_STATUS.ACTIVE },
    ip,
    userAgent,
  });

  logger.info('[admin] user reactivated', { userId, actorId });
  return userModel.findById(userId);
}

export async function changeRole({
  userId,
  role,
  actorId,
  actorRole,
  ip = null,
  userAgent = null,
}) {
  assertSuperAdmin(actorRole);

  if (!ROLE_VALUES.includes(role)) {
    throw new AppError({
      status: 400,
      code: 'validation.failed',
      message: 'errors.validation',
    });
  }

  const target = await userModel.findById(userId);
  if (!target) {
    throw new AppError({ status: 404, code: 'user.not_found', message: 'errors.notFound' });
  }

  if (actorId === userId) {
    throw new AppError({
      status: 400,
      code: 'admin.cannot_change_own_role',
      message: 'errors.admin.cannotImpersonateSelf',
    });
  }

  if (target.role === role) {
    return target;
  }

  await userModel.updateRole(userId, role);

  await auditService.record({
    actorId,
    action: 'user.role.change',
    resourceType: AUDIT_RESOURCES.USER,
    resourceId: userId,
    before: { role: target.role },
    after: { role },
    ip,
    userAgent,
  });

  logger.info('[admin] user role changed', { userId, from: target.role, to: role, actorId });
  return userModel.findById(userId);
}

export async function deleteUser({
  userId,
  mode,
  actorId,
  actorRole,
  ip = null,
  userAgent = null,
}) {
  assertSuperAdmin(actorRole);

  if (mode !== 'soft' && mode !== 'hard') {
    throw new AppError({
      status: 400,
      code: 'validation.failed',
      message: 'errors.validation',
      details: { mode, allowed: ['soft', 'hard'] },
    });
  }

  const target = await userModel.findById(userId);
  if (!target) {
    throw new AppError({ status: 404, code: 'user.not_found', message: 'errors.notFound' });
  }

  assertCanActOnUser({ actor: { id: actorId, role: actorRole }, target });

  await refreshTokenModel.revokeAllForUser(userId);

  if (mode === 'soft') {
    await userModel.softDelete(userId);
    await auditService.record({
      actorId,
      action: 'user.delete.soft',
      resourceType: AUDIT_RESOURCES.USER,
      resourceId: userId,
      before: { status: target.status, role: target.role, email: target.email },
      after: { status: USER_STATUS.DELETED },
      ip,
      userAgent,
    });
    logger.info('[admin] user soft-deleted', { userId, actorId });
    return userModel.findById(userId);
  }

  const removed = await userModel.hardDelete(userId);
  if (!removed) {
    throw new AppError({ status: 404, code: 'user.not_found', message: 'errors.notFound' });
  }

  await auditService.record({
    actorId,
    action: 'user.delete.hard',
    resourceType: AUDIT_RESOURCES.USER,
    resourceId: userId,
    before: {
      email: target.email,
      full_name: target.full_name,
      role: target.role,
      status: target.status,
    },
    after: null,
    ip,
    userAgent,
  });
  logger.info('[admin] user hard-deleted', { userId, actorId });
  return { id: userId, deleted: true };
}

export async function forceLogout({
  userId,
  actorId,
  actorRole,
  ip = null,
  userAgent = null,
}) {
  const target = await userModel.findById(userId);
  if (!target) {
    throw new AppError({ status: 404, code: 'user.not_found', message: 'errors.notFound' });
  }
  if (actorRole !== ROLES.SUPER_ADMIN && target.role === ROLES.SUPER_ADMIN) {
    throw new AppError({
      status: 403,
      code: 'admin.cannot_act_on_super_admin',
      message: 'errors.admin.superAdminOnly',
    });
  }

  await refreshTokenModel.revokeAllForUser(userId);

  await auditService.record({
    actorId,
    action: 'user.sessions.revoke',
    resourceType: AUDIT_RESOURCES.USER,
    resourceId: userId,
    before: null,
    after: { revoked: true },
    ip,
    userAgent,
  });

  logger.info('[admin] user sessions revoked', { userId, actorId });
  return { id: userId, revoked: true };
}

export default Object.freeze({
  list,
  getByIdWithStats,
  updateProfile,
  suspend,
  reactivate,
  changeRole,
  deleteUser,
  forceLogout,
});