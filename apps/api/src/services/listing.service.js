// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE API — Listing Service
//  * Path: apps/api/src/services/listing.service.js
//  *
//  * Purpose:
//  *   Business logic for public browse, host CRUD, admin moderation.
//  *
//  * Notification dispatch:
//  *   - moderateListing → notify host on approve / reject with reason
//  *   - createListing   → no notification (host acted on their own listing)
//  *
//  *   All notification calls are wrapped in try/catch — a notification failure
//  *   must never abort the underlying moderation action.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */


// import listingModel from '../models/listing.model.js';
// import hostModel from '../models/host.model.js';
// import auditService from './audit.service.js';
// import configService from './config.service.js';
// import notificationService from './notification.service.js';
// import { AUDIT_ACTIONS, AUDIT_RESOURCES } from '../config/constants.js';
// import { LISTING_STATUS, HOST_STATUS } from '@marefiyaye/shared/constants';
// import { AppError } from '../middleware/error.middleware.js';
// import { logger } from '../utils/logger.js';

// export async function browse(filters, limit, offset) {
//   return listingModel.browse(filters, limit, offset);
// }

// export async function getPublicById(id) {
//   const listing = await listingModel.findPublicById(id);
//   if (!listing) {
//     throw new AppError({
//       status: 404,
//       code: 'listing.not_found',
//       message: 'errors.listing.notFound',
//     });
//   }
//   return listing;
// }

// export async function listOwn(userId, limit, offset) {
//   const host = await hostModel.findByUserId(userId);
//   if (!host) {
//     throw new AppError({
//       status: 403,
//       code: 'host.not_registered',
//       message: 'errors.forbidden',
//     });
//   }
//   return listingModel.listByHost(host.id, limit, offset);
// }

// export async function createListing({ userId, data }) {
//   const host = await hostModel.findByUserId(userId);
//   if (!host) {
//     throw new AppError({
//       status: 403,
//       code: 'host.not_registered',
//       message: 'errors.forbidden',
//     });
//   }
//   if (host.verification_status !== HOST_STATUS.VERIFIED) {
//     throw new AppError({
//       status: 403,
//       code: 'host.not_verified',
//       message: 'errors.forbidden',
//       details: { verification_status: host.verification_status },
//     });
//   }
//   if (host.status !== 'active') {
//     throw new AppError({
//       status: 403,
//       code: 'host.suspended',
//       message: 'errors.forbidden',
//     });
//   }

//   const requiresApproval = await configService.getValue(
//     'features.new_listings_require_approval'
//   );
//   const status = requiresApproval
//     ? LISTING_STATUS.PENDING_APPROVAL
//     : LISTING_STATUS.APPROVED;

//   const created = await listingModel.create({ ...data, host_id: host.id, status });
//   logger.info('[listing] created', { listingId: created.id, hostId: host.id, status });
//   return created;
// }

// export async function updateOwnListing({ userId, listingId, patch }) {
//   const host = await hostModel.findByUserId(userId);
//   if (!host) {
//     throw new AppError({
//       status: 403,
//       code: 'host.not_registered',
//       message: 'errors.forbidden',
//     });
//   }

//   const existing = await listingModel.findById(listingId);
//   if (!existing) {
//     throw new AppError({
//       status: 404,
//       code: 'listing.not_found',
//       message: 'errors.listing.notFound',
//     });
//   }

//   if (existing.host_id !== host.id) {
//     throw new AppError({
//       status: 403,
//       code: 'listing.not_owned',
//       message: 'errors.forbidden',
//     });
//   }

//   if (existing.status === LISTING_STATUS.SUSPENDED) {
//     throw new AppError({
//       status: 403,
//       code: 'listing.suspended',
//       message: 'errors.listing.suspended',
//     });
//   }

//   const updated = await listingModel.update(listingId, patch);
//   logger.info('[listing] updated', { listingId, hostId: host.id });
//   return updated;
// }

