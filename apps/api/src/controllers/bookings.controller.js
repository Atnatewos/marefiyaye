/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Bookings Controller
 * Path: apps/api/src/controllers/bookings.controller.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { ok, created } from '../utils/response.js';
import bookingService from '../services/booking.service.js';
import { PAGINATION_LIMITS } from '../config/constants.js';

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

/* ── Guest ───────────────────────────────────────────────────────────────── */

export async function quoteHandler(req, res) {
  const quote = await bookingService.quote(req.body);
  return ok(res, { quote });
}

export async function createHandler(req, res) {
  const { booking, quote } = await bookingService.createBooking({
    guestId: req.user.id,
    quote: req.body,
  });
  return created(res, { booking, quote });
}

export async function getGuestHandler(req, res) {
  const booking = await bookingService.getByIdForGuest(req.params.id, req.user.id);
  return ok(res, { booking });
}

export async function listGuestHandler(req, res) {
  const { limit, offset, page } = readPagination(req);
  const { rows, total } = await bookingService.listGuestBookings({
    guestId: req.user.id,
    status: req.query.status || undefined,
    limit,
    offset,
  });
  return ok(
    res,
    { bookings: rows },
    { meta: { page, limit, total, totalPages: Math.ceil(total / limit) } }
  );
}

/**
 * POST /api/v1/bookings/:id/cancel
 *
 * Guest cancels their own `pending_payment` booking. Only the pending
 * state is cancellable via this guest-facing path — `payment_review` and
 * `confirmed` require admin mediation.
 *
 * Body (optional): { reason?: string }
 */
export async function cancelGuestHandler(req, res) {
  const reason =
    typeof req.body?.reason === 'string' && req.body.reason.trim().length > 0
      ? req.body.reason.trim()
      : null;

  const booking = await bookingService.cancelPendingBooking({
    bookingId: req.params.id,
    guestId: req.user.id,
    reason,
  });
  return ok(res, { booking });
}

/* ── Admin ───────────────────────────────────────────────────────────────── */

export async function listAdminHandler(req, res) {
  const { limit, offset, page } = readPagination(req);
  const filters = {
    status: req.query.status || undefined,
    listing_id: req.query.listing_id || undefined,
    guest_id: req.query.guest_id || undefined,
  };
  const { rows, total } = await bookingService.listAdminBookings({
    filters,
    limit,
    offset,
  });
  return ok(
    res,
    { bookings: rows },
    { meta: { page, limit, total, totalPages: Math.ceil(total / limit) } }
  );
}

export async function adminDetailHandler(req, res) {
  const booking = await bookingService.getByIdForAdmin(req.params.id);
  return ok(res, { booking });
}

export async function setStatusAdminHandler(req, res) {
  const booking = await bookingService.setStatusByAdmin({
    bookingId: req.params.id,
    status: req.body.status,
    reason: req.body.reason || null,
    actorId: req.user.id,
  });
  return ok(res, { booking });
}

export default Object.freeze({
  quoteHandler,
  createHandler,
  getGuestHandler,
  listGuestHandler,
  cancelGuestHandler,
  listAdminHandler,
  adminDetailHandler,
  setStatusAdminHandler,
});