/**
 * English Locale — Notifications Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/en/notifications.js
 *
 * Scope: in-app notification titles + bodies (rendered in the user's language).
 * Every key referenced by notification.service.js must live here. Other
 * locales (am, om, ti) mirror the same shape with their own translations.
 */
export default {
  notifications: {
    booking: {
      created: {
        title: 'Booking received',
        body: 'Your booking for {listing} has been created. Please complete payment.',
      },
      confirmed: {
        title: 'Booking confirmed',
        body: 'Your stay at {listing} is confirmed. Have a great trip!',
      },
      cancelled: {
        title: 'Booking cancelled',
        body: 'Your booking for {listing} was cancelled. {reason}',
      },
      completed: {
        title: 'Stay completed',
        body: 'Thank you for staying at {listing}. We would love your review.',
      },
    },
    payment: {
      submitted: {
        title: 'Payment submitted',
        body: 'A payment receipt for booking {booking} is awaiting verification.',
      },
      verified: {
        title: 'Payment verified',
        body: 'Your payment of {amount} ETB has been verified. Booking is confirmed.',
      },
      rejected: {
        title: 'Payment rejected',
        body: 'Your payment could not be verified. Reason: {reason}',
      },
    },
    listing: {
      approved: {
        title: 'Listing approved',
        body: 'Your listing "{listing}" is now live on MAREFIYAYE.',
      },
      rejected: {
        title: 'Listing rejected',
        body: 'Your listing "{listing}" was rejected. Reason: {reason}',
      },
    },
    host: {
      verified: {
        title: 'Host verified',
        body: 'Your host account is verified. You can start listing properties.',
      },
      rejected: {
        title: 'Host verification rejected',
        body: 'Your host verification was rejected. Reason: {reason}',
      },
    },
    viewing: {
      requested: {
        title: 'Viewing requested',
        body: '{guest} requested to view {listing}.',
      },
      confirmed: {
        title: 'Viewing confirmed',
        body: 'Your viewing of {listing} is confirmed for {date}.',
      },
      cancelled: {
        title: 'Viewing cancelled',
        body: 'Your viewing of {listing} has been cancelled. {reason}',
      },
    },
    lease: {
      application_received: {
        title: 'Lease application received',
        body: '{guest} applied for a lease on {listing}.',
      },
      approved: {
        title: 'Lease approved',
        body: 'Your lease application for {listing} was approved.',
      },
      rejected: {
        title: 'Lease rejected',
        body: 'Your lease application for {listing} was rejected. Reason: {reason}',
      },
    },
    admin: {
      payment_pending: {
        title: 'Payment awaiting verification',
        body: 'Booking {booking} has a new payment proof pending review.',
      },
      listing_pending: {
        title: 'Listing awaiting approval',
        body: 'New listing "{listing}" is pending review.',
      },
      host_pending: {
        title: 'Host awaiting verification',
        body: '{user} submitted a host application.',
      },
    },
    broadcast: {
      title: 'Announcement',
      body: '{message}',
    },
    system: {
      title: 'System',
      body: '{message}',
      maintenanceSoon: {
        title: 'Scheduled maintenance',
        body: 'MAREFIYAYE will be under maintenance at {time}. Services may be slow.',
      },
    },
  },
};