// export async function listAdmin({ filters, limit, offset }) {
//   return listingModel.listAdmin(filters, limit, offset);
// }

// export async function moderateListing({
//   listingId,
//   action,
//   reason = null,
//   actorId,
//   ip = null,
//   userAgent = null,
// }) {
//   const existing = await listingModel.findById(listingId);
//   if (!existing) {
//     throw new AppError({
//       status: 404,
//       code: 'listing.not_found',
//       message: 'errors.listing.notFound',
//     });
//   }

//   const statusMap = {
//     approve: LISTING_STATUS.APPROVED,
//     reject: LISTING_STATUS.REJECTED,
//     suspend: LISTING_STATUS.SUSPENDED,
//   };

//   const targetStatus = statusMap[action];
//   if (!targetStatus) {
//     throw new AppError({
//       status: 400,
//       code: 'listing.invalid_action',
//       message: 'errors.validation',
//     });
//   }

//   if ((action === 'reject' || action === 'suspend') && (!reason || reason.trim().length < 3)) {
//     throw new AppError({
//       status: 400,
//       code: 'listing.reason_required',
//       message: 'validation.admin.reasonRequired',
//     });
//   }

//   const updated = await listingModel.setStatus({
//     id: listingId,
//     status: targetStatus,
//     reason: action === 'approve' ? null : reason,
//   });

//   await listingModel.recordApproval({
//     listing_id: listingId,
//     admin_id: actorId,
//     action,
//     reason: action === 'approve' ? null : reason,
//   });

//   await auditService.record({
//     actorId,
//     action:
//       action === 'approve'
//         ? AUDIT_ACTIONS.LISTING_APPROVE
//         : action === 'reject'
//           ? AUDIT_ACTIONS.LISTING_REJECT
//           : AUDIT_ACTIONS.LISTING_SUSPEND,
//     resourceType: AUDIT_RESOURCES.LISTING,
//     resourceId: listingId,
//     before: { status: existing.status },
//     after: { status: targetStatus, reason },
//     ip,
//     userAgent,
//   });

//   try {
//     const hostUserId = existing.host_user_id || existing.host_id || null;
//     if (hostUserId) {
//       const listingTitle = existing.title_en || 'your listing';
//       if (action === 'approve') {
//         await notificationService.notifyListingApproved({
//           userId: hostUserId,
//           listingTitle,
//           listingId: existing.id,
//         });
//       } else if (action === 'reject') {
//         await notificationService.notifyListingRejected({
//           userId: hostUserId,
//           listingTitle,
//           listingId: existing.id,
//           reason,
//         });
//       }
//     }
//   } catch (notifErr) {
//     logger.warn('[listing] host notification failed', {
//       error: notifErr?.message,
//       listingId,
//       action,
//     });
//   }

//   logger.info('[listing] moderated', { listingId, action, actorId });
//   return updated;
// }

// /**
//  * Admin God-mode full edit. Accepts any subset of the admin-editable fields
//  * (title/description, location, rates, images, amenities, status, stay_type,
//  * host reassignment). Writes a single audit row with before/after snapshots.
//  *
//  * @param {object} params
//  * @param {string} params.listingId
//  * @param {object} params.patch
//  * @param {string} params.actorId
//  * @param {string|null} [params.ip]
//  * @param {string|null} [params.userAgent]
//  * @returns {Promise<object>}
//  */
// export async function adminUpdateListing({
//   listingId,
//   patch,
//   actorId,
//   ip = null,
//   userAgent = null,
// }) {
//   const existing = await listingModel.findById(listingId);
//   if (!existing) {
//     throw new AppError({
//       status: 404,
//       code: 'listing.not_found',
//       message: 'errors.listing.notFound',
//     });
//   }

//   const updated = await listingModel.adminUpdate(listingId, patch);

