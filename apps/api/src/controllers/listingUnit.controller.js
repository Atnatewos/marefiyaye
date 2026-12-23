/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Listing Unit Controller
 * Path: apps/api/src/controllers/listingUnit.controller.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { ok, created } from '../utils/response.js';
import listingUnitService from '../services/listingUnit.service.js';

function clientMeta(req) {
  return {
    ip: req.ip || null,
    userAgent: req.get('user-agent') || null,
  };
}

/* ── Public ──────────────────────────────────────────────────────────────── */

export async function publicListHandler(req, res) {
  const units = await listingUnitService.listPublicByListing(req.params.id);
  return ok(res, { units });
}

/* ── Host ────────────────────────────────────────────────────────────────── */

export async function hostListHandler(req, res) {
  const { listing, units } = await listingUnitService.listOwnByListing({
    listingId: req.params.id,
    userId: req.user.id,
  });
  return ok(res, { listing, units });
}

export async function hostCreateHandler(req, res) {
  const unit = await listingUnitService.createUnit({
    listingId: req.params.id,
    userId: req.user.id,
    actorRole: req.user.role,
    data: req.body,
    ...clientMeta(req),
  });
  return created(res, { unit });
}

export async function hostUpdateHandler(req, res) {
  const unit = await listingUnitService.updateUnit({
    listingId: req.params.id,
    unitId: req.params.unitId,
    userId: req.user.id,
    actorRole: req.user.role,
    patch: req.body,
    ...clientMeta(req),
  });
  return ok(res, { unit });
}

export async function hostDeleteHandler(req, res) {
  const okRes = await listingUnitService.deleteUnit({
    listingId: req.params.id,
    unitId: req.params.unitId,
    userId: req.user.id,
    actorRole: req.user.role,
    ...clientMeta(req),
  });
  return ok(res, { deleted: okRes });
}

export async function hostReorderHandler(req, res) {
  const units = await listingUnitService.reorderUnits({
    listingId: req.params.id,
    userId: req.user.id,
    actorRole: req.user.role,
    orderedIds: req.body.ordered_ids,
    ...clientMeta(req),
  });
  return ok(res, { units });
}

/* ── Admin ───────────────────────────────────────────────────────────────── */

export async function adminListHandler(req, res) {
  const { listing, units } = await listingUnitService.listAdminByListing(req.params.id);
  return ok(res, { listing, units });
}

export default Object.freeze({
  publicListHandler,
  hostListHandler,
  hostCreateHandler,
  hostUpdateHandler,
  hostDeleteHandler,
  hostReorderHandler,
  adminListHandler,
});