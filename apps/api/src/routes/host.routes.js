/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Host Routes
 * Path: apps/api/src/routes/host.routes.js
 *
 * Purpose:
 *   Three routers:
 *     - hostRouter   → GET/POST/PATCH /host (host self-service)
 *     - adminRouter  → GET /admin/hosts, detail, verify, edit, suspend, reactivate
 *
 * Inline schemas:
 *   hostRegisterSchema / hostUpdateSchema / hostVerifySchema are defined here
 *   because they are host-route concerns only. adminHostEditSchema is imported
 *   from shared because the admin UI also uses it.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/role.middleware.js';
import { adminHostEditSchema } from '@marefiyaye/shared/validators';
import controller from '../controllers/host.controller.js';

/* ── Inline schemas (host-specific) ──────────────────────────────────────── */

const hostRegisterSchema = z.object({
  display_name: z.string().trim().min(2).max(120),
  bio: z.string().trim().max(2000).optional(),
  avatar_url: z.string().url().optional(),
});

const hostUpdateSchema = z.object({
  display_name: z.string().trim().min(2).max(120).optional(),
  bio: z.string().trim().max(2000).optional(),
  avatar_url: z.string().url().optional(),
});

const hostVerifySchema = z.object({
  status: z.enum(['verified', 'rejected', 'suspended']),
  reason: z.string().trim().max(500).optional(),
});

/**
 * @param {import('zod').ZodTypeAny} schema
 */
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

/* ── Host self routes ────────────────────────────────────────────────────── */

export const hostRouter = Router();

hostRouter.get('/me', requireAuth, asyncHandler(controller.getOwnHandler));
hostRouter.post(
  '/register',
  requireAuth,
  validateBody(hostRegisterSchema),
  asyncHandler(controller.registerHandler)
);
hostRouter.patch(
  '/me',
  requireAuth,
  validateBody(hostUpdateSchema),
  asyncHandler(controller.updateOwnHandler)
);

/* ── Admin routes ────────────────────────────────────────────────────────── */

export const adminRouter = Router();

adminRouter.get(
  '/',
  requireAuth,
  requireAdmin,
  asyncHandler(controller.listAdminHandler)
);

adminRouter.get(
  '/:id',
  requireAuth,
  requireAdmin,
  asyncHandler(controller.adminDetailHandler)
);

adminRouter.patch(
  '/:id/verify',
  requireAuth,
  requireAdmin,
  validateBody(hostVerifySchema),
  asyncHandler(controller.verifyHandler)
);

adminRouter.patch(
  '/:id',
  requireAuth,
  requireAdmin,
  validateBody(adminHostEditSchema),
  asyncHandler(controller.adminUpdateHandler)
);

adminRouter.post(
  '/:id/suspend',
  requireAuth,
  requireAdmin,
  asyncHandler(controller.adminSuspendHandler)
);

adminRouter.post(
  '/:id/reactivate',
  requireAuth,
  requireAdmin,
  asyncHandler(controller.adminReactivateHandler)
);

export default Object.freeze({ hostRouter, adminRouter });