/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Notification Service
 * Path: apps/api/src/services/notification.service.js
 *
 * Purpose:
 *   Business logic for in-app notifications. Exposes typed helpers so
 *   other services (booking, payment, host) can fire notifications without
 *   knowing i18n key structure.
 *
 *   Config gating:
 *     Every dispatch() call checks `notifications.in_app_enabled` and the
 *     relevant `enable_<event>_events` flag from `config.service.getValue()`.
 *     If the master toggle is off, dispatch is a no-op (returns null).
 *     This means an admin can disable all notifications at once without
 *     touching code.
 *
 *   Rendering happens in the controller — this service stores keys + params.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import notificationModel from '../models/notification.model.js';
import configService from './config.service.js';
import { logger } from '../utils/logger.js';
import { NOTIFICATION_TYPES } from '@marefiyaye/shared/constants';

/* ── Event → settings-flag mapping ──────────────────────────────────────── */

/**
 * Maps a notification type to the config flag that toggles it.
 * Keeps the config lookup declarative and easy to extend.
 */
const EVENT_FLAGS = Object.freeze({
  booking_created: 'notifications.enable_booking_events',
  booking_confirmed: 'notifications.enable_booking_events',
  booking_cancelled: 'notifications.enable_booking_events',
  booking_completed: 'notifications.enable_booking_events',
  payment_submitted: 'notifications.enable_payment_events',
  payment_verified: 'notifications.enable_payment_events',
  payment_rejected: 'notifications.enable_payment_events',
  listing_approved: 'notifications.enable_listing_events',
  listing_rejected: 'notifications.enable_listing_events',
  host_verified: 'notifications.enable_host_events',
  host_rejected: 'notifications.enable_host_events',
  viewing_requested: 'notifications.enable_booking_events',
  viewing_confirmed: 'notifications.enable_booking_events',
  viewing_cancelled: 'notifications.enable_booking_events',
  lease_application_received: 'notifications.enable_booking_events',
  lease_approved: 'notifications.enable_booking_events',
  lease_rejected: 'notifications.enable_booking_events',
  admin_payment_pending: 'notifications.enable_admin_alerts',
  admin_listing_pending: 'notifications.enable_admin_alerts',
  admin_host_pending: 'notifications.enable_admin_alerts',
});

/* ── Internal config gate ───────────────────────────────────────────────── */

/**
 * Reads the master and per-event notification flags. Returns false if
 * either the global toggle or the event-specific flag is off.
 *
 * @param {string} type — a NOTIFICATION_TYPES value
 * @returns {Promise<boolean>}
 */
async function isEnabledForEvent(type) {
  const master = await configService.getValue('notifications.in_app_enabled');
  if (!master) return false;

  const flag = EVENT_FLAGS[type];
  if (!flag) return true; // unknown types get through — safer than blocking

  const specific = await configService.getValue(flag);
  return specific !== false;
}

/* ── Generic dispatcher ──────────────────────────────────────────────────── */

/**
 * @param {object} params
 * @param {string} params.userId
 * @param {string} params.type
 * @param {string} params.titleKey
 * @param {string} params.bodyKey
 * @param {object} [params.bodyParams]
 * @param {string} [params.link]
 * @returns {Promise<object|null>}
 */
export async function dispatch({
  userId,
  type,
  titleKey,
  bodyKey,
  bodyParams = {},
  link = null,
}) {
  try {
    const enabled = await isEnabledForEvent(type);
    if (!enabled) {
      logger.debug('[notification] skipped — disabled by config', { type, userId });
      return null;
    }

    return await notificationModel.create({
      user_id: userId,
      type,
      title_key: titleKey,
      body_key: bodyKey,
      body_params: bodyParams,
      link,
    });
  } catch (err) {
    logger.warn('[notification] dispatch failed', { type, userId, error: err });
    return null;
  }
}

/* ── Booking events ──────────────────────────────────────────────────────── */

export async function notifyBookingCreated({ userId, listingTitle, bookingId }) {
  return dispatch({
    userId,
    type: NOTIFICATION_TYPES.BOOKING_CREATED,
    titleKey: 'notifications.booking.created.title',
    bodyKey: 'notifications.booking.created.body',
    bodyParams: { listing: listingTitle },
    link: `/bookings/${bookingId}`,
  });
}

export async function notifyBookingConfirmed({ userId, listingTitle, bookingId }) {
  return dispatch({
    userId,
    type: NOTIFICATION_TYPES.BOOKING_CONFIRMED,
    titleKey: 'notifications.booking.confirmed.title',
    bodyKey: 'notifications.booking.confirmed.body',
    bodyParams: { listing: listingTitle },
    link: `/bookings/${bookingId}`,
  });
}

export async function notifyBookingCancelled({ userId, listingTitle, bookingId, reason }) {
  return dispatch({
    userId,
    type: NOTIFICATION_TYPES.BOOKING_CANCELLED,
    titleKey: 'notifications.booking.cancelled.title',
    bodyKey: 'notifications.booking.cancelled.body',
    bodyParams: { listing: listingTitle, reason: reason || '' },
    link: `/bookings/${bookingId}`,
  });
}

export async function notifyBookingCompleted({ userId, listingTitle, bookingId }) {
  return dispatch({
    userId,
    type: 'booking_completed',
    titleKey: 'notifications.booking.completed.title',
    bodyKey: 'notifications.booking.completed.body',
    bodyParams: { listing: listingTitle },
    link: `/bookings/${bookingId}`,
  });
}

/* ── Payment events ──────────────────────────────────────────────────────── */

export async function notifyPaymentSubmitted({ adminId, bookingCode, paymentId }) {
  return dispatch({
    userId: adminId,
    type: NOTIFICATION_TYPES.PAYMENT_SUBMITTED,
    titleKey: 'notifications.payment.submitted.title',
    bodyKey: 'notifications.payment.submitted.body',
    bodyParams: { booking: bookingCode },
    link: `/admin/payments/${paymentId}`,
  });
}

export async function notifyPaymentVerified({ userId, amount, bookingId }) {
  return dispatch({
    userId,
    type: NOTIFICATION_TYPES.PAYMENT_VERIFIED,
    titleKey: 'notifications.payment.verified.title',
    bodyKey: 'notifications.payment.verified.body',
    bodyParams: { amount },
    link: bookingId ? `/bookings/${bookingId}` : null,
  });
}

export async function notifyPaymentRejected({ userId, reason, bookingId }) {
  return dispatch({
    userId,
    type: NOTIFICATION_TYPES.PAYMENT_REJECTED,
    titleKey: 'notifications.payment.rejected.title',
    bodyKey: 'notifications.payment.rejected.body',
    bodyParams: { reason: reason || '' },
    link: bookingId ? `/bookings/${bookingId}` : null,
  });
}

/* ── Listing events ──────────────────────────────────────────────────────── */

export async function notifyListingApproved({ userId, listingTitle, listingId }) {
  return dispatch({
    userId,
    type: NOTIFICATION_TYPES.LISTING_APPROVED,
    titleKey: 'notifications.listing.approved.title',
    bodyKey: 'notifications.listing.approved.body',
    bodyParams: { listing: listingTitle },
    link: `/host/dashboard/listings/${listingId}`,
  });
}

export async function notifyListingRejected({ userId, listingTitle, listingId, reason }) {
  return dispatch({
    userId,
    type: NOTIFICATION_TYPES.LISTING_REJECTED,
    titleKey: 'notifications.listing.rejected.title',
    bodyKey: 'notifications.listing.rejected.body',
    bodyParams: { listing: listingTitle, reason: reason || '' },
    link: `/host/dashboard/listings/${listingId}`,
  });
}

/* ── Host events ─────────────────────────────────────────────────────────── */

export async function notifyHostVerified({ userId }) {
  return dispatch({
    userId,
    type: 'host_verified',
    titleKey: 'notifications.host.verified.title',
    bodyKey: 'notifications.host.verified.body',
    link: '/host/dashboard',
  });
}

export async function notifyHostRejected({ userId, reason }) {
  return dispatch({
    userId,
    type: 'host_rejected',
    titleKey: 'notifications.host.rejected.title',
    bodyKey: 'notifications.host.rejected.body',
    bodyParams: { reason: reason || '' },
    link: '/host/register',
  });
}

/* ── Viewing events ──────────────────────────────────────────────────────── */

export async function notifyViewingRequested({ hostUserId, guestName, listingTitle, viewingId }) {
  return dispatch({
    userId: hostUserId,
    type: 'viewing_requested',
    titleKey: 'notifications.viewing.requested.title',
    bodyKey: 'notifications.viewing.requested.body',
    bodyParams: { guest: guestName, listing: listingTitle },
    link: `/host/dashboard/viewings/${viewingId}`,
  });
}

export async function notifyViewingConfirmed({ guestUserId, listingTitle, viewingId, date }) {
  return dispatch({
    userId: guestUserId,
    type: 'viewing_confirmed',
    titleKey: 'notifications.viewing.confirmed.title',
    bodyKey: 'notifications.viewing.confirmed.body',
    bodyParams: { listing: listingTitle, date },
    link: `/viewings/${viewingId}`,
  });
}

export async function notifyViewingCancelled({ userId, listingTitle, viewingId, reason }) {
  return dispatch({
    userId,
    type: 'viewing_cancelled',
    titleKey: 'notifications.viewing.cancelled.title',
    bodyKey: 'notifications.viewing.cancelled.body',
    bodyParams: { listing: listingTitle, reason: reason || '' },
    link: null,
  });
}

/* ── Lease events ────────────────────────────────────────────────────────── */

export async function notifyLeaseApplicationReceived({ hostUserId, guestName, listingTitle, leaseId }) {
  return dispatch({
    userId: hostUserId,
    type: 'lease_application_received',
    titleKey: 'notifications.lease.application_received.title',
    bodyKey: 'notifications.lease.application_received.body',
    bodyParams: { guest: guestName, listing: listingTitle },
    link: `/host/dashboard/leases/${leaseId}`,
  });
}

export async function notifyLeaseApproved({ guestUserId, listingTitle, leaseId }) {
  return dispatch({
    userId: guestUserId,
    type: 'lease_approved',
    titleKey: 'notifications.lease.approved.title',
    bodyKey: 'notifications.lease.approved.body',
    bodyParams: { listing: listingTitle },
    link: `/leases/${leaseId}`,
  });
}

export async function notifyLeaseRejected({ guestUserId, listingTitle, leaseId, reason }) {
  return dispatch({
    userId: guestUserId,
    type: 'lease_rejected',
    titleKey: 'notifications.lease.rejected.title',
    bodyKey: 'notifications.lease.rejected.body',
    bodyParams: { listing: listingTitle, reason: reason || '' },
    link: `/leases/${leaseId}`,
  });
}

/* ── Admin alerts (incoming pending work) ────────────────────────────────── */

export async function notifyAdminPendingPayment({ adminIds, bookingCode, paymentId }) {
  for (const adminId of adminIds) {
    await dispatch({
      userId: adminId,
      type: 'admin_payment_pending',
      titleKey: 'notifications.admin.payment_pending.title',
      bodyKey: 'notifications.admin.payment_pending.body',
      bodyParams: { booking: bookingCode },
      link: `/admin/payments/${paymentId}`,
    });
  }
}

export async function notifyAdminPendingListing({ adminIds, listingTitle, listingId }) {
  for (const adminId of adminIds) {
    await dispatch({
      userId: adminId,
      type: 'admin_listing_pending',
      titleKey: 'notifications.admin.listing_pending.title',
      bodyKey: 'notifications.admin.listing_pending.body',
      bodyParams: { listing: listingTitle },
      link: `/admin/listings/${listingId}`,
    });
  }
}

export async function notifyAdminPendingHost({ adminIds, userName }) {
  for (const adminId of adminIds) {
    await dispatch({
      userId: adminId,
      type: 'admin_host_pending',
      titleKey: 'notifications.admin.host_pending.title',
      bodyKey: 'notifications.admin.host_pending.body',
      bodyParams: { user: userName },
      link: `/admin/hosts`,
    });
  }
}

/* ── Reads ───────────────────────────────────────────────────────────────── */

export async function listForUser({ userId, unreadOnly, limit, offset }) {
  return notificationModel.listByUser({
    user_id: userId,
    unread_only: unreadOnly,
    limit,
    offset,
  });
}

export async function markRead(id, userId) {
  return notificationModel.markRead(id, userId);
}

export async function markAllRead(userId) {
  return notificationModel.markAllRead(userId);
}

export async function removeNotification(id, userId) {
  return notificationModel.remove(id, userId);
}

/* ── Cleanup job (called manually or by cron) ────────────────────────────── */

/**
 * Deletes read notifications older than the configured retention window.
 * Reads `notifications.retention_days` from config.
 *
 * @returns {Promise<number>} rows deleted
 */
export async function cleanupOldNotifications() {
  const days = await configService.getValue('notifications.retention_days');
  if (!days || days <= 0) {
    logger.info('[notification] cleanup skipped — retention disabled');
    return 0;
  }

  const deleted = await notificationModel.deleteReadOlderThan(days);
  logger.info('[notification] cleanup complete', { deleted, days });
  return deleted;
}

export default Object.freeze({
  dispatch,
  notifyBookingCreated,
  notifyBookingConfirmed,
  notifyBookingCancelled,
  notifyBookingCompleted,
  notifyPaymentSubmitted,
  notifyPaymentVerified,
  notifyPaymentRejected,
  notifyListingApproved,
  notifyListingRejected,
  notifyHostVerified,
  notifyHostRejected,
  notifyViewingRequested,
  notifyViewingConfirmed,
  notifyViewingCancelled,
  notifyLeaseApplicationReceived,
  notifyLeaseApproved,
  notifyLeaseRejected,
  notifyAdminPendingPayment,
  notifyAdminPendingListing,
  notifyAdminPendingHost,
  listForUser,
  markRead,
  markAllRead,
  removeNotification,
  cleanupOldNotifications,
});