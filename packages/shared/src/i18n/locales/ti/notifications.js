/**
 * Tigrinya Locale — Notifications Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/ti/notifications.js
 *
 * Scope: in-app notification titles + bodies. Rendered in the user's
 *        preferred language. Interpolated values are preserved as-is.
 */

export default {
  notifications: {
    booking: {
      created: {
        title: 'ትእዛዝ ተቐቢሉ', // Booking received
        body: 'ናይ {listing} ትእዛዝካ ተፈጢሩ። በጃኻ ክፍሊት ኣፍጽም።', // Your booking for {listing} has been created. Please complete payment.
      },
      confirmed: {
        title: 'ትእዛዝ ተረጋጊጹ', // Booking confirmed
        body: 'ኣብ {listing} ቆይታኻ ተረጋጊጹ። ጽቡቕ ጉዕዞ!', // Your stay at {listing} is confirmed. Have a great trip!
      },
      cancelled: {
        title: 'ትእዛዝ ተሰሪዙ', // Booking cancelled
        body: 'ናይ {listing} ትእዛዝካ ተሰሪዙ።', // Your booking for {listing} was cancelled.
      },
      completed: {
        title: 'ቆይታ ተወዲኡ', // Stay completed
        body: 'ኣብ {listing} ስለ ዝተቐመጥካ ነመስግን። ሓሳብካ ንደሊ።', // Thank you for staying at {listing}. We would love your review.
      },
    },
    payment: {
      submitted: {
        title: 'ክፍሊት ተላኢኹ', // Payment submitted
        body: 'ትረክብ ክፍሊትካ ተቐቢልና። ጋንታና ይረጋግጽ ኣሎ።', // We received your receipt. Our team is verifying it.
      },
      verified: {
        title: 'ክፍሊት ተረጋጊጹ', // Payment verified
        body: 'ናይ {amount} ETB ክፍሊትካ ተረጋጊጹ። ትእዛዝ ተረጋጊጹ።', // Your payment of {amount} ETB has been verified. Booking is confirmed.
      },
      rejected: {
        title: 'ክፍሊት ተነጺጉ', // Payment rejected
        body: 'ክፍሊትካ ክረጋገጽ ኣይተኻእለን። ምኽንያት: {reason}', // Your payment could not be verified. Reason: {reason}
      },
    },
    listing: {
      approved: {
        title: 'ዝርዝር ተፈቒዱ', // Listing approved
        body: 'ዝርዝርካ "{listing}" ሕጂ ኣብ Marefiyaye ተራእዩ ኣሎ።', // Your listing "{listing}" is now live on Marefiyaye.
      },
      rejected: {
        title: 'ዝርዝር ተነጺጉ', // Listing rejected
        body: 'ዝርዝርካ "{listing}" ተነጺጉ። ምኽንያት: {reason}', // Your listing "{listing}" was rejected. Reason: {reason}
      },
    },
    host: {
      verified: {
        title: 'ኣስተናጋዲ ተረጋጊጹ', // Host verified
        body: 'ሒሳብ ኣስተናጋዲኻ ተረጋጊጹ። ንብረት ምምዝጋን ክትጅምር ትኽእል።', // Your host account is verified. You can start listing.
      },
      rejected: {
        title: 'ምርግጋጽ ኣስተናጋዲ ተነጺጉ', // Host verification rejected
        body: 'ምርግጋጽ ኣስተናጋዲኻ ተነጺጉ። ምኽንያት: {reason}', // Your host verification was rejected. Reason: {reason}
      },
    },
    broadcast: {
      title: 'ምልክት', // Announcement
      body: '{message}', // {message}
    },
    system: {
      title: 'ስርዓት', // System
      body: '{message}', // {message}
      maintenanceSoon: {
        title: 'ዝተመደበ ጥገና', // Scheduled maintenance
        body: 'Marefiyaye ኣብ {time} ጥገና ክኖሮ እዩ። ኣገልግሎታት ቀልጢፎም ክኾኑ ይኽእሉ።', // Marefiyaye under maintenance at {time}. Services may be slow.
      },
    },
  },
};