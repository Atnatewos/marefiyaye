/**
 * English Locale — Notifications Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/en/notifications.js
 * Scope: in-app notification titles + bodies (rendered in the user's language).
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
        body: 'Your booking for {listing} was cancelled.',
      },
      completed: {
        title: 'Stay completed',
        body: 'Thank you for staying at {listing}. We would love your review.',
      },
    },
    payment: {
      submitted: {
        title: 'Payment submitted',
        body: 'We received your payment receipt. Our team is verifying it.',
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