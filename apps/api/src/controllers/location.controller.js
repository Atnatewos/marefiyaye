/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Location Controller
 * Path: apps/api/src/controllers/location.controller.js
 *
 * Purpose:
 *   Read-only HTTP endpoints for the Ethiopian location hierarchy.
 *   Used by the web search pill, the listing wizard, and future mobile apps.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { ok } from '../utils/response.js';
import locationModel from '../models/location.model.js';

/**
 * GET /api/v1/locations
 *   ?parent=<code>   → children of a parent (omit for top-level regions)
 *   ?search=<query>  → typeahead (max 20 hits)
 *
 * Without query params → returns the full active hierarchy (flat array,
 * ordered). Small enough (~250 rows) to send once and cache client-side.
 */
export async function listHandler(req, res) {
  const parentCode = req.query.parent ? String(req.query.parent) : null;
  const searchTerm = req.query.search ? String(req.query.search) : null;

  if (searchTerm) {
    const locations = await locationModel.search(searchTerm, 20);
    return ok(res, { locations });
  }

  if (parentCode) {
    const locations = await locationModel.findChildren(parentCode);
    return ok(res, { locations });
  }

  const locations = await locationModel.findAll();
  return ok(res, { locations });
}

/**
 * GET /api/v1/locations/:code
 * Returns a single location by code (or 404).
 */
export async function getByCodeHandler(req, res) {
  const location = await locationModel.findByCode(req.params.code);
  if (!location) {
    const err = new Error('errors.notFound');
    err.status = 404;
    err.code = 'location.not_found';
    throw err;
  }
  return ok(res, { location });
}

export default Object.freeze({
  listHandler,
  getByCodeHandler,
});