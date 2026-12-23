// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE API — Listing Unit Service
//  * Path: apps/api/src/services/listingUnit.service.js
//  *
//  * Purpose:
//  *   Business logic for room management. A listing must have
//  *   `booking_model = 'per_unit'` to accept units. Only the listing's
//  *   owner (host) or an admin can manage its rooms.
//  *
//  * Every mutation writes an audit_logs row.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// import listingUnitModel from '../models/listingUnit.model.js';
// import listingModel from '../models/listing.model.js';
// import hostModel from '../models/host.model.js';
// import auditService from './audit.service.js';
// import { AppError } from '../middleware/error.middleware.js';
// import { logger } from '../utils/logger.js';
// import {
//   AUDIT_RESOURCES,
//   BOOKING_MODELS,
// } from '../config/constants.js';
// import { LISTING_STATUS } from '@marefiyaye/shared/constants';

// /* ── Ownership + model guard ─────────────────────────────────────────────── */

// /**
//  * Resolves the listing + verifies the caller can manage its units.
//  * Host owner and admins both pass. Any other role, or a listing that is
//  * not `per_unit`, throws.
//  *
//  * @param {object} params
//  * @param {string} params.listingId
//  * @param {string} params.actorId
//  * @param {string} params.actorRole
//  * @param {boolean} [params.adminMode=false] — admins skip the host-ownership check
//  * @returns {Promise<object>} — the listing row
//  */
// async function assertCanManageUnits({ listingId, actorId, actorRole, adminMode = false }) {
//   const listing = await listingModel.findById(listingId);
//   if (!listing) {
//     throw new AppError({ status: 404, code: 'listing.not_found', message: 'errors.listing.notFound' });
//   }

//   if (listing.booking_model !== BOOKING_MODELS.PER_UNIT) {
//     throw new AppError({
//       status: 400,
//       code: 'listing.not_per_unit',
//       message: 'errors.listing.notPerUnit',
//       details: { booking_model: listing.booking_model },
//     });
//   }

//   if (!adminMode) {
//     const host = await hostModel.findByUserId(actorId);
//     if (!host || host.id !== listing.host_id) {
//       throw new AppError({
//         status: 403,
//         code: 'listing.not_owned',
//         message: 'errors.forbidden',
//       });
//     }
//   }

//   return listing;
// }

// /* ── Public reads ────────────────────────────────────────────────────────── */

// /**
//  * Returns units for a listing — public reads only see active units of
//  * approved listings. Used by the public detail page and BookingWidget.
//  *
//  * @param {string} listingId
//  * @returns {Promise<Array<object>>}
//  */
// export async function listPublicByListing(listingId) {
//   const listing = await listingModel.findPublicById(listingId);
//   if (!listing) {
//     throw new AppError({ status: 404, code: 'listing.not_found', message: 'errors.listing.notFound' });
//   }
//   if (listing.booking_model !== BOOKING_MODELS.PER_UNIT) {
//     return [];
//   }
//   return listingUnitModel.listByListing(listingId, { activeOnly: true });
// }

// /* ── Host reads ──────────────────────────────────────────────────────────── */

// /**
//  * Host-scoped read — the owner sees all units of their listing, including
//  * inactive ones.
//  *
//  * @param {object} params
//  * @returns {Promise<{ listing: object, units: object[] }>}
//  */
// export async function listOwnByListing({ listingId, userId }) {
//   const host = await hostModel.findByUserId(userId);
//   if (!host) {
//     throw new AppError({ status: 403, code: 'host.not_registered', message: 'errors.forbidden' });
//   }

//   const listing = await listingModel.findById(listingId);
//   if (!listing) {
//     throw new AppError({ status: 404, code: 'listing.not_found', message: 'errors.listing.notFound' });
//   }
//   if (listing.host_id !== host.id) {
//     throw new AppError({ status: 403, code: 'listing.not_owned', message: 'errors.forbidden' });
//   }

