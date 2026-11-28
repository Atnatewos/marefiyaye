/**
 * Amharic Locale — Notifications Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/am/notifications.js
 * Scope: in-app notification titles + bodies (rendered in the user's language).
 */
export default {
  notifications: {
    booking: {
      created: {
        title: 'ቦታ ማስያዣ ተቀብለናል',
        body: 'ለ{listing} ያደረጉት ቦታ ማስያዣ ተመዝግቧል። እባክዎ ክፍያውን ያጠናቅቁ።',
      },
      confirmed: {
        title: 'ቦታ ማስያዣ ተረጋግጧል',
        body: 'በ{listing} የሚያደርጉት ቆይታ ተረጋግጧል። መልካም ጉዞ!',
      },
      cancelled: {
        title: 'ቦታ ማስያዣ ተሰርዟል',
        body: 'ለ{listing} ያደረጉት ቦታ ማስያዣ ተሰርዟል።',
      },
      completed: {
        title: 'ቆይታ ተጠናቅቋል',
        body: 'በ{listing} ስላደረጉት ቆይታ እናመሰግናለን። አስተያየትዎን (review) ቢሰጡን ደስተኞች እንሆናለን።',
      },
    },
    payment: {
      submitted: {
        title: 'ክፍያ ገብቷል',
        body: 'የክፍያ ደረሰኝዎን ተቀብለናል። ቡድናችን በማረጋገጥ ላይ ነው።',
      },
      verified: {
        title: 'ክፍያ ተረጋግጧል',
        body: 'የ{amount} ብር ክፍያዎ ተረጋግጧል። ቦታ ማስያዣዎ ተረጋግጧል።',
      },
      rejected: {
        title: 'ክፍያዎ ውድቅ ሆኗል',
        body: 'ክፍያዎን ማረጋገጥ አልተቻለም። ምክንያት፦ {reason}',
      },
    },
    listing: {
      approved: {
        title: 'ማስታወቂያ (Listing) ጸድቋል',
        body: 'የእርስዎ ዝርዝር "{listing}" አሁን በMAREFIYAYE ላይ በቀጥታ ይገኛል።',
      },
      rejected: {
        title: 'ዝርዝር ተወግዟል',
        body: 'የእርስዎ ዝርዝር "{listing}" ተወግዟል። ምክንያት፦ {reason}',
      },
    },
    host: {
      verified: {
        title: 'አስተናጋጅ (Host) ተረጋግጧል',
        body: 'አስተናጋጅ መለያዎ ተረጋግጧል። አሁን ንብረቶችን መዘርዘር (ማስታወቂያ ማውጣት) መጀመር ይችላሉ።',
      },
      rejected: {
        title: 'የአስተናጋጅ ማረጋገጫ ውድቅ ሆኗል',
        body: 'የአስተናጋጅነት ማረጋገጫዎ ውድቅ ሆኗል። ምክንያት፦ {reason}',
      },
    },
    broadcast: {
      title: 'ማስታወቂያ',
      body: '{message}',
    },
    system: {
      title: 'ስርዓት',
      body: '{message}',
      maintenanceSoon: {
        title: 'የታቀደ ጥገና',
        body: 'MAREFIYAYE በ{time} ላይ በጥገና ላይ ይሆናል። በዚህ ወቅት አገልግሎቶች ቀርፋፋ ሊሆኑ ይችላሉ። እባክዎን ትንሽ ይታገሱን🙏',
      },
    },
  },
};