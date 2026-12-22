/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Admin Users Routes
 * Path: apps/api/src/routes/users.routes.js
 *
 * Purpose:
 *   Mounted at /admin/users in routes/index.js. Every route requires auth +
 *   admin role. Fine-grained privilege gates (super_admin-only for role
 *   change and delete) live in user.service.js.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/role.middleware.js';
import {
  userSuspendSchema,
  adminUserRoleSchema,
  adminUserDeleteSchema,
  adminUserUpdateSchema,
} from '@marefiyaye/shared/validators';
import controller from '../controllers/users.controller.js';

function validateBody(schema) {
  return (req, _res, next) => {
    try {
      req.body = schema.parse(req.body ?? {});
      next();
    } catch (err) {
      next(err);
    }
  };
}

export const adminRouter = Router();

adminRouter.get(
  '/',
  requireAuth,
  requireAdmin,
  asyncHandler(controller.listHandler)
);

adminRouter.get(
  '/:id',
  requireAuth,
  requireAdmin,
  asyncHandler(controller.detailHandler)
);

adminRouter.patch(
  '/:id',
  requireAuth,
  requireAdmin,
  validateBody(adminUserUpdateSchema),
  asyncHandler(controller.updateProfileHandler)
);

adminRouter.patch(
  '/:id/suspend',
  requireAuth,
  requireAdmin,
  validateBody(userSuspendSchema.omit({ user_id: true })),
  asyncHandler(controller.suspendHandler)
);

adminRouter.patch(
  '/:id/reactivate',
  requireAuth,
  requireAdmin,
  asyncHandler(controller.reactivateHandler)
);

adminRouter.patch(
  '/:id/role',
  requireAuth,
  requireAdmin,
  validateBody(adminUserRoleSchema),
  asyncHandler(controller.changeRoleHandler)
);

adminRouter.delete(
  '/:id',
  requireAuth,
  requireAdmin,
  validateBody(adminUserDeleteSchema),
  asyncHandler(controller.deleteHandler)
);

adminRouter.post(
  '/:id/force-logout',
  requireAuth,
  requireAdmin,
  asyncHandler(controller.forceLogoutHandler)
);

export default Object.freeze({ adminRouter });