//   const units = await listingUnitModel.listByListing(listingId);
//   return { listing, units };
// }

// /* ── Admin reads ─────────────────────────────────────────────────────────── */

// export async function listAdminByListing(listingId) {
//   const listing = await listingModel.findById(listingId);
//   if (!listing) {
//     throw new AppError({ status: 404, code: 'listing.not_found', message: 'errors.listing.notFound' });
//   }
//   const units = await listingUnitModel.listByListing(listingId);
//   return { listing, units };
// }

// /* ── Host writes ─────────────────────────────────────────────────────────── */

// /**
//  * @param {object} params
//  * @returns {Promise<object>}
//  */
// export async function createUnit({ listingId, userId, data, actorRole, ip, userAgent }) {
//   const listing = await assertCanManageUnits({
//     listingId,
//     actorId: userId,
//     actorRole,
//     adminMode: actorRole === 'admin' || actorRole === 'super_admin',
//   });

//   const created = await listingUnitModel.create({
//     ...data,
//     listing_id: listingId,
//   });

//   await auditService.record({
//     actorId: userId,
//     action: 'listing_unit.create',
//     resourceType: AUDIT_RESOURCES.LISTING,
//     resourceId: listingId,
//     before: null,
//     after: {
//       unit_id: created.id,
//       title_en: created.title_en,
//       nightly_rate: created.nightly_rate,
//     },
//     ip,
//     userAgent,
//   });

//   logger.info('[listing_unit] created', { listingId, unitId: created.id });
//   return created;
// }

// /**
//  * @param {object} params
//  * @returns {Promise<object>}
//  */
// export async function updateUnit({ listingId, unitId, userId, actorRole, patch, ip, userAgent }) {
//   await assertCanManageUnits({
//     listingId,
//     actorId: userId,
//     actorRole,
//     adminMode: actorRole === 'admin' || actorRole === 'super_admin',
//   });

//   const existing = await listingUnitModel.findById(unitId);
//   if (!existing || existing.listing_id !== listingId) {
//     throw new AppError({ status: 404, code: 'listing_unit.not_found', message: 'errors.notFound' });
//   }

//   const updated = await listingUnitModel.update(unitId, patch);

//   await auditService.record({
//     actorId: userId,
//     action: 'listing_unit.update',
//     resourceType: AUDIT_RESOURCES.LISTING,
//     resourceId: listingId,
//     before: {
//       unit_id: unitId,
//       title_en: existing.title_en,
//       nightly_rate: existing.nightly_rate,
//       is_active: existing.is_active,
//     },
//     after: {
//       unit_id: unitId,
//       title_en: updated.title_en,
//       nightly_rate: updated.nightly_rate,
//       is_active: updated.is_active,
//     },
//     ip,
//     userAgent,
//   });

//   logger.info('[listing_unit] updated', { listingId, unitId });
//   return updated;
// }

// /**
//  * @param {object} params
//  * @returns {Promise<boolean>}
//  */
// export async function deleteUnit({ listingId, unitId, userId, actorRole, ip, userAgent }) {
//   await assertCanManageUnits({
//     listingId,
//     actorId: userId,
//     actorRole,
//     adminMode: actorRole === 'admin' || actorRole === 'super_admin',
//   });

//   const existing = await listingUnitModel.findById(unitId);
//   if (!existing || existing.listing_id !== listingId) {
//     throw new AppError({ status: 404, code: 'listing_unit.not_found', message: 'errors.notFound' });
//   }

//   const ok = await listingUnitModel.deleteUnit(unitId);

//   await auditService.record({
//     actorId: userId,
//     action: 'listing_unit.delete',
//     resourceType: AUDIT_RESOURCES.LISTING,
//     resourceId: listingId,
//     before: { unit_id: unitId, title_en: existing.title_en },
//     after: null,
//     ip,
//     userAgent,
//   });