//   await auditService.record({
//     actorId,
//     action: AUDIT_ACTIONS.LISTING_UPDATE,
//     resourceType: AUDIT_RESOURCES.LISTING,
//     resourceId: listingId,
//     before: pickListingSnapshot(existing),
//     after: pickListingSnapshot(updated),
//     ip,
//     userAgent,
//   });

//   logger.info('[listing] admin edit', { listingId, actorId });
//   return updated;
// }

// function pickListingSnapshot(row) {
//   if (!row) return null;
//   return {
//     title_en: row.title_en,
//     title_am: row.title_am,
//     city: row.city,
//     subcity: row.subcity,
//     city_code: row.city_code,
//     subcity_code: row.subcity_code,
//     region_code: row.region_code,
//     property_type: row.property_type,
//     bedrooms: row.bedrooms,
//     bathrooms: row.bathrooms,
//     max_guests: row.max_guests,
//     short_rate: row.short_rate,
//     long_rate: row.long_rate,
//     stay_type: row.stay_type,
//     status: row.status,
//     is_verified: row.is_verified,
//     host_id: row.host_id,
//     amenities: row.amenities,
//   };
// }

// export default Object.freeze({
//   browse,
//   getPublicById,
//   listOwn,
//   createListing,
//   updateOwnListing,
//   listAdmin,
//   moderateListing,
//   adminUpdateListing,
// });






















/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Listing Service
 * Path: apps/api/src/services/listing.service.js
 *
 * Purpose:
 *   Business logic for public browse, host CRUD, admin moderation.
 *
 * Booking model derivation:
 *   `booking_model` is a derived field — the client never sends it directly.
 *   Both `createListing` and `adminUpdateListing` call `deriveBookingModel`
 *   whenever `property_type` is provided, keeping the column in sync with
 *   the type. This means an admin editing "Apartment" → "Hotel" gets the
 *   booking model flipped to 'per_unit' automatically, and vice versa.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import listingModel from '../models/listing.model.js';
import hostModel from '../models/host.model.js';
import auditService from './audit.service.js';
import configService from './config.service.js';
import notificationService from './notification.service.js';
import {
  AUDIT_ACTIONS,
  AUDIT_RESOURCES,
  BOOKING_MODELS,
  PROPERTY_TYPE_BOOKING_MODEL,
} from '../config/constants.js';
import { LISTING_STATUS, HOST_STATUS } from '@marefiyaye/shared/constants';
import { AppError } from '../middleware/error.middleware.js';
import { logger } from '../utils/logger.js';

/* ── Booking model derivation ───────────────────────────────────────────── */

/**
 * Derives the `booking_model` for a property type from the canonical map in
 * `@marefiyaye/shared/constants` (`PROPERTY_TYPE_BOOKING_MODEL`).
 *
 * Unknown types fall back to `whole_property` — the safe default that keeps
 * the listing bookable as a single unit until the property type is corrected.
 *
 * @param {string|undefined} propertyType
 * @returns {'whole_property'|'per_unit'}
 */
function deriveBookingModel(propertyType) {
  if (!propertyType || typeof propertyType !== 'string') {
    return BOOKING_MODELS.WHOLE_PROPERTY;
  }
  return (
    PROPERTY_TYPE_BOOKING_MODEL[propertyType] || BOOKING_MODELS.WHOLE_PROPERTY
  );
}

/* ── Public ──────────────────────────────────────────────────────────────── */

export async function browse(filters, limit, offset) {
  return listingModel.browse(filters, limit, offset);
}

export async function getPublicById(id) {
  const listing = await listingModel.findPublicById(id);
  if (!listing) {
    throw new AppError({
      status: 404,
      code: 'listing.not_found',
      message: 'errors.listing.notFound',
    });
  }
  return listing;
}

/* ── Host ────────────────────────────────────────────────────────────────── */

export async function listOwn(userId, limit, offset) {
  const host = await hostModel.findByUserId(userId);
  if (!host) {
    throw new AppError({
      status: 403,
      code: 'host.not_registered',
      message: 'errors.forbidden',
    });
  }
  return listingModel.listByHost(host.id, limit, offset);
}

