/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Listing Routes
 * Path: apps/api/src/routes/listings.routes.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/role.middleware.js';
import {
  listingCreateSchema,
  listingUpdateSchema,
  adminListingEditSchema,
} from '@marefiyaye/shared/validators';
import controller from '../controllers/listings.controller.js';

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

export const publicRouter = Router();
publicRouter.get('/', asyncHandler(controller.browseHandler));
publicRouter.get('/:id', asyncHandler(controller.getPublicHandler));

export const hostRouter = Router();
hostRouter.get('/', requireAuth, asyncHandler(controller.listOwnHandler));
hostRouter.post(
  '/',
  requireAuth,
  validateBody(listingCreateSchema),
  asyncHandler(controller.createHandler)
);
hostRouter.patch(
  '/:id',
  requireAuth,
  validateBody(listingUpdateSchema),
  asyncHandler(controller.updateOwnHandler)
);

export const adminRouter = Router();
adminRouter.get('/', requireAuth, requireAdmin, asyncHandler(controller.listAdminHandler));
adminRouter.get(
  '/:id',
  requireAuth,
  requireAdmin,
  asyncHandler(controller.adminDetailHandler)
);
adminRouter.patch(
  '/:id/moderate',
  requireAuth,
  requireAdmin,
  asyncHandler(controller.moderateHandler)
);
adminRouter.patch(
  '/:id',
  requireAuth,
  requireAdmin,
  validateBody(adminListingEditSchema),
  asyncHandler(controller.adminUpdateHandler)
);

export default Object.freeze({ publicRouter, hostRouter, adminRouter });