//   logger.info('[listing_unit] deleted', { listingId, unitId });
//   return ok;
// }

// export async function reorderUnits({ listingId, userId, actorRole, orderedIds, ip, userAgent }) {
//   await assertCanManageUnits({
//     listingId,
//     actorId: userId,
//     actorRole,
//     adminMode: actorRole === 'admin' || actorRole === 'super_admin',
//   });

//   const units = await listingUnitModel.reorder(listingId, orderedIds);

//   await auditService.record({
//     actorId: userId,
//     action: 'listing_unit.reorder',
//     resourceType: AUDIT_RESOURCES.LISTING,
//     resourceId: listingId,
//     before: null,
//     after: { ordered_ids: orderedIds },
//     ip,
//     userAgent,
//   });

//   return units;
// }

// export default Object.freeze({
//   listPublicByListing,
//   listOwnByListing,
//   listAdminByListing,
//   createUnit,
//   updateUnit,
//   deleteUnit,
//   reorderUnits,
// });























/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Listing Unit Service
 * Path: apps/api/src/services/listingUnit.service.js
 *
 * Purpose:
 *   Business logic for room management. A listing must have
 *   `booking_model = 'per_unit'` to accept units. Only the listing's
 *   owner (host) or an admin can manage its rooms.
 *
 * Every mutation writes an audit_logs row. The audit snapshot now includes
 * `category` so grouping changes are tracked.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import listingUnitModel from '../models/listingUnit.model.js';
import listingModel from '../models/listing.model.js';
import hostModel from '../models/host.model.js';
import auditService from './audit.service.js';
import { AppError } from '../middleware/error.middleware.js';
import { logger } from '../utils/logger.js';
import {
  AUDIT_RESOURCES,
  BOOKING_MODELS,
} from '../config/constants.js';

async function assertCanManageUnits({ listingId, actorId, actorRole, adminMode = false }) {
  const listing = await listingModel.findById(listingId);
  if (!listing) {
    throw new AppError({ status: 404, code: 'listing.not_found', message: 'errors.listing.notFound' });
  }

  if (listing.booking_model !== BOOKING_MODELS.PER_UNIT) {
    throw new AppError({
      status: 400,
      code: 'listing.not_per_unit',
      message: 'errors.listing.notPerUnit',
      details: { booking_model: listing.booking_model },
    });
  }

  if (!adminMode) {
    const host = await hostModel.findByUserId(actorId);
    if (!host || host.id !== listing.host_id) {
      throw new AppError({
        status: 403,
        code: 'listing.not_owned',
        message: 'errors.forbidden',
      });
    }
  }

  return listing;
}

export async function listPublicByListing(listingId) {
  const listing = await listingModel.findPublicById(listingId);
  if (!listing) {
    throw new AppError({ status: 404, code: 'listing.not_found', message: 'errors.listing.notFound' });
  }
  if (listing.booking_model !== BOOKING_MODELS.PER_UNIT) {
    return [];
  }
  return listingUnitModel.listByListing(listingId, { activeOnly: true });
}

export async function listOwnByListing({ listingId, userId }) {
  const host = await hostModel.findByUserId(userId);
  if (!host) {
    throw new AppError({ status: 403, code: 'host.not_registered', message: 'errors.forbidden' });
  }

  const listing = await listingModel.findById(listingId);
  if (!listing) {
    throw new AppError({ status: 404, code: 'listing.not_found', message: 'errors.listing.notFound' });
  }
  if (listing.host_id !== host.id) {
    throw new AppError({ status: 403, code: 'listing.not_owned', message: 'errors.forbidden' });
  }

  const units = await listingUnitModel.listByListing(listingId);
  return { listing, units };
}

export async function listAdminByListing(listingId) {
  const listing = await listingModel.findById(listingId);
  if (!listing) {
    throw new AppError({ status: 404, code: 'listing.not_found', message: 'errors.listing.notFound' });
  }
  const units = await listingUnitModel.listByListing(listingId);
  return { listing, units };
}