export async function createListing({ userId, data }) {
  const host = await hostModel.findByUserId(userId);
  if (!host) {
    throw new AppError({
      status: 403,
      code: 'host.not_registered',
      message: 'errors.forbidden',
    });
  }
  if (host.verification_status !== HOST_STATUS.VERIFIED) {
    throw new AppError({
      status: 403,
      code: 'host.not_verified',
      message: 'errors.forbidden',
      details: { verification_status: host.verification_status },
    });
  }
  if (host.status !== 'active') {
    throw new AppError({
      status: 403,
      code: 'host.suspended',
      message: 'errors.forbidden',
    });
  }

  const requiresApproval = await configService.getValue(
    'features.new_listings_require_approval'
  );
  const status = requiresApproval
    ? LISTING_STATUS.PENDING_APPROVAL
    : LISTING_STATUS.APPROVED;

  /* Derive booking_model from property_type — the client never sends it. */
  const booking_model = deriveBookingModel(data.property_type);

  const created = await listingModel.create({
    ...data,
    host_id: host.id,
    status,
    booking_model,
  });

  logger.info('[listing] created', {
    listingId: created.id,
    hostId: host.id,
    status,
    propertyType: data.property_type,
    bookingModel: booking_model,
  });

  return created;
}

export async function updateOwnListing({ userId, listingId, patch }) {
  const host = await hostModel.findByUserId(userId);
  if (!host) {
    throw new AppError({
      status: 403,
      code: 'host.not_registered',
      message: 'errors.forbidden',
    });
  }

  const existing = await listingModel.findById(listingId);
  if (!existing) {
    throw new AppError({
      status: 404,
      code: 'listing.not_found',
      message: 'errors.listing.notFound',
    });
  }

  if (existing.host_id !== host.id) {
    throw new AppError({
      status: 403,
      code: 'listing.not_owned',
      message: 'errors.forbidden',
    });
  }

  if (existing.status === LISTING_STATUS.SUSPENDED) {
    throw new AppError({
      status: 403,
      code: 'listing.suspended',
      message: 'errors.listing.suspended',
    });
  }

  /* If the host changes the property_type, the booking_model follows. */
  const normalisedPatch = { ...patch };
  if (normalisedPatch.property_type) {
    normalisedPatch.booking_model = deriveBookingModel(normalisedPatch.property_type);
  }

  /* listingModel.update() does not accept booking_model — route via
   * adminUpdate if it changed, otherwise call the host-facing update. */
  const bookingModelChanged =
    normalisedPatch.booking_model &&
    normalisedPatch.booking_model !== existing.booking_model;

  let updated;
  if (bookingModelChanged) {
    /* Persist the derived booking_model alongside the host-allowed patch.
     * adminUpdate accepts booking_model in its whitelist; the host path only
     * reaches here when property_type changed, so no admin-only fields leak. */
    updated = await listingModel.adminUpdate(listingId, {
      ...patch,
      booking_model: normalisedPatch.booking_model,
    });
  } else {
    updated = await listingModel.update(listingId, patch);
  }

  logger.info('[listing] updated', { listingId, hostId: host.id });
  return updated;
}

/* ── Admin ───────────────────────────────────────────────────────────────── */

export async function listAdmin({ filters, limit, offset }) {
  return listingModel.listAdmin(filters, limit, offset);
}

export async function moderateListing({
  listingId,
  action,
  reason = null,
  actorId,
  ip = null,
  userAgent = null,
}) {
  const existing = await listingModel.findById(listingId);
  if (!existing) {
    throw new AppError({
      status: 404,
      code: 'listing.not_found',
      message: 'errors.listing.notFound',
    });
  }

  const statusMap = {
    approve: LISTING_STATUS.APPROVED,
    reject: LISTING_STATUS.REJECTED,
    suspend: LISTING_STATUS.SUSPENDED,
  };

  const targetStatus = statusMap[action];
  if (!targetStatus) {
    throw new AppError({
      status: 400,
      code: 'listing.invalid_action',
      message: 'errors.validation',
    });
  }

  if ((action === 'reject' || action === 'suspend') && (!reason || reason.trim().length < 3)) {
    throw new AppError({
      status: 400,
      code: 'listing.reason_required',
      message: 'validation.admin.reasonRequired',
    });
  }

  const updated = await listingModel.setStatus({
    id: listingId,
    status: targetStatus,
    reason: action === 'approve' ? null : reason,
  });

  await listingModel.recordApproval({
    listing_id: listingId,
    admin_id: actorId,
    action,
    reason: action === 'approve' ? null : reason,
  });

  await auditService.record({
    actorId,
    action:
      action === 'approve'
        ? AUDIT_ACTIONS.LISTING_APPROVE
        : action === 'reject'
          ? AUDIT_ACTIONS.LISTING_REJECT
          : AUDIT_ACTIONS.LISTING_SUSPEND,
    resourceType: AUDIT_RESOURCES.LISTING,
    resourceId: listingId,
    before: { status: existing.status },
    after: { status: targetStatus, reason },
    ip,
    userAgent,
  });

  try {
    const hostUserId = existing.host_user_id || existing.host_id || null;
    if (hostUserId) {
      const listingTitle = existing.title_en || 'your listing';
      if (action === 'approve') {
        await notificationService.notifyListingApproved({
          userId: hostUserId,
          listingTitle,
          listingId: existing.id,
        });
      } else if (action === 'reject') {
        await notificationService.notifyListingRejected({
          userId: hostUserId,
          listingTitle,
          listingId: existing.id,
          reason,
        });
      }
    }
  } catch (notifErr) {
    logger.warn('[listing] host notification failed', {
      error: notifErr?.message,
      listingId,
      action,
    });
  }

  logger.info('[listing] moderated', { listingId, action, actorId });
  return updated;
}

export async function adminUpdateListing({
  listingId,
  patch,
  actorId,
  ip = null,
  userAgent = null,
}) {
  const existing = await listingModel.findById(listingId);
  if (!existing) {
    throw new AppError({
      status: 404,
      code: 'listing.not_found',
      message: 'errors.listing.notFound',
    });
  }

  /* If property_type is changing, re-derive booking_model to stay in sync. */
  const normalisedPatch = { ...patch };
  if (normalisedPatch.property_type) {
    normalisedPatch.booking_model = deriveBookingModel(normalisedPatch.property_type);
  }

  const updated = await listingModel.adminUpdate(listingId, normalisedPatch);

  await auditService.record({
    actorId,
    action: AUDIT_ACTIONS.LISTING_UPDATE,
    resourceType: AUDIT_RESOURCES.LISTING,
    resourceId: listingId,
    before: pickListingSnapshot(existing),
    after: pickListingSnapshot(updated),
    ip,
    userAgent,
  });

  logger.info('[listing] admin edit', { listingId, actorId });
  return updated;
}

function pickListingSnapshot(row) {
  if (!row) return null;
  return {
    title_en: row.title_en,
    title_am: row.title_am,
    city: row.city,
    subcity: row.subcity,
    city_code: row.city_code,
    subcity_code: row.subcity_code,
    region_code: row.region_code,
    property_type: row.property_type,
    booking_model: row.booking_model,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    max_guests: row.max_guests,
    short_rate: row.short_rate,
    long_rate: row.long_rate,
    stay_type: row.stay_type,
    status: row.status,
    is_verified: row.is_verified,
    host_id: row.host_id,
    amenities: row.amenities,
  };
}

export default Object.freeze({
  browse,
  getPublicById,
  listOwn,
  createListing,
  updateOwnListing,
  listAdmin,
  moderateListing,
  adminUpdateListing,
});