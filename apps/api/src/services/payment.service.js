/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Payment Service
 * Path: apps/api/src/services/payment.service.js
 *
 * Purpose:
 *   Manual bank-transfer payment workflow:
 *     1. Guest submits receipt → payment.status = under_review
 *     2. Booking.status = payment_review, hold_expires_at cleared (permanent hold)
 *     3. Admin verifies → payment.status = verified, booking.status = confirmed
 *     4. Admin rejects  → payment.status = rejected, booking back to pending_payment
 *
 *   All transitions write audit + booking events.
 *
 * Soft-hold expiry:
 *   When `submitPayment` succeeds, the booking is no longer a soft hold —
 *   the guest has paid. `clearHoldExpiry` sets `hold_expires_at = NULL`,
 *   telling the sweeper (booking.model.sweepExpiredHolds) to leave this
 *   row alone even though status is not yet `confirmed`. The booking is
 *   now in `payment_review` — a committed hold while admin decides.
 *
 *   If admin rejects the receipt, `rejectPayment` moves the booking back
 *   to `pending_payment` WITHOUT a `hold_expires_at` — so the guest can
 *   retry without being auto-cancelled. To be safe, this also clears any
 *   stale hold on the rejected path (the guest pays again → fresh hold).
 *
 * Notification dispatch:
 *   - submitPayment  → fan out to every admin (new payment proof pending)
 *   - verifyPayment  → notify the guest (payment confirmed)
 *   - rejectPayment  → notify the guest (with reason)
 *
 *   All notification calls are wrapped in try/catch — a notification failure
 *   must never abort the underlying payment operation.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import paymentModel from '../models/payment.model.js';
import bookingModel from '../models/booking.model.js';
import userModel from '../models/user.model.js';
import auditService from './audit.service.js';
import notificationService from './notification.service.js';
import { AUDIT_RESOURCES } from '../config/constants.js';
import { AppError } from '../middleware/error.middleware.js';
import { logger } from '../utils/logger.js';

/* ── Submit ──────────────────────────────────────────────────────────────── */

/**
 * Guest submits a payment receipt for a booking.
 *
 * Fires `notifyPaymentSubmitted` to every active admin so they see the new
 * pending payment in their notification bell.
 *
 * Also clears `hold_expires_at` — the booking transitions from a soft hold
 * (timer running) to a committed hold (admin review, no expiry). This
 * guarantees the sweeper leaves the row alone until admin acts.
 *
 * @param {object} params
 * @param {string} params.guestId
 * @param {object} params.data  — { booking_id, method, bank_account_id?, reference, receipt_url, receipt_public_id, amount, currency }
 * @returns {Promise<object>}
 */
export async function submitPayment({ guestId, data }) {
  const booking = await bookingModel.findById(data.booking_id);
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
      code: 'booking.status_invalid',
      message: 'errors.booking.statusInvalid',
      details: { status: booking.status },
    });
  }

  const payment = await paymentModel.create({
    booking_id: booking.id,
    user_id: guestId,
    amount: data.amount,
    currency: data.currency || booking.currency,
    method: data.method,
    bank_account_id: data.bank_account_id || null,
    reference: data.reference,
    receipt_url: data.receipt_url,
    receipt_public_id: data.receipt_public_id,
    status: 'under_review',
  });

  await bookingModel.setStatus({
    id: booking.id,
    status: 'payment_review',
    actorId: guestId,
    eventType: 'payment.submitted',
    payload: { payment_id: payment.id, reference: data.reference },
  });

  /* Freeze the hold — the guest has paid, no more auto-cancel timer. */
  await bookingModel.clearHoldExpiry(booking.id);

  /* Notify every admin that a new payment proof is pending */
  try {
    const admins = await userModel.listAdmins();
    for (const admin of admins) {
      await notificationService.notifyPaymentSubmitted({
        adminId: admin.id,
        bookingCode: booking.code,
        paymentId: payment.id,
      });
    }
  } catch (notifErr) {
    logger.warn('[payment] admin notification failed', {
      error: notifErr?.message,
      paymentId: payment.id,
    });
  }

  logger.info('[payment] submitted', {
    paymentId: payment.id,
    bookingId: booking.id,
    guestId,
  });

  return payment;
}

