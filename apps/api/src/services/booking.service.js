/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Booking Service
 * Path: apps/api/src/services/booking.service.js
 *
 * Purpose:
 *   Business logic for creating and pricing bookings. Handles both:
 *     - Whole-property bookings (unit_id NULL) — pricing from the listing
 *     - Per-unit bookings (unit_id SET) — pricing from the unit
 *
 * Soft-hold expiry:
 *   Every read/write path runs `sweepExpiredHolds()` first. This cancels
 *   any `pending_payment` booking whose hold timer has passed — flipping
 *   it to `cancelled` and releasing its dates back into the pool. Guests
 *   whose holds expired get a notification via the standard booking
 *   cancelled channel.
 *
 * Single active hold:
 *   A guest can hold AT MOST ONE `pending_payment` booking at a time. The
 *   soft gate in `createBooking` pre-checks with `findActivePendingByGuest`;
 *   the hard guard is the DB partial unique index (migration 033), whose
 *   23505 violation is translated to the same `booking.active_hold_exists`
 *   error. Both layers surface the same `details.bookingId` so the client
 *   can route the guest to `/bookings/:id` to resolve.
 *
 * Guest self-cancel:
 *   `cancelPendingBooking` allows a guest to cancel their own `pending_payment`
 *   booking — releases the dates immediately (exclusion constraint stops
 *   blocking once status is `cancelled`). Only `pending_payment` is allowed
 *   via this path; `payment_review` and `confirmed` require admin
 *   mediation (cancellation policy is a separate feature).
 * ─────────────────────────────────────────────────────────────────────────────
 */

import dayjs from 'dayjs';
import bookingModel from '../models/booking.model.js';
import listingModel from '../models/listing.model.js';
import listingUnitModel from '../models/listingUnit.model.js';
import configService from './config.service.js';
import commissionService from './commission.service.js';
import notificationService from './notification.service.js';
import { AppError } from '../middleware/error.middleware.js';
import { logger } from '../utils/logger.js';
import { BOOKING_MODELS } from '../config/constants.js';

const PG_EXCLUSION_VIOLATION = '23P01';
const PG_UNIQUE_VIOLATION = '23505';
const ACTIVE_HOLD_CONSTRAINT = 'bookings_one_pending_per_guest';

/* ── Helpers ─────────────────────────────────────────────────────────────── */

function nightsBetween(checkIn, checkOut) {
  const a = dayjs(checkIn);
  const b = dayjs(checkOut);
  const diff = b.diff(a, 'day');
  return diff > 0 ? diff : 0;
}

/**
 * Lazy sweeper — cancels expired `pending_payment` holds and notifies the
 * affected guests. Called at the start of every read/write path. Errors
 * are swallowed (logged) so a transient sweep failure never breaks the
 * primary operation.
 *
 * @returns {Promise<number>} — number of holds swept
 */
async function sweepExpiredHoldsSafe() {
  try {
    const swept = await bookingModel.sweepExpiredHolds();
    if (swept.length === 0) return 0;

    await Promise.all(
      swept.map(async (row) => {
        try {
          await notificationService.notifyBookingCancelled({
            userId: row.guest_id,
            listingTitle: row.listing_title_en,
            bookingId: row.id,
            reason: 'Payment hold expired',
          });
        } catch (notifErr) {
          logger.warn('[booking] hold-expired notification failed', {
            error: notifErr?.message,
            bookingId: row.id,
          });
        }
      })
    );

    logger.info('[booking] swept expired holds', { count: swept.length });
    return swept.length;
  } catch (err) {
    logger.warn('[booking] sweep failed', { error: err?.message });
    return 0;
  }
}

/**
 * Builds the `booking.active_hold_exists` AppError from an active-hold row.
 * Shared between the pre-check path and the DB-violation path so both
 * surfaces return the same `details` shape to the client.
 *
 * @param {object} active — row from `findActivePendingByGuest` (or { id })
 * @returns {AppError}
 */
function buildActiveHoldError(active) {
  return new AppError({
    status: 409,
    code: 'booking.active_hold_exists',
    message: 'errors.booking.activeHoldExists',
    details: {
      bookingId: active.id,
      bookingCode: active.code || null,
      holdExpiresAt: active.hold_expires_at || null,
      listingTitleEn: active.listing_title_en || null,
    },
  });
}

