/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Host Controller
 * Path: apps/api/src/controllers/host.controller.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { ok, created } from '../utils/response.js';
import hostService from '../services/host.service.js';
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

export async function getOwnHandler(req, res) {
  const host = await hostService.getByUserId(req.user.id);
  return ok(res, { host });
}

export async function registerHandler(req, res) {
  const host = await hostService.registerHost({ userId: req.user.id, data: req.body });
  return created(res, { host });
}

export async function updateOwnHandler(req, res) {
  const host = await hostService.updateOwnProfile({ userId: req.user.id, patch: req.body });
  return ok(res, { host });
}

export async function listAdminHandler(req, res) {
  const { limit, offset, page } = readPagination(req);
  const filters = {
    verification_status: req.query.verification_status || undefined,
    status: req.query.status || undefined,
    search: req.query.search || undefined,
  };
  const { rows, total } = await hostService.listAdmin({ ...filters, limit, offset });
  return ok(
    res,
    { hosts: rows },
    { meta: { page, limit, total, totalPages: Math.ceil(total / limit) } }
  );
}

export async function verifyHandler(req, res) {
  const host = await hostService.setVerification({
    hostId: req.params.id,
    status: req.body.status,
    reason: req.body.reason || null,
    actorId: req.user.id,
    ip: req.ip,
    userAgent: req.get('user-agent') || null,
  });
  return ok(res, { host });
}

export async function adminDetailHandler(req, res) {
  const host = await hostService.getById(req.params.id);
  return ok(res, { host });
}

export async function adminUpdateHandler(req, res) {
  const host = await hostService.adminUpdateHost({
    hostId: req.params.id,
    patch: req.body,
    actorId: req.user.id,
    ip: req.ip,
    userAgent: req.get('user-agent') || null,
  });
  return ok(res, { host });
}

export async function adminSuspendHandler(req, res) {
  const host = await hostService.adminSuspend({
    hostId: req.params.id,
    actorId: req.user.id,
    ip: req.ip,
    userAgent: req.get('user-agent') || null,
  });
  return ok(res, { host });
}

export async function adminReactivateHandler(req, res) {
  const host = await hostService.adminReactivate({
    hostId: req.params.id,
    actorId: req.user.id,
    ip: req.ip,
    userAgent: req.get('user-agent') || null,
  });
  return ok(res, { host });
}

export default Object.freeze({
  getOwnHandler,
  registerHandler,
  updateOwnHandler,
  listAdminHandler,
  verifyHandler,
  adminDetailHandler,
  adminUpdateHandler,
  adminSuspendHandler,
  adminReactivateHandler,
});