/**
 * Tigrinya Locale — Errors Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/ti/errors.js
 *
 * Scope: user-facing error messages, shared between API and web.
 *        These are shown in toasts, inline form errors, and page-level
 *        error states.
 */

export default {
  errors: {
    generic: 'ገለ ጸገም ተፈጢሩ። በጃኻ ደጊምካ ፈትን።', // Something went wrong. Please try again.
    network: 'ናይ መርበብ ጸገም። ምትእስሳርካ ተመልከት።', // Network error. Check your connection.
    timeout: 'ግዜ ሓሊፉ። በጃኻ ደጊምካ ፈትን።', // The request timed out. Please retry.
    unknown: 'ዘይተጠበቐ ጸገም ተፈጢሩ።', // An unexpected error occurred.
    validation: 'በጃኻ ዝተሓላለፉ ሜዳታት ተመልከት።', // Please review the highlighted fields.
    notFound: 'ኣይተረኽበን', // Not found
    forbidden: 'እዚ ንምግባር ፍቓድ የብልካን።', // You do not have permission to do that.
    unauthorized: 'ንምቕጻል ክትኣቱ ኣለካ።', // Please log in to continue.
    conflict: 'እዚ ተግባር ምስ ህላወ ኩነታት ይጋጮ።', // This action conflicts with the current state.
    rateLimited: 'ብዙሕ ፈተናታት። በጃኻ ገለ ግዜ ተጸበ።', // Too many attempts. Please wait.
    auth: {
      invalidCredentials: 'ዘይግቡእ ኢመይል ወይ መሕለፊ ቃል።', // Invalid email or password.
      emailTaken: 'ብዚ ኢመይል ዝተመዝገበ ሒሳብ ኣሎ።', // Account with this email already exists.
      phoneTaken: 'ብዚ ቁጽሪ ተሌፎን ዝተመዝገበ ሒሳብ ኣሎ።', // Account with this phone already exists.
      accountSuspended: 'ሒሳብካ ተገዲፉ። ምስ ደገፍ ተራኸብ።', // Account suspended. Contact support.
      tokenInvalid: 'ግዜኻ ወዲኡ። በጃኻ እንደገና እተው።', // Session no longer valid. Please log in.
      refreshExpired: 'ግዜኻ ሓሊፉ። በጃኻ እንደገና እተው።', // Session expired. Please log in again.
    },
    listing: {
      notFound: 'ዝርዝር ኣይተረኽበን።', // Listing not found.
      notApproved: 'እዚ ዝርዝር ንምዕዳግ ኣይተረኽበን።', // This listing is not available for booking.
      hostInactive: 'እዚ ኣስተናጋዲ ሕጂ ንጡፍ ኣይኮነን።', // This host is currently inactive.
      suspended: 'እዚ ዝርዝር ተገዲፉ።', // This listing has been suspended.
    },
    booking: {
      notFound: 'ትእዛዝ ኣይተረኽበን።', // Booking not found.
      datesInvalid: 'ዝተመርጹ መዓልትታት ቅኑዓት ኣይኮኑን።', // Selected dates are not valid.
      datesInPast: 'መእተዊ መዓልቲ ኣብ ዝሓለፈ ግዜ ክኸውን ኣይክእልን።', // Check-in cannot be in the past.
      tooManyGuests: 'እዚ ዝርዝር ክሳብ ክንድኡ ኣጋይሽ ክቕበል ኣይክእልን።', // This listing cannot host that many guests.
      statusInvalid: 'እዚ ትእዛዝ ኣብዚ ኩነታት ክሕደስ ኣይክእልን።', // This booking cannot be updated in its current state.
    },
    payment: {
      notFound: 'ናይ ክፍሊት መዝገብ ኣይተረኽበን።', // Payment record not found.
      receiptRequired: 'በጃኻ ትረክብ ክፍሊት ጽዓን።', // Please upload a payment receipt.
      receiptTooLarge: 'ትረክብ ክፍሊት ካብ {max}MB ንላዕሊ እዩ።', // Receipt exceeds {max}MB limit.
      receiptInvalidType: 'PNG, JPG, WEBP ጥራይ ተቐባልነት ኣለዎ።', // Only PNG, JPG, WEBP accepted.
      alreadySubmitted: 'እዚ ክፍሊት ቀዲሙ ተላኢኹ።', // This payment has already been submitted.
    },
    upload: {
      failed: 'ምጽዓን ኣይተዓወተን። በጃኻ ደጊምካ ፈትን።', // Upload failed. Please try again.
      tooLarge: 'ፋይል ኣዝዩ ዓቢ እዩ (ክሳብ {max}MB)።', // File too large (max {max}MB).
      invalidType: 'ዓይነት ፋይል ኣይፍቀድን።', // File type is not allowed.
    },
    admin: {
      forbidden: 'ኣማሓዳሪ ጥራይ እዚ ክገብር ይኽእል።', // Only admins can perform this action.
      superAdminOnly: 'ዓቢ ኣማሓዳሪ ጥራይ እዚ ክገብር ይኽእል።', // Only super admins can perform this action.
      cannotImpersonateSelf: 'ንርእስኻ ክትወክል ኣይትኽእልን።', // You cannot impersonate yourself.
      targetNotImpersonable: 'እዚ ሒሳብ ክውከል ኣይክእልን።', // This account cannot be impersonated.
      settingInvalid: 'ንዚ ምምዝጋን ዘይግቡእ ዋጋ።', // Invalid value for this setting.
      settingNotFound: 'ዋህዲ ምምዝጋን ኣይህሉን።', // Setting key does not exist.
    },
    config: {
      missing: 'ኣስፈላጊ ምምዝጋን ስእነት።', // Required configuration is missing.
      invalid: 'ዋጋ ምምዝጋን ዘይግቡእ።', // A configuration value is invalid.
    },
    security: {
      csrfMissing: 'ናይ ድሕንነት ፈተና ኣይተዓወተን። በጃኻ ገጽ ተመልስ።', // Security check failed. Refresh the page.
      invalidOrigin: 'መበገሲ ሕቶ ኣይፍቀድን።', // Request origin is not allowed.
    },
  },
};