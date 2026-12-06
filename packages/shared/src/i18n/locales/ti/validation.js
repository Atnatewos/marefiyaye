/**
 * Tigrinya Locale — Validation Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/ti/validation.js
 *
 * Scope: field-level validation messages shared by api (Zod) and web
 *        (form). These appear inline under inputs.
 */

export default {
  validation: {
    required: 'እዚ ሜዳ የድሊ።', // This field is required.
    email: {
      required: 'ኢመይል የድሊ።', // Email is required.
      invalid: 'ቅኑዕ ኢመይል ኣእቱ።', // Enter a valid email address.
      taken: 'እዚ ኢመይል ቀዲሙ ተመዝጊቡ።', // This email is already registered.
    },
    password: {
      required: 'መሕለፊ ቃል የድሊ።', // Password is required.
      tooShort: 'መሕለፊ ቃል እንተወሓደ {min} ፊደላት ክኸውን ኣለዎ።', // Password must be at least {min} characters.
      tooWeak: 'መሕለፊ ቃል ፊደላትን ቁጽርታትን ክህልዎ ኣለዎ።', // Password must include letters and numbers.
      mismatch: 'መሕለፊ ቃላት ኣይሰማምዑን።', // Passwords do not match.
    },
    phone: {
      invalid: 'ቅኑዕ ናይ ኢትዮጵያ ቁጽሪ ተሌፎን ኣእቱ (+251…)።', // Enter a valid Ethiopian phone (+251…).
      taken: 'እዚ ቁጽሪ ተሌፎን ቀዲሙ ተመዝጊቡ።', // This phone number is already registered.
    },
    name: {
      tooShort: 'ስም ኣዝዩ ሓጺር እዩ።', // Name is too short.
      tooLong: 'ስም ኣዝዩ ነዊሕ እዩ።', // Name is too long.
    },
    listing: {
      titleRequired: 'ኣርእስቲ ዝርዝር የድሊ።', // Listing title is required.
      titleTooLong: 'ኣርእስቲ ትሕቲ {max} ፊደላት ክኸውን ኣለዎ።', // Title must be under {max} characters.
      descriptionRequired: 'መግለጺ የድሊ።', // Description is required.
      locationRequired: 'ቦታ የድሊ።', // Location is required.
      ratePositive: 'ክፍሊት ካብ ዜሮ ንላዕሊ ክኸውን ኣለዎ።', // Rate must be greater than zero.
      imagesRequired: 'እንተወሓደ ሓደ ምስሊ የድሊ።', // At least one image is required.
      imagesTooMany: 'ክሳብ {max} ምስልታት ጥራይ ክትጽዕን ትኽእል።', // You can upload up to {max} images.
      bedroomsInvalid: 'ቁጽሪ ክፍልታት መድበል 1 ወይ ንላዕሊ ክኸውን ኣለዎ።', // Bedrooms must be 1 or more.
      bathroomsInvalid: 'ቁጽሪ ክፍልታት ሽቓቕ 1 ወይ ንላዕሊ ክኸውን ኣለዎ።', // Bathrooms must be 1 or more.
    },
    booking: {
      checkInRequired: 'መእተዊ መዓልቲ የድሊ።', // Check-in date is required.
      checkOutRequired: 'መውጽኢ መዓልቲ የድሊ።', // Checkout date is required.
      checkOutAfterCheckIn: 'መውጽኢ ድሕሪ መእተዊ ክኸውን ኣለዎ።', // Checkout must be after check-in.
      checkInPast: 'መእተዊ ኣብ ዝሓለፈ ግዜ ክኸውን ኣይክእልን።', // Check-in cannot be in the past.
      guestsPositive: 'ቁጽሪ ኣጋይሽ እንተወሓደ 1 ክኸውን ኣለዎ።', // Number of guests must be at least 1.
      guestsMax: 'ክሳብ {max} ኣጋይሽ ጥራይ ንዚ ዝርዝር ይፍቀድ።', // Up to {max} guests allowed for this listing.
    },
    payment: {
      referenceRequired: 'ቁጽሪ ምልክት ክፍሊት የድሊ።', // Transaction reference is required.
      referenceTooLong: 'ቁጽሪ ምልክት ትሕቲ {max} ፊደላት ክኸውን ኣለዎ።', // Reference must be under {max} characters.
      receiptRequired: 'ትረክብ ክፍሊት የድሊ።', // Payment receipt is required.
    },
    admin: {
      reasonRequired: 'ምኽንያት የድሊ።', // A reason is required.
      reasonTooLong: 'ምኽንያት ትሕቲ {max} ፊደላት ክኸውን ኣለዎ።', // Reason must be under {max} characters.
      colorInvalid: 'ቅኑዕ ኮድ ሕብሪ ኣእቱ (ኣብነት: #ffffff)።', // Enter a valid color code (e.g. #ffffff).
      settingRequired: 'ዋጋ የድሊ።', // Value is required.
    },
    string: {
      tooShort: 'እንተወሓደ {min} ፊደላት ክኸውን ኣለዎ።', // Must be at least {min} characters.
      tooLong: 'ትሕቲ {max} ፊደላት ክኸውን ኣለዎ።', // Must be under {max} characters.
    },
    number: {
      invalid: 'ቅኑዕ ቁጽሪ ኣእቱ።', // Enter a valid number.
      min: 'እንተወሓደ {min} ክኸውን ኣለዎ።', // Must be at least {min}.
      max: 'ብዝበዝሐ {max} ክኸውን ኣለዎ።', // Must be at most {max}.
    },
    date: {
      invalid: 'ቅኑዕ መዓልቲ ኣእቱ።', // Enter a valid date.
    },
    select: {
      required: 'በጃኻ ሓደ ኣማራጺ ምረጽ።', // Please choose an option.
    },
    file: {
      invalidType: 'ዓይነት ፋይል ኣይፍቀድን።', // File type is not allowed.
      tooLarge: 'ፋይል ትሕቲ {max}MB ክኸውን ኣለዎ።', // File must be under {max}MB.
    },
  },
};