/**
 * Tigrinya Locale — Bookings Dashboard Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/ti/bookings.js
 *
 * Scope: the "My Trips" experience — list, filters, timeline, detail page.
 *        What the guest sees AFTER a booking exists.
 */

export default {
  bookings: {
    filter: {
      all: 'ኩሎም', // All
      pending: 'ክፍሊት ይጽበ ኣሎ', // Pending payment
      review: 'ኣብ ትሕቲ ምርግጋጽ', // Under review
      confirmed: 'ተረጋጊጹ', // Confirmed
      completed: 'ተወዲኡ', // Completed
      cancelled: 'ተሰሪዙ', // Cancelled
    },
    timeline: {
      created: 'ትእዛዝ ተፈጢሩ', // Booking created
      payment: 'ክፍሊት ተላኢኹ', // Payment submitted
      confirmed: 'ብኣማሓዳሪ ተረጋጊጹ', // Confirmed by admin
      completed: 'ቆይታ ተወዲኡ', // Stay completed
    },
    empty: {
      title: 'ክሳብ ሕጂ ትእዛዝ የለን', // No bookings yet
      subtitle: 'ሓደ ቆይታ ምስ ኣዘዝካ ኣብዚ ይርአ። ምድህሳስ ጀምር!', // Once you book, it appears here. Start exploring!
      cta: 'መርከቢ ገዛታት', // Explore stays
      filtered: 'ምስዚ ማጻራሪ ዝሰማማዕ ትእዛዝ የለን', // No bookings match this filter
      filteredSubtitle: 'ካልእ ማጻራሪ ፈትን ወይ ሓድሽ ትእዛዝ ጀምር።', // Try another filter or start a new booking.
    },
    detail: {
      title: 'ዝርዝር ትእዛዝ', // Booking details
      awaitingPayment: 'ክፍሊትካ ይጽበ ኣሎ', // Awaiting your payment
      awaitingPaymentDesc: 'ናይ ባንክ ምስጋር ኣብ ምፍጻም ትረክብ ክፍሊት ጽዓን።', // Complete bank transfer and upload receipt
      awaitingReview: 'ክፍሊት ተላኢኹ — ኣብ ትሕቲ ምርግጋጽ', // Payment submitted — under review
      awaitingReviewDesc: 'ጋንታና ትረክብ ክፍሊትካ ይረጋግጽ ኣሎ። ልሙድ ብውሑድ ደቓይቕ ይወስድ።', // Our team is verifying your receipt.
      viewListing: 'ዝርዝር ተመልከት', // View listing
      checkIn: 'መእተዊ', // Check-in
      checkOut: 'መውጽኢ', // Checkout
      guests: 'ኣጋይሽ', // Guests
      payTitle: 'ክፍሊትካ ኣፍጽም', // Complete your payment
      payDesc: 'ጠቕላላ መጠን ናብ ሓደ ናይ ባንክ ሒሳብና ኣስጋርን ትረክብ ክፍሊትን ጽዓን።', // Transfer to our bank account and upload receipt
      payCta: 'ክፍሊት ኣፍጽም', // Complete payment
    },
  },
};