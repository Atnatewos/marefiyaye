/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Admin Users Controller
 * Path: apps/api/src/controllers/users.controller.js
 *
 * Purpose:
 *   HTTP glue for admin user management. All business logic lives in
 *   user.service.js.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { ok, noContent } from '../utils/response.js';
import userService from '../services/user.service.js';
import { PAGINATION_LIMITS } from '../config/constants.js';

function readPagination(req) {
  const page = Math.max(
    PAGINATION_LIMITS.MIN_PAGE,
    Number.parseInt(req.query.page, 10) || 1
  );
  const limit = Math.min(
    PAGINATION_LIMITS.MAX_LIMIT,
    Math.max(
      PAGINATION_LIMITS.MIN_LIMIT,
      Number.parseInt(req.query.limit, 10) || PAGINATION_LIMITS.DEFAULT_LIMIT
    )
  );
  return { limit, offset: (page - 1) * limit, page };
}

function clientMeta(req) {
  return {
    ip: req.ip || null,
    userAgent: req.get('user-agent') || null,
  };
}

export async function listHandler(req, res) {
  const { limit, offset, page } = readPagination(req);
  const { rows, total } = await userService.list({
    role: req.query.role || undefined,
    status: req.query.status || undefined,
    search: req.query.search || undefined,
    limit,
    offset,
  });
  return ok(
    res,
    { users: rows },
    { meta: { page, limit, total, totalPages: Math.ceil(total / limit) } }
  );
}

export async function detailHandler(req, res) {
  const user = await userService.getByIdWithStats(req.params.id);
  return ok(res, { user });
}

export async function updateProfileHandler(req, res) {
  const user = await userService.updateProfile({
    userId: req.params.id,
    patch: req.body,
    actorId: req.user.id,
    actorRole: req.user.role,
    ...clientMeta(req),
  });
  return ok(res, { user });
}

export async function suspendHandler(req, res) {
  const user = await userService.suspend({
    userId: req.params.id,
    reason: req.body.reason || null,
    actorId: req.user.id,
    actorRole: req.user.role,
    ...clientMeta(req),
  });
  return ok(res, { user });
}

export async function reactivateHandler(req, res) {
  const user = await userService.reactivate({
    userId: req.params.id,
    actorId: req.user.id,
    actorRole: req.user.role,
    ...clientMeta(req),
  });
  return ok(res, { user });
}

export async function changeRoleHandler(req, res) {
  const user = await userService.changeRole({
    userId: req.params.id,
    role: req.body.role,
    actorId: req.user.id,
    actorRole: req.user.role,
    ...clientMeta(req),
  });
  return ok(res, { user });
}

export async function deleteHandler(req, res) {
  const result = await userService.deleteUser({
    userId: req.params.id,
    mode: req.body.mode,
    actorId: req.user.id,
    actorRole: req.user.role,
    ...clientMeta(req),
  });
  if (req.body.mode === 'hard') {
    return noContent(res);
  }
  return ok(res, { user: result });
}

export async function forceLogoutHandler(req, res) {
  const result = await userService.forceLogout({
    userId: req.params.id,
    actorId: req.user.id,
    actorRole: req.user.role,
    ...clientMeta(req),
  });
  return ok(res, result);
}

export default Object.freeze({
  listHandler,
  detailHandler,
  updateProfileHandler,
  suspendHandler,
  reactivateHandler,
  changeRoleHandler,
  deleteHandler,
  forceLogoutHandler,
});