async function resolvePricingSource({ listing, unitId }) {
  if (!unitId) {
    if (listing.booking_model === BOOKING_MODELS.PER_UNIT) {
      throw new AppError({
        status: 400,
        code: 'booking.unit_required',
        message: 'errors.booking.unitRequired',
      });
    }
    return {
      source: listing,
      shortRate: Number(listing.short_rate),
      longRate: Number(listing.long_rate),
      maxGuests: listing.max_guests,
      currency: listing.currency || 'ETB',
      sourceType: 'listing',
    };
  }

  if (listing.booking_model !== BOOKING_MODELS.PER_UNIT) {
    throw new AppError({
      status: 400,
      code: 'booking.unit_not_allowed',
      message: 'errors.booking.unitNotAllowed',
    });
  }

  const unit = await listingUnitModel.findById(unitId);
  if (!unit) {
    throw new AppError({
      status: 404,
      code: 'booking.unit_not_found',
      message: 'errors.notFound',
    });
  }
  if (unit.listing_id !== listing.id) {
    throw new AppError({
      status: 400,
      code: 'booking.unit_mismatch',
      message: 'errors.validation',
    });
  }
  if (!unit.is_active) {
    throw new AppError({
      status: 400,
      code: 'booking.unit_inactive',
      message: 'errors.booking.unitInactive',
    });
  }

  return {
    source: unit,
    shortRate: Number(unit.nightly_rate),
    longRate: Number(unit.monthly_rate),
    maxGuests: unit.max_guests,
    currency: unit.currency || 'ETB',
    sourceType: 'unit',
  };
}

async function assertQuoteIsValid({ pricing, quote }) {
  const minNights = await configService.getValue('booking.min_nights');
  const maxNights = await configService.getValue('booking.max_nights');
  const minMonths = await configService.getValue('booking.min_months');
  const maxMonths = await configService.getValue('booking.max_months');
  const defaultMaxGuests = await configService.getValue('booking.default_max_guests');

  const guests = quote.guests || { adults: 1, children: 0, infants: 0 };
  const totalGuests = (guests.adults || 0) + (guests.children || 0);

  const capacity = pricing.maxGuests || defaultMaxGuests;
  if (totalGuests > capacity) {
    throw new AppError({
      status: 400,
      code: 'booking.guests_max',
      message: 'validation.booking.guestsMax',
      details: { capacity, requested: totalGuests },
    });
  }

  if (quote.rent_mode === 'short') {
    const nights = nightsBetween(quote.check_in, quote.check_out);
    if (nights < minNights) {
      throw new AppError({
        status: 400,
        code: 'booking.min_nights',
        message: 'validation.booking.checkOutAfterCheckIn',
        details: { minNights, requested: nights },
      });
    }
    if (nights > maxNights) {
      throw new AppError({
        status: 400,
        code: 'booking.max_nights',
        message: 'validation.booking.checkOutAfterCheckIn',
        details: { maxNights, requested: nights },
      });
    }
  }

  if (quote.rent_mode === 'long') {
    const months = Number(quote.months || 0);
    if (months < minMonths) {
      throw new AppError({
        status: 400,
        code: 'booking.min_months',
        message: 'validation.booking.checkOutAfterCheckIn',
        details: { minMonths, requested: months },
      });
    }
    if (months > maxMonths) {
      throw new AppError({
        status: 400,
        code: 'booking.max_months',
        message: 'validation.booking.checkOutAfterCheckIn',
        details: { maxMonths, requested: months },
      });
    }
  }
}

async function computeQuote({ listing, pricing, quote }) {
  await assertQuoteIsValid({ pricing, quote });

  let quantity;
  let unitRate;
  let subtotal;
  let cleaningFee;

  if (quote.rent_mode === 'short') {
    quantity = nightsBetween(quote.check_in, quote.check_out);
    unitRate = pricing.shortRate;
    subtotal = unitRate * quantity;
    cleaningFee = await configService.getValue('booking.default_cleaning_fee_short');
  } else {
    quantity = Number(quote.months);
    unitRate = pricing.longRate;
    subtotal = unitRate * quantity;
    cleaningFee = await configService.getValue('booking.default_cleaning_fee_long');
  }

  const commissionOverride =
    pricing.sourceType === 'unit'
      ? listing.commission_override
      : listing.commission_override;

  const { rate: commissionRate, amount: commissionAmount } =
    await commissionService.resolveCommission({
      subtotal,
      override: commissionOverride,
    });

  const serviceFee = commissionAmount;
  const total = subtotal + Number(cleaningFee) + Number(serviceFee);

  return {
    rent_mode: quote.rent_mode,
    quantity,
    unit_rate: unitRate,
    subtotal,
    cleaning_fee: Number(cleaningFee),
    service_fee: Number(serviceFee),
    commission_rate: commissionRate,
    commission_amount: commissionAmount,
    total,
    currency: pricing.currency,
    source_type: pricing.sourceType,
    unit_id: pricing.sourceType === 'unit' ? pricing.source.id : null,
  };
}

/* ── Public Quote ────────────────────────────────────────────────────────── */

