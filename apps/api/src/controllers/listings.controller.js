// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE API — Listing Controller
//  * Path: apps/api/src/controllers/listings.controller.js
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// import { ok, created, fail } from '../utils/response.js';
// import listingService from '../services/listing.service.js';
// import listingModel from '../models/listing.model.js';
// import { PAGINATION_LIMITS } from '../config/constants.js';

// const ALLOWED_SORTS = new Set(['newest', 'price_asc', 'price_desc', 'rating_desc']);
// const ALLOWED_STAY_TYPES = new Set(['short_term', 'long_term', 'hybrid']);

// function parsePositiveInt(raw) {
//   if (raw === undefined || raw === null || raw === '') return undefined;
//   const n = Number(raw);
//   if (!Number.isFinite(n) || n < 0) return undefined;
//   return Math.floor(n);
// }

// function parseAmenities(raw) {
//   if (typeof raw !== 'string' || !raw.trim()) return [];
//   return [...new Set(raw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean))];
// }

// function parseString(raw) {
//   if (raw === undefined || raw === null) return undefined;
//   const s = String(raw).trim();
//   return s.length > 0 ? s : undefined;
// }

// function parseGuests(raw) {
//   if (typeof raw !== 'string' || !raw.trim()) return null;
//   const out = { adults: 0, children: 0, infants: 0 };
//   for (const part of raw.split(',')) {
//     const [key, val] = part.split(':');
//     if (key in out) out[key] = Math.max(0, Number(val) || 0);
//   }
//   if (out.adults === 0 && out.children === 0 && out.infants === 0) return null;
//   return out;
// }

// function parseDate(raw) {
//   if (typeof raw !== 'string') return undefined;
//   const s = raw.trim();
//   if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return undefined;
//   const t = Date.parse(s);
//   if (Number.isNaN(t)) return undefined;
//   return s;
// }

// function readPagination(req) {
//   const page = Math.max(
//     PAGINATION_LIMITS.MIN_PAGE,
//     Number.parseInt(req.query.page, 10) || 1
//   );
//   const limit = Math.min(
//     PAGINATION_LIMITS.MAX_LIMIT,
//     Math.max(
//       PAGINATION_LIMITS.MIN_LIMIT,
//       Number.parseInt(req.query.limit, 10) || PAGINATION_LIMITS.DEFAULT_LIMIT
//     )
//   );
//   return { limit, offset: (page - 1) * limit, page };
// }

// export async function browseHandler(req, res) {
//   const { limit, offset, page } = readPagination(req);
//   const rawSort = req.query.sort;
//   const sort = typeof rawSort === 'string' && ALLOWED_SORTS.has(rawSort) ? rawSort : 'newest';
//   const rawStayType = req.query.stay_type;
//   const stay_type =
//     typeof rawStayType === 'string' && ALLOWED_STAY_TYPES.has(rawStayType)
//       ? rawStayType
//       : undefined;

//   const checkIn = parseDate(req.query.check_in);
//   const checkOut = parseDate(req.query.check_out);
//   const guests = parseGuests(req.query.guests);

//   const filters = {
//     mode: req.query.mode || undefined,
//     city: req.query.location || req.query.city || undefined,
//     type: req.query.type || undefined,
//     budget:
//       req.query.budget !== undefined && req.query.budget !== ''
//         ? Number(req.query.budget)
//         : undefined,
//     min_price: parsePositiveInt(req.query.min_price),
//     max_price: parsePositiveInt(req.query.max_price),
//     amenities: parseAmenities(req.query.amenities),
//     stay_type,
//     region: parseString(req.query.region),
//     zone: parseString(req.query.zone),
//     city_code: parseString(req.query.city_code),
//     subcity: parseString(req.query.subcity),
//     woreda: parseString(req.query.woreda),
//     check_in: checkIn,
//     check_out: checkOut,
//     guests,
//     verified: req.query.verified === 'true',
//     furnished: req.query.furnished === 'true',
//     wifi: req.query.wifi === 'true',
//     sort,
//   };

//   const { rows, total } = await listingService.browse(filters, limit, offset);

//   return ok(
//     res,
//     { listings: rows },
//     {
//       meta: {
//         page,
//         limit,
//         total,
//         totalPages: Math.ceil(total / limit),
//         applied: {
//           sort,
//           stay_type: stay_type || null,
//           amenities: filters.amenities,
//           region: filters.region || null,
//           zone: filters.zone || null,
//           city_code: filters.city_code || null,
//           subcity: filters.subcity || null,
//           woreda: filters.woreda || null,
//           check_in: checkIn || null,
//           check_out: checkOut || null,
//           guests: guests || null,
//         },
//       },
//     }
//   );
// }

// export async function getPublicHandler(req, res) {
//   const listing = await listingService.getPublicById(req.params.id);
//   return ok(res, { listing });
// }