export async function createUnit({ listingId, userId, data, actorRole, ip, userAgent }) {
  await assertCanManageUnits({
    listingId,
    actorId: userId,
    actorRole,
    adminMode: actorRole === 'admin' || actorRole === 'super_admin',
  });

  const created = await listingUnitModel.create({
    ...data,
    listing_id: listingId,
  });

  await auditService.record({
    actorId: userId,
    action: 'listing_unit.create',
    resourceType: AUDIT_RESOURCES.LISTING,
    resourceId: listingId,
    before: null,
    after: {
      unit_id: created.id,
      title_en: created.title_en,
      category: created.category,
      nightly_rate: created.nightly_rate,
    },
    ip,
    userAgent,
  });

  logger.info('[listing_unit] created', { listingId, unitId: created.id });
  return created;
}

export async function updateUnit({ listingId, unitId, userId, actorRole, patch, ip, userAgent }) {
  await assertCanManageUnits({
    listingId,
    actorId: userId,
    actorRole,
    adminMode: actorRole === 'admin' || actorRole === 'super_admin',
  });

  const existing = await listingUnitModel.findById(unitId);
  if (!existing || existing.listing_id !== listingId) {
    throw new AppError({ status: 404, code: 'listing_unit.not_found', message: 'errors.notFound' });
  }

  const updated = await listingUnitModel.update(unitId, patch);

  await auditService.record({
    actorId: userId,
    action: 'listing_unit.update',
    resourceType: AUDIT_RESOURCES.LISTING,
    resourceId: listingId,
    before: {
      unit_id: unitId,
      title_en: existing.title_en,
      category: existing.category,
      nightly_rate: existing.nightly_rate,
      is_active: existing.is_active,
    },
    after: {
      unit_id: unitId,
      title_en: updated.title_en,
      category: updated.category,
      nightly_rate: updated.nightly_rate,
      is_active: updated.is_active,
    },
    ip,
    userAgent,
  });

  logger.info('[listing_unit] updated', { listingId, unitId });
  return updated;
}

export async function deleteUnit({ listingId, unitId, userId, actorRole, ip, userAgent }) {
  await assertCanManageUnits({
    listingId,
    actorId: userId,
    actorRole,
    adminMode: actorRole === 'admin' || actorRole === 'super_admin',
  });

  const existing = await listingUnitModel.findById(unitId);
  if (!existing || existing.listing_id !== listingId) {
    throw new AppError({ status: 404, code: 'listing_unit.not_found', message: 'errors.notFound' });
  }

  const ok = await listingUnitModel.deleteUnit(unitId);

  await auditService.record({
    actorId: userId,
    action: 'listing_unit.delete',
    resourceType: AUDIT_RESOURCES.LISTING,
    resourceId: listingId,
    before: { unit_id: unitId, title_en: existing.title_en, category: existing.category },
    after: null,
    ip,
    userAgent,
  });

  logger.info('[listing_unit] deleted', { listingId, unitId });
  return ok;
}

export async function reorderUnits({ listingId, userId, actorRole, orderedIds, ip, userAgent }) {
  await assertCanManageUnits({
    listingId,
    actorId: userId,
    actorRole,
    adminMode: actorRole === 'admin' || actorRole === 'super_admin',
  });

  const units = await listingUnitModel.reorder(listingId, orderedIds);

  await auditService.record({
    actorId: userId,
    action: 'listing_unit.reorder',
    resourceType: AUDIT_RESOURCES.LISTING,
    resourceId: listingId,
    before: null,
    after: { ordered_ids: orderedIds },
    ip,
    userAgent,
  });

  return units;
}

export default Object.freeze({
  listPublicByListing,
  listOwnByListing,
  listAdminByListing,
  createUnit,
  updateUnit,
  deleteUnit,
  reorderUnits,
});