/* ── Admin verify / reject ───────────────────────────────────────────────── */

export async function verifyPayment({ paymentId, actorId, ip = null, userAgent = null }) {
  const payment = await paymentModel.findById(paymentId);
  if (!payment) {
    throw new AppError({
      status: 404,
      code: 'payment.not_found',
      message: 'errors.payment.notFound',
    });
  }

  if (payment.status === 'verified') {
    throw new AppError({
      status: 409,
      code: 'payment.already_verified',
      message: 'errors.payment.alreadySubmitted',
    });
  }

  const updatedPayment = await paymentModel.setStatus({
    id: paymentId,
    status: 'verified',
    actorId,
  });

  const updatedBooking = await bookingModel.setStatus({
    id: payment.booking_id,
    status: 'confirmed',
    actorId,
    eventType: 'payment.verified',
    payload: { payment_id: paymentId },
  });

  await auditService.record({
    actorId,
    action: 'payment.verify',
    resourceType: AUDIT_RESOURCES.PAYMENT,
    resourceId: paymentId,
    before: { status: payment.status },
    after: { status: 'verified' },
    ip,
    userAgent,
  });

  try {
    const guestId = payment.user_id || updatedBooking?.guest_id || null;
    if (guestId) {
      await notificationService.notifyPaymentVerified({
        userId: guestId,
        amount: payment.amount ?? payment.amount_etb ?? 0,
        bookingId: payment.booking_id,
      });
    }
  } catch (notifErr) {
    logger.warn('[payment] guest notification failed', {
      error: notifErr?.message,
      paymentId,
    });
  }

  logger.info('[payment] verified', { paymentId, actorId });
  return { payment: updatedPayment, booking: updatedBooking };
}

export async function rejectPayment({ paymentId, reason, actorId, ip = null, userAgent = null }) {
  const payment = await paymentModel.findById(paymentId);
  if (!payment) {
    throw new AppError({
      status: 404,
      code: 'payment.not_found',
      message: 'errors.payment.notFound',
    });
  }

  if (payment.status === 'verified') {
    throw new AppError({
      status: 409,
      code: 'payment.already_verified',
      message: 'errors.conflict',
    });
  }

  const updatedPayment = await paymentModel.setStatus({
    id: paymentId,
    status: 'rejected',
    actorId,
    reason,
  });

  const updatedBooking = await bookingModel.setStatus({
    id: payment.booking_id,
    status: 'pending_payment',
    actorId,
    eventType: 'payment.rejected',
    payload: { payment_id: paymentId, reason },
  });

  /* Rejected receipt → booking is back to pending_payment. Clear any
     stale hold timer so the guest can retry at their own pace; a fresh
     `submitPayment` will re-freeze the hold. */
  await bookingModel.clearHoldExpiry(payment.booking_id);

  await auditService.record({
    actorId,
    action: 'payment.reject',
    resourceType: AUDIT_RESOURCES.PAYMENT,
    resourceId: paymentId,
    before: { status: payment.status },
    after: { status: 'rejected', reason },
    ip,
    userAgent,
  });

  try {
    const guestId = payment.user_id || updatedBooking?.guest_id || null;
    if (guestId) {
      await notificationService.notifyPaymentRejected({
        userId: guestId,
        reason,
        bookingId: payment.booking_id,
      });
    }
  } catch (notifErr) {
    logger.warn('[payment] guest notification failed', {
      error: notifErr?.message,
      paymentId,
    });
  }

  logger.info('[payment] rejected', { paymentId, actorId });
  return { payment: updatedPayment, booking: updatedBooking };
}

/* ── Reads ───────────────────────────────────────────────────────────────── */

export async function listAdminPayments({ filters, limit, offset }) {
  return paymentModel.listAdmin(filters, limit, offset);
}

export default Object.freeze({
  submitPayment,
  verifyPayment,
  rejectPayment,
  listAdminPayments,
});