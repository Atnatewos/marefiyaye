/**
 * Amharic Locale — Bookings Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/am/bookings.js
 *
 * Purpose:
 *   Guest bookings dashboard strings. Note: The `bookings` object here
 *   is merged with the `bookings` object inside `booking.js`. The
 *   flattenObject helper handles the merge safely.
 */
export default {
  bookings: {
    filter: {
      all: 'ሁሉም',
      pending: 'ክፍያ በመጠባበቅ ላይ',
      review: 'በግምገማ ላይ',
      confirmed: 'ተረጋግጧል',
      completed: 'ተጠናቅቋል',
      cancelled: 'ተሰርዟል',
    },
    timeline: {
      created: 'ቦታ ማስያዣ ተፈጥሯል',
      payment: 'ክፍያ ገብቷል',
      confirmed: 'በአስተዳዳሪ ተረጋግጧል',
      completed: 'ቆይታ ተጠናቅቋል',
    },
    empty: {
      title: 'እስካሁን ምንም ቦታ ማስያዣ የለም',
      subtitle: 'ቆይታ ሲያስይዙ እዚህ ይታያል። መፈለግ ይጀምሩ!',
      cta: 'ቆይታዎችን ያስሱ',
      filtered: 'ከዚህ ማጣሪያ ጋር የሚመሳሰል ቦታ ማስያዣ የለም',
      filteredSubtitle: 'ሌላ ማጣሪያ ይሞክሩ ወይም አዲስ ቦታ ማስያዣ ይጀምሩ።',
    },
    detail: {
      title: 'የቦታ ማስያዣ ዝርዝሮች',
      awaitingPayment: 'ክፍያዎን በመጠባበቅ ላይ',
      awaitingPaymentDesc: 'የባንክ ዝውውሩን ያጠናቅቁ እና ይህን ቦታ ማስያዣ ለማረጋገጥ ደረሰኝዎን ያስገቡ።',
      awaitingReview: 'ክፍያ ገብቷል — በግምገማ ላይ',
      awaitingReviewDesc: 'ቡድናችን ደረሰኝዎን በማረጋገጥ ላይ ነው። ይህ አብዛኛውን ጊዜ ጥቂት ደቂቃዎችን ይወስዳል።',
      viewListing: 'ዝርዝሩን ይመልከቱ',
      checkIn: 'መግቢያ',
      checkOut: 'መውጫ',
      guests: 'እንግዶች',
      payTitle: 'ክፍያዎን ያጠናቅቁ',
      payDesc: 'ጠቅላላ መጠኑን ከባንክ ሂሳቦቻችን ወደ አንዱ ያስተላልፉ እና ደረሰኝዎን ይስቀሉ።',
      payCta: 'ክፍያ አጠናቅቅ',
    },
  },
};