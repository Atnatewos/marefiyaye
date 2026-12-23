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
 *   The listing is always loaded so we can look up its booking_model and
 *   commission_override. When unit_id is provided we validate:
 *     - the listing is per_unit
 *     - the unit belongs to the listing
 *     - the unit is active
 *
 *   Pricing/availability read from the unit when unit_id is present; the
 *   `bookings_no_overlap_unit` constraint (migration 029) enforces overlap
 *   per-unit at the DB level.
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

/* ── Helpers ─────────────────────────────────────────────────────────────── */

function nightsBetween(checkIn, checkOut) {
  const a = dayjs(checkIn);
  const b = dayjs(checkOut);
  const diff = b.diff(a, 'day');
  return diff > 0 ? diff : 0;
}

/**
 * Resolves the pricing source for a booking quote: either the listing
 * (whole_property) or the unit (per_unit). Returns the source row plus
 * a normalized pricing shape so downstream code stays unit-agnostic.
 *
 * @param {object} params
 * @param {object} params.listing
 * @param {string|undefined} params.unitId
 * @returns {Promise<{ source: object, shortRate: number, longRate: number, maxGuests: number, currency: string, sourceType: 'unit'|'listing' }>}
 */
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

  /* Commission: unit inherits the listing-level override. */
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
    });
  } catch (err) {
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
    throw err;
  }

  await bookingModel.recordEvent({
    booking_id: booking.id,
    actor_id: guestId,
    event_type: 'booking.created',
    payload: { quote: computed, unit_id: booking.unit_id },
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
  });

  return { booking, quote: computed };
}

/* ── Reads ───────────────────────────────────────────────────────────────── */

export async function getByIdForGuest(id, guestId) {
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
  return bookingModel.listByGuest({ guest_id: guestId, status, limit, offset });
}

export async function listAdminBookings({ filters, limit, offset }) {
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
  getByIdForGuest,
  getByIdForAdmin,
  listGuestBookings,
  listAdminBookings,
  setStatusByAdmin,
});