// export async function listOwnHandler(req, res) {
//   const { limit, offset, page } = readPagination(req);
//   const { rows, total } = await listingService.listOwn(req.user.id, limit, offset);
//   return ok(
//     res,
//     { listings: rows },
//     { meta: { page, limit, total, totalPages: Math.ceil(total / limit) } }
//   );
// }

// export async function createHandler(req, res) {
//   const listing = await listingService.createListing({
//     userId: req.user.id,
//     data: req.body,
//   });
//   return created(res, { listing });
// }

// export async function updateOwnHandler(req, res) {
//   const listing = await listingService.updateOwnListing({
//     userId: req.user.id,
//     listingId: req.params.id,
//     patch: req.body,
//   });
//   return ok(res, { listing });
// }

// export async function listAdminHandler(req, res) {
//   const { limit, offset, page } = readPagination(req);
//   const filters = {
//     status: req.query.status || undefined,
//     host_id: req.query.host_id || undefined,
//     search: req.query.search || undefined,
//   };
//   const { rows, total } = await listingService.listAdmin({
//     filters,
//     limit,
//     offset,
//   });
//   return ok(
//     res,
//     { listings: rows },
//     { meta: { page, limit, total, totalPages: Math.ceil(total / limit) } }
//   );
// }

// export async function adminDetailHandler(req, res) {
//   const listing = await listingModel.findById(req.params.id);
//   if (!listing) {
//     return fail(res, {
//       status: 404,
//       code: 'listing.not_found',
//       message: 'errors.listing.notFound',
//     });
//   }
//   return ok(res, { listing });
// }

// export async function moderateHandler(req, res) {
//   const listing = await listingService.moderateListing({
//     listingId: req.params.id,
//     action: req.body.action,
//     reason: req.body.reason || null,
//     actorId: req.user.id,
//     ip: req.ip,
//     userAgent: req.get('user-agent') || null,
//   });
//   return ok(res, { listing });
// }

// export async function adminUpdateHandler(req, res) {
//   const listing = await listingService.adminUpdateListing({
//     listingId: req.params.id,
//     patch: req.body,
//     actorId: req.user.id,
//     ip: req.ip,
//     userAgent: req.get('user-agent') || null,
//   });
//   return ok(res, { listing });
// }

// export default Object.freeze({
//   browseHandler,
//   getPublicHandler,
//   listOwnHandler,
//   createHandler,
//   updateOwnHandler,
//   listAdminHandler,
//   adminDetailHandler,
//   moderateHandler,
//   adminUpdateHandler,
// });

























/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Listing Controller
 * Path: apps/api/src/controllers/listings.controller.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { ok, created, fail } from '../utils/response.js';
import listingService from '../services/listing.service.js';
import listingModel from '../models/listing.model.js';
import { PAGINATION_LIMITS } from '../config/constants.js';

const ALLOWED_SORTS = new Set(['newest', 'price_asc', 'price_desc', 'rating_desc']);
const ALLOWED_STAY_TYPES = new Set(['short_term', 'long_term', 'hybrid']);
const ALLOWED_BOOKING_MODELS = new Set(['whole_property', 'per_unit']);

function parsePositiveInt(raw) {
  if (raw === undefined || raw === null || raw === '') return undefined;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return undefined;
  return Math.floor(n);
}

function parseAmenities(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return [];
  return [...new Set(raw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean))];
}

function parseString(raw) {
  if (raw === undefined || raw === null) return undefined;
  const s = String(raw).trim();
  return s.length > 0 ? s : undefined;
}

function parseGuests(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const out = { adults: 0, children: 0, infants: 0 };
  for (const part of raw.split(',')) {
    const [key, val] = part.split(':');
    if (key in out) out[key] = Math.max(0, Number(val) || 0);
  }
  if (out.adults === 0 && out.children === 0 && out.infants === 0) return null;
  return out;
}

function parseDate(raw) {
  if (typeof raw !== 'string') return undefined;
  const s = raw.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return undefined;
  const t = Date.parse(s);
  if (Number.isNaN(t)) return undefined;
  return s;
}

function readPagination(req) {
  const page = Math.max(
    PAGINATION_LIMITS.MIN_PAGE,
    Number.parseInt(req.query.page, 10) || 1
  );
  const limit = Math.min(
    PAGINATION_LIMITS.MAX_LIMIT,
    Math.max(
      PAGINATION_LIMITS.MIN_LIMIT,
      Number.parseInt(req.query.limit, 10) || PAGINATION_LIMITS.DEFAULT_LIMIT
    )
  );
  return { limit, offset: (page - 1) * limit, page };
}

export async function browseHandler(req, res) {
  const { limit, offset, page } = readPagination(req);
  const rawSort = req.query.sort;
  const sort = typeof rawSort === 'string' && ALLOWED_SORTS.has(rawSort) ? rawSort : 'newest';

  const rawStayType = req.query.stay_type;
  const stay_type =
    typeof rawStayType === 'string' && ALLOWED_STAY_TYPES.has(rawStayType)
      ? rawStayType
      : undefined;

  const rawBookingModel = req.query.booking_model;
  const booking_model =
    typeof rawBookingModel === 'string' && ALLOWED_BOOKING_MODELS.has(rawBookingModel)
      ? rawBookingModel
      : undefined;

  const checkIn = parseDate(req.query.check_in);
  const checkOut = parseDate(req.query.check_out);
  const guests = parseGuests(req.query.guests);

  const filters = {
    mode: req.query.mode || undefined,
    city: req.query.location || req.query.city || undefined,
    type: req.query.type || undefined,
    booking_model,
    budget:
      req.query.budget !== undefined && req.query.budget !== ''
        ? Number(req.query.budget)
        : undefined,
    min_price: parsePositiveInt(req.query.min_price),
    max_price: parsePositiveInt(req.query.max_price),
    amenities: parseAmenities(req.query.amenities),
    stay_type,
    region: parseString(req.query.region),
    zone: parseString(req.query.zone),
    city_code: parseString(req.query.city_code),
    subcity: parseString(req.query.subcity),
    woreda: parseString(req.query.woreda),
    check_in: checkIn,
    check_out: checkOut,
    guests,
    verified: req.query.verified === 'true',
    furnished: req.query.furnished === 'true',
    wifi: req.query.wifi === 'true',
    sort,
  };

  const { rows, total } = await listingService.browse(filters, limit, offset);

  return ok(
    res,
    { listings: rows },
    {
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        applied: {
          sort,
          stay_type: stay_type || null,
          booking_model: booking_model || null,
          amenities: filters.amenities,
          region: filters.region || null,
          zone: filters.zone || null,
          city_code: filters.city_code || null,
          subcity: filters.subcity || null,
          woreda: filters.woreda || null,
          check_in: checkIn || null,
          check_out: checkOut || null,
          guests: guests || null,
        },
      },
    }
  );
}

export async function getPublicHandler(req, res) {
  const listing = await listingService.getPublicById(req.params.id);
  return ok(res, { listing });
}

export async function listOwnHandler(req, res) {
  const { limit, offset, page } = readPagination(req);
  const { rows, total } = await listingService.listOwn(req.user.id, limit, offset);
  return ok(
    res,
    { listings: rows },
    { meta: { page, limit, total, totalPages: Math.ceil(total / limit) } }
  );
}

export async function createHandler(req, res) {
  const listing = await listingService.createListing({
    userId: req.user.id,
    data: req.body,
  });
  return created(res, { listing });
}

export async function updateOwnHandler(req, res) {
  const listing = await listingService.updateOwnListing({
    userId: req.user.id,
    listingId: req.params.id,
    patch: req.body,
  });
  return ok(res, { listing });
}

export async function listAdminHandler(req, res) {
  const { limit, offset, page } = readPagination(req);
  const rawBookingModel = req.query.booking_model;
  const booking_model =
    typeof rawBookingModel === 'string' && ALLOWED_BOOKING_MODELS.has(rawBookingModel)
      ? rawBookingModel
      : undefined;
  const filters = {
    status: req.query.status || undefined,
    host_id: req.query.host_id || undefined,
    booking_model,
    search: req.query.search || undefined,
  };
  const { rows, total } = await listingService.listAdmin({
    filters,
    limit,
    offset,
  });
  return ok(
    res,
    { listings: rows },
    { meta: { page, limit, total, totalPages: Math.ceil(total / limit) } }
  );
}

export async function adminDetailHandler(req, res) {
  const listing = await listingModel.findById(req.params.id);
  if (!listing) {
    return fail(res, {
      status: 404,
      code: 'listing.not_found',
      message: 'errors.listing.notFound',
    });
  }
  return ok(res, { listing });
}

export async function moderateHandler(req, res) {
  const listing = await listingService.moderateListing({
    listingId: req.params.id,
    action: req.body.action,
    reason: req.body.reason || null,
    actorId: req.user.id,
    ip: req.ip,
    userAgent: req.get('user-agent') || null,
  });
  return ok(res, { listing });
}

export async function adminUpdateHandler(req, res) {
  const listing = await listingService.adminUpdateListing({
    listingId: req.params.id,
    patch: req.body,
    actorId: req.user.id,
    ip: req.ip,
    userAgent: req.get('user-agent') || null,
  });
  return ok(res, { listing });
}

export default Object.freeze({
  browseHandler,
  getPublicHandler,
  listOwnHandler,
  createHandler,
  updateOwnHandler,
  listAdminHandler,
  adminDetailHandler,
  moderateHandler,
  adminUpdateHandler,
});