export async function quote(quote) {
  await sweepExpiredHoldsSafe();

  const listing = await listingModel.findPublicById(quote.listing_id);
  if (!listing) {
    throw new AppError({
      status: 404,
      code: 'listing.not_found',
      message: 'errors.listing.notFound',
    });
  }
  const pricing = await resolvePricingSource({ listing, unitId: quote.unit_id });
  return computeQuote({ listing, pricing, quote });
}

/* ── Create Booking ──────────────────────────────────────────────────────── */

export async function createBooking({ guestId, quote: input }) {
  await sweepExpiredHoldsSafe();

  /* Single active hold — pre-check. The DB partial unique index is the
     authoritative rule (migration 033); this pre-check gives the guest a
     friendly error with the existing booking id so the client can route
     them to /bookings/:id. */
  const active = await bookingModel.findActivePendingByGuest(guestId);
  if (active) {
    logger.info('[booking] blocked — guest has an active hold', {
      guestId,
      activeBookingId: active.id,
    });
    throw buildActiveHoldError(active);
  }

  const listing = await listingModel.findPublicById(input.listing_id);
  if (!listing) {
    throw new AppError({
      status: 404,
      code: 'listing.not_found',
      message: 'errors.listing.notFound',
    });
  }

  const pricing = await resolvePricingSource({ listing, unitId: input.unit_id });
  const computed = await computeQuote({ listing, pricing, quote: input });

  const holdMinutes = await configService.getValue('booking.hold_minutes');
  const safeHoldMinutes =
    typeof holdMinutes === 'number' && holdMinutes >= 1 ? holdMinutes : 30;
  const holdExpiresAt = dayjs().add(safeHoldMinutes, 'minute').toDate();

  let booking;
  try {
    booking = await bookingModel.create({
      listing_id: listing.id,
      guest_id: guestId,
      unit_id: pricing.sourceType === 'unit' ? pricing.source.id : null,
      rent_mode: computed.rent_mode,
      check_in: input.check_in,
      check_out: input.check_out,
      months: computed.rent_mode === 'long' ? computed.quantity : null,
      guests: input.guests || { adults: 1, children: 0, infants: 0 },
      nightly_or_monthly_rate: computed.unit_rate,
      subtotal: computed.subtotal,
      cleaning_fee: computed.cleaning_fee,
      service_fee: computed.service_fee,
      total: computed.total,
      currency: computed.currency,
      commission_rate: computed.commission_rate,
      commission_amount: computed.commission_amount,
      status: 'pending_payment',
      hold_expires_at: holdExpiresAt,
    });
  } catch (err) {
    /* Exclusion violation — dates taken by another guest (or a race with
       another of this guest's tabs after the pre-check). */
    if (err.code === PG_EXCLUSION_VIOLATION) {
      logger.warn('[booking] dates unavailable (race)', {
        listingId: listing.id,
        unitId: input.unit_id || null,
        checkIn: input.check_in,
        checkOut: input.check_out,
      });
      throw new AppError({
        status: 409,
        code: 'booking.dates_unavailable',
        message: 'errors.booking.datesUnavailable',
      });
    }

    /* Partial unique index on (guest_id) WHERE status='pending_payment' —
       another tab of the same guest inserted a hold between the pre-check
       and this INSERT. Translate to the same active_hold_exists error so
       the client UX is identical. */
    if (
      err.code === PG_UNIQUE_VIOLATION &&
      err.constraint === ACTIVE_HOLD_CONSTRAINT
    ) {
      const racerActive = await bookingModel.findActivePendingByGuest(guestId);
      logger.info('[booking] blocked by single-hold constraint (race)', {
        guestId,
        activeBookingId: racerActive?.id || null,
      });
      throw buildActiveHoldError(racerActive || { id: null });
    }

    throw err;
  }

  await bookingModel.recordEvent({
    booking_id: booking.id,
    actor_id: guestId,
    event_type: 'booking.created',
    payload: {
      quote: computed,
      unit_id: booking.unit_id,
      hold_expires_at: holdExpiresAt.toISOString(),
      hold_minutes: safeHoldMinutes,
    },
  });

  try {
    const hostUserId = listing.host_user_id || listing.host_id || null;
    if (hostUserId) {
      const listingTitle =
        pricing.sourceType === 'unit'
          ? `${listing.title_en} — ${pricing.source.title_en}`
          : listing.title_en;
      await notificationService.notifyBookingCreated({
        userId: hostUserId,
        listingTitle,
        bookingId: booking.id,
      });
    }
  } catch (notifErr) {
    logger.warn('[booking] host notification failed', {
      error: notifErr?.message,
      bookingId: booking.id,
    });
  }

  logger.info('[booking] created', {
    bookingId: booking.id,
    code: booking.code,
    guestId,
    total: computed.total,
    unitId: booking.unit_id,
    holdMinutes: safeHoldMinutes,
  });

  return { booking, quote: computed };
}

/* ── Guest self-cancel (pending_payment only) ────────────────────────────── */

/**
 * Guest cancels their own `pending_payment` booking. Releases the dates
 * immediately — the exclusion constraint (migrations 015 / 029) excludes
 * `cancelled` rows, so the availability check stops blocking the moment
 * status flips.
 *
 * Only `pending_payment` is allowed via this guest-facing path. Once a
 * receipt is uploaded (`payment_review`) the booking requires admin
 * mediation — the full cancellation policy (paid bookings, refunds,
 * pro-rated holds) is a separate feature.
 *
 * @param {object} params
 * @param {string} params.bookingId
 * @param {string} params.guestId
 * @param {string|null} [params.reason=null]   — optional guest-supplied reason
 * @returns {Promise<object>} — the cancelled booking row
 */
export async function cancelPendingBooking({ bookingId, guestId, reason = null }) {
  await sweepExpiredHoldsSafe();

  const booking = await bookingModel.findById(bookingId);
  if (!booking || booking.guest_id !== guestId) {
    throw new AppError({
      status: 404,
      code: 'booking.not_found',
      message: 'errors.booking.notFound',
    });
  }

  if (booking.status !== 'pending_payment') {
    throw new AppError({
      status: 409,
      code: 'booking.not_cancellable',
      message: 'errors.booking.notCancellable',
      details: { status: booking.status },
    });
  }

  const updated = await bookingModel.setStatus({
    id: bookingId,
    status: 'cancelled',
    reason: reason || 'Cancelled by guest',
    actorId: guestId,
    eventType: 'booking.cancelled_by_guest',
    payload: { reason: reason || null },
  });

  /* Clear hold timer — the booking is now cancelled. */
  await bookingModel.clearHoldExpiry(bookingId);

  logger.info('[booking] cancelled by guest', { bookingId, guestId });
  return updated;
}

/* ── Reads ───────────────────────────────────────────────────────────────── */

export async function getByIdForGuest(id, guestId) {
  await sweepExpiredHoldsSafe();

  const booking = await bookingModel.findById(id);
  if (!booking || booking.guest_id !== guestId) {
    throw new AppError({
      status: 404,
      code: 'booking.not_found',
      message: 'errors.booking.notFound',
    });
  }
  return booking;
}

export async function getByIdForAdmin(id) {
  await sweepExpiredHoldsSafe();

  const booking = await bookingModel.findById(id);
  if (!booking) {
    throw new AppError({
      status: 404,
      code: 'booking.not_found',
      message: 'errors.booking.notFound',
    });
  }
  return booking;
}

export async function listGuestBookings({ guestId, status, limit, offset }) {
  await sweepExpiredHoldsSafe();
  return bookingModel.listByGuest({ guest_id: guestId, status, limit, offset });
}

export async function listAdminBookings({ filters, limit, offset }) {
  await sweepExpiredHoldsSafe();
  return bookingModel.listAdmin(filters, limit, offset);
}

/* ── Admin: Force status change ──────────────────────────────────────────── */

export async function setStatusByAdmin({ bookingId, status, reason = null, actorId }) {
  const updated = await bookingModel.setStatus({
    id: bookingId,
    status,
    reason,
    actorId,
    eventType: `booking.${status}`,
    payload: { reason },
  });

  if (!updated) {
    throw new AppError({
      status: 404,
      code: 'booking.not_found',
      message: 'errors.booking.notFound',
    });
  }

  try {
    const listingTitle = updated.listing_title_en || 'your booking';
    const guestId = updated.guest_id || null;

    if (guestId) {
      if (status === 'confirmed') {
        await notificationService.notifyBookingConfirmed({
          userId: guestId,
          listingTitle,
          bookingId: updated.id,
        });
      } else if (status === 'cancelled') {
        await notificationService.notifyBookingCancelled({
          userId: guestId,
          listingTitle,
          bookingId: updated.id,
          reason,
        });
      } else if (status === 'completed') {
        await notificationService.notifyBookingCompleted({
          userId: guestId,
          listingTitle,
          bookingId: updated.id,
        });
      }
    }
  } catch (notifErr) {
    logger.warn('[booking] guest notification failed', {
      error: notifErr?.message,
      bookingId,
      status,
    });
  }

  logger.info('[booking] status changed by admin', { bookingId, status, actorId });
  return updated;
}

export default Object.freeze({
  quote,
  createBooking,
  cancelPendingBooking,
  getByIdForGuest,
  getByIdForAdmin,
  listGuestBookings,
  listAdminBookings,
  setStatusByAdmin,
});