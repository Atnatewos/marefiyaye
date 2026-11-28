/**
 * Amharic Locale — Validation Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/am/validation.js
 * Scope: field-level validation messages shared by api (Zod) and web (form).
 */
export default {
  validation: {
    required: 'ይህ መስክ መሞላት አለበት።',
    email: {
      required: 'ኢሜይል ያስፈልጋል',
      invalid: 'ትክክለኛ የኢሜይል አድራሻ ያስገቡ።',
      taken: 'ይህ ኢሜይል አስቀድሞ ተመዝግቧል።',
    },
    password: {
      required: 'የይለፍ ቃል ያስፈልጋል',
      tooShort: 'የይለፍ ቃል ቢያንስ {min} ቁምፊዎች ሊኖሩት ይገባል።',
      tooWeak: 'የይለፍ ቃሉ ፊደላትን እና ቁጥሮችን ማካተት አለበት።',
      mismatch: 'የይለፍ ቃላቱ አይመሳሰሉም።',
    },
    phone: {
      invalid: 'ትክክለኛ የኢትዮጵያ ስልክ ቁጥር ያስገቡ (+251…)。',
      taken: 'ይህ የስልክ ቁጥር አስቀድሞ ተመዝግቧል።',
    },
    name: {
      tooShort: 'ስሙ በጣም አጭር ነው።',
      tooLong: 'ስሙ በጣም ረጅም ነው።',
    },
    listing: {
      titleRequired: 'የዝርዝር አርዕስት የግዴታ ነው።',
      titleTooLong: 'አርዕስቱ ከ{max} ፊደላት በታች መሆን አለበት።',
      descriptionRequired: 'መግለጫ የግዴታ ነው።',
      locationRequired: 'ቦታ የግዴታ ነው።',
      ratePositive: 'ዋጋ ከዜሮ በላይ መሆን አለበት።',
      imagesRequired: 'ቢያንስ አንድ ምስል የግዴታ ነው።',
      imagesTooMany: 'ቢበዛ {max} ምስሎችን መስቀል ይችላሉ።',
      bedroomsInvalid: 'የመኝታ ቤቶች ብዛት 1 ወይም ከዚያ በላይ መሆን አለበት።',
      bathroomsInvalid: 'የመታጠቢያ ቤቶች ብዛት 1 ወይም ከዚያ በላይ መሆን አለበት።',
    },
    booking: {
      checkInRequired: 'የመግቢያ ቀን የግዴታ ነው።',
      checkOutRequired: 'የመውጫ ቀን የግዴታ ነው።',
      checkOutAfterCheckIn: 'የመውጫ ቀን ከመግቢያ ቀን በኋላ መሆን አለበት።',
      checkInPast: 'የመግቢያ ቀን ያለፈ ጊዜ ሊሆን አይችልም።',
      guestsPositive: 'የእንግዶች ብዛት ቢያንስ 1 መሆን አለበት።',
      guestsMax: 'ለዚህ ማስታወቂያ ቢበዛ {max} እንግዶች ይፈቀዳሉ።',
    },
    payment: {
      referenceRequired: 'የግብይት መለያ (reference) ቁጥር የግዴታ ነው።',
      referenceTooLong: 'መለያ ቁጥሩ ከ{max} ቁምፊዎች በታች መሆን አለበት።',
      receiptRequired: 'የክፍያ ደረሰኝ ያስፈልጋል።',
    },
    admin: {
      reasonRequired: 'ምክንያት የግዴታ ነው።',
      reasonTooLong: 'ምክንያቱ ከ{max} ቁምፊዎች በታች መሆን አለበት።',
      colorInvalid: 'ትክክለኛ የቀለም ኮድ ያስገቡ (ለምሳሌ #ffffff)።',
      settingRequired: 'እሴት የግዴታ ነው።',
    },
    string: {
      tooShort: 'ቢያንስ {min} ቁምፊዎች መሆን አለበት።',
      tooLong: 'ከ{max} ቁምፊዎች በታች መሆን አለበት።',
    },
    number: {
      invalid: 'ትክክለኛ ቁጥር ያስገቡ።',
      min: 'ቢያንስ {min} መሆን አለበት።',
      max: 'ቢበዛ {max} መሆን አለበት።',
    },
    date: {
      invalid: 'ትክክለኛ ቀን ያስገቡ።',
    },
    select: {
      required: 'እባክዎ አንድ አማራጭ ይምረጡ።',
    },
    file: {
      invalidType: 'የፋይል አይነቱ ተቀባይነት የለውም።',
      tooLarge: 'ፋይሉ ከ{max}MB በታች መሆን አለበት።',
    },
  },
};