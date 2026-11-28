/**
 * English Locale — Bookings Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/en/bookings.js
 *
 * Purpose:
 *   Guest bookings dashboard strings. Note: The `bookings` object here
 *   is merged with the `bookings` object inside `booking.js`. The
 *   flattenObject helper handles the merge safely.
 */
export default {
  bookings: {
    filter: {
      all: 'All',
      pending: 'Pending payment',
      review: 'Under review',
      confirmed: 'Confirmed',
      completed: 'Completed',
      cancelled: 'Cancelled',
    },
    timeline: {
      created: 'Booking created',
      payment: 'Payment submitted',
      confirmed: 'Confirmed by admin',
      completed: 'Stay completed',
    },
    empty: {
      title: 'No bookings yet',
      subtitle: 'Once you book a stay, it will appear here. Start exploring!',
      cta: 'Explore stays',
      filtered: 'No bookings match this filter',
      filteredSubtitle: 'Try a different filter or start a new booking.',
    },
    detail: {
      title: 'Booking details',
      awaitingPayment: 'Awaiting your payment',
      awaitingPaymentDesc: 'Complete the bank transfer and submit your receipt to confirm this booking.',
      awaitingReview: 'Payment submitted — under review',
      awaitingReviewDesc: 'Our team is verifying your receipt. This usually takes a few minutes.',
      viewListing: 'View listing',
      checkIn: 'Check-in',
      checkOut: 'Checkout',
      guests: 'Guests',
      payTitle: 'Complete your payment',
      payDesc: 'Transfer the total to one of our bank accounts and upload your receipt.',
      payCta: 'Complete payment',
    },
  },
};