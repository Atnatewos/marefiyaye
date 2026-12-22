/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Banner Service
 * Path: apps/api/src/services/banner.service.js
 *
 * Purpose:
 *   Business logic for banner reads (public + admin) and admin mutations.
 *   Public reads support an optional placement filter; when omitted, returns
 *   all active banners across placements.
 *
 * Error contract:
 *   Thrown errors carry `{ status, code, message }` so the centralized
 *   error middleware can map them to JSON responses in the same shape as
 *   `fail()` from utils/response.js.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import bannerModel from '../models/banner.model.js';
import * as auditService from './audit.service.js';

const ALLOWED_PLACEMENTS = ['top_bar', 'home_hero', 'listing_top'];

/**
 * Returns active banners. When `placement` is null, returns every active
 * banner across all placements.
 *
 * @param {string|null} placement
 * @returns {Promise<Array<object>>}
 */
async function listPublicByPlacement(placement) {
  if (placement == null || placement === '') {
    return bannerModel.findActiveAll();
  }
  if (!ALLOWED_PLACEMENTS.includes(placement)) {
    return [];
  }
  return bannerModel.findActiveByPlacement(placement);
}

async function listAdmin() {
  return bannerModel.findAll();
}

async function createBanner({ data, actorId, ip, userAgent }) {
  const created = await bannerModel.create(data);
  await auditService.record({
    actorId,
    action: 'banner.create',
    resourceType: 'banner',
    resourceId: created.id,
    after: created,
    ipAddress: ip,
    userAgent,
  });
  return created;
}

async function updateBanner({ id, patch, actorId, ip, userAgent }) {
  const before = await bannerModel.findById(id);
  if (!before) {
    const err = new Error('errors.notFound');
    err.status = 404;
    err.code = 'banner.not_found';
    throw err;
  }
  const updated = await bannerModel.update(id, patch);
  await auditService.record({
    actorId,
    action: 'banner.update',
    resourceType: 'banner',
    resourceId: id,
    before,
    after: updated,
    ipAddress: ip,
    userAgent,
  });
  return updated;
}

async function deleteBanner({ id, actorId, ip, userAgent }) {
  const before = await bannerModel.findById(id);
  if (!before) {
    const err = new Error('errors.notFound');
    err.status = 404;
    err.code = 'banner.not_found';
    throw err;
  }
  const removed = await bannerModel.remove(id);
  await auditService.record({
    actorId,
    action: 'banner.delete',
    resourceType: 'banner',
    resourceId: id,
    before,
    ipAddress: ip,
    userAgent,
  });
  return { deleted: removed };
}

export default Object.freeze({
  listPublicByPlacement,
  listAdmin,
  createBanner,
  updateBanner,
  deleteBanner,
});