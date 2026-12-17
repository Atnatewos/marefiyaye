/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Location Routes
 * Path: apps/api/src/routes/location.routes.js
 *
 * Purpose:
 *   Public read-only routes for the Ethiopian location hierarchy.
 *   No auth required — locations are public reference data.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import controller from '../controllers/location.controller.js';

export const publicRouter = Router();

publicRouter.get('/', asyncHandler(controller.listHandler));
publicRouter.get('/:code', asyncHandler(controller.getByCodeHandler));

export default Object.freeze({ publicRouter });