/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Listing Unit Routes
 * Path: apps/api/src/routes/listingUnit.routes.js
 *
 * Purpose:
 *   Three routers:
 *     - publicRouter → GET /listings/:id/units
 *     - hostRouter   → GET/POST/PATCH/DELETE/PATCH-reorder on /host/listings/:id/units
 *     - adminRouter  → GET /admin/listings/:id/units
 *
 * Mounted by routes/index.js — see the updated routes/index.js below.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/role.middleware.js';
import {
  listingUnitCreateSchema,
  listingUnitUpdateSchema,
  uuidSchema,
} from '@marefiyaye/shared/validators';
import controller from '../controllers/listingUnit.controller.js';

function validateBody(schema) {
  return (req, _res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      next(err);
    }
  };
}

const reorderSchema = z.object({
  ordered_ids: z.array(uuidSchema).min(1).max(200),
});

/* ── Public ──────────────────────────────────────────────────────────────── */

export const publicRouter = Router();
publicRouter.get('/:id/units', asyncHandler(controller.publicListHandler));

/* ── Host ────────────────────────────────────────────────────────────────── */

export const hostRouter = Router();
hostRouter.get(
  '/:id/units',
  requireAuth,
  asyncHandler(controller.hostListHandler)
);
hostRouter.post(
  '/:id/units',
  requireAuth,
  validateBody(listingUnitCreateSchema),
  asyncHandler(controller.hostCreateHandler)
);
hostRouter.patch(
  '/:id/units/:unitId',
  requireAuth,
  validateBody(listingUnitUpdateSchema),
  asyncHandler(controller.hostUpdateHandler)
);
hostRouter.delete(
  '/:id/units/:unitId',
  requireAuth,
  asyncHandler(controller.hostDeleteHandler)
);
hostRouter.patch(
  '/:id/units/reorder',
  requireAuth,
  validateBody(reorderSchema),
  asyncHandler(controller.hostReorderHandler)
);

/* ── Admin ───────────────────────────────────────────────────────────────── */

export const adminRouter = Router();
adminRouter.get(
  '/:id/units',
  requireAuth,
  requireAdmin,
  asyncHandler(controller.adminListHandler)
);

export default Object.freeze({ publicRouter, hostRouter, adminRouter });