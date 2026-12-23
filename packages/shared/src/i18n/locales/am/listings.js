/**
 * Amharic Locale — Listings Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/am/listings.js
 *
 * Mirrors the key structure of `en/listings.js` — every key present so
 * runtime lookups never fall back to the raw key string.
 */

export default {
  listings: {
    card: {
      hybridBadge: 'የተቀናጀ ማረፊያ',
      reviews: '({count} ግምገማዎች)',
      pricePerNight: '{amount} ብር / ሌሊት',
      pricePerMonth: '{amount} ብር / ወር',
      fromPrice: 'ከ{amount} ብር ጀምሮ',
    },
    detail: {
      reviewsLink: '{count} ግምገማዎች',
      verifiedListing: 'የተረጋገጠ ዝርዝር',
      unverifiedListing: 'ማረጋገጫ በመጠባበቅ ላይ',
      hostedBy: 'ሙሉ {type} በMAREFIYAYE አስተናጋጅ የሚያስተናግደው',
      bedBathFurnished: '{bedrooms} መኝታ ቤቶች • {bathrooms} የመታጠቢያ ቤቶች • {furnished}',
      furnished: 'የቤት ዕቃዎች የተሟሉለት',
      unfurnished: 'የቤት ዕቃዎች ያልተሟሉለት',
      about: 'ስለዚህ ቦታ',
      amenities: 'ይህ ቦታ ምን ያቀርባል',
      houseRules: 'የቤት ደንቦች እና ስረዛ',
      flexibleCancellation: 'ተለዋዋጭ ስረዛ',
      flexibleCancellationDesc: 'ለአጭር ጊዜ ቆይታዎች ሙሉ ተመላሽ ለማግኘት ከመግቢያ እስከ 24 ሰዓት በፊት ይሰርዙ።',
      bankGuarantee: 'ቀጥተኛ የባንክ ዋስትና',
      bankGuaranteeDesc: 'ገንዘብ በተሳካ መግቢያ እስኪፈጸም ድረስ በMAREFIYAYE ደህንነቱ ተጠብቆ ይቆያል።',
      propertyType: 'የንብረት ዓይነት',
      bookingModelWhole: 'ሙሉ ንብረት',
      bookingModelPerUnit: 'በክፍል (ክፍሎች)',
      roomsComingSoon: 'የክፍል ምርጫ በቅርቡ ይመጣል',
      chooseRoom: 'ክፍልዎን ይምረጡ',
      chooseRoomHint: '{count} ክፍሎች ይገኛሉ',
      roomSelected: 'ተመርጧል',

      /* Option 4 — Grouped Accordion keys */
      noCategory: 'ክፍሎች',
      categoryStandard: 'መደበኛ',
      categoryDeluxe: 'ዴሉክስ',
      categorySuite: 'ስዊት',
      categoryPremium: 'ፕሪሚየም',
      categoryOther: 'ሌላ',
      roomsAvailable: '{count} ክፍሎች ይገኛሉ',
      roomsAvailableOne: '1 ክፍል ይገኛል',
      fromPrice: 'ከ{amount} ብር ጀምሮ',
      collapseSection: 'ሰብስብ',
      expandSection: 'ክፈት',

      /* Mobile booking bar + sheet */
      mobileBookingBar: 'ቦታ ማስያዝ',
      chooseRoomFirst: 'መጀመሪያ ክፍል ይምረጡ',
      selectDates: 'ቀኖችን ይምረጡ',
      selectRoom: 'ክፍል ይምረጡ',
      reserve: 'ቦታ ያስይዙ',
      bookingSheetTitle: 'ቆይታዎን ያስይዙ',
      bookingSheetClose: 'ዝጋ',

      /* Stay summary card */
      yourRoom: 'የእርስዎ ክፍል',
      changeRoom: 'ክፍል ይቀይሩ',
      changeRoomHint: 'ለመቀየር ይንኩ',
      pickRoomFirst: 'ከማስያዝ በፊት ክፍል ይምረጡ',
      entireProperty: 'ሙሉ ንብረት',
    },
    highlight: {
      workspace: 'የተዘጋጀ የስራ ቦታ እና የጄኔሬተር ድጋፍ',
      workspaceDesc: 'ለስራ ወይም ለመዝናኛ ያልተቋረጠ ኤሌክትሪክ እና ከፍተኛ ፍጥነት ያለው የፋይበር ኢንተርኔት።',
      verified: 'የተረጋገጠ የንብረት ምርመራ',
      verifiedDesc: 'በMAREFIYAYE የመስክ ወኪሎች ተመርምሯል። የተደበቀ የደላላ ኮሚሽን የለም።',
    },
    amenity: {
      wifi: 'የፋይበር ከፍተኛ ፍጥነት ያለው ዋይፋይ',
      generator: 'መጠባበቂያ ጀነሬተር (ራስ-ሰር)',
      parking: 'ነጻ በግቢው ውስጥ የመኪና ማቆሚያ',
      security: '24/7 በጥበቃ የሚጠበቅ',
      tv: 'ስማርት ቲቪ (ከDSTV እና Netflix ጋር)',
      waterTank: 'የውሃ ማጠራቀሚያ (ቋሚ የውሃ አቅርቦት)',
      kitchen: 'ሙሉ በሙሉ የተሟላ ወጥ ቤት',
      airConditioning: 'አየር ማቀዝቀዣ',
      washer: 'የልብስ ማጠቢያ ማሽን',
      elevator: 'ሊፍት (አሳንሰር)',
      balcony: 'የግል በረንዳ',
      pool: 'የመዋኛ ገንዳ',
    },
    widget: {
      perNight: '/ ሌሊት',
      perMonth: '/ ወር',
      tabShort: 'የቀን ቆይታ',
      tabLong: 'የወር ውል',
      checkIn: 'መግቢያ',
      checkOut: 'መውጫ',
      addDate: 'ቀን ጨምር',
      guests: 'እንግዶች',
      guestLabel: '1 እንግዳ',
      guestLabelPlural: '{count} እንግዶች',
      reserveCta: 'ቦታ ለማስያዝ በባንክ ያስተላልፉ',
      paymentNote: 'በCBE፣ Telebirr ወይም CBE Birr አማካኝነት በቀጥታ ክፍያ ይፈጽሙ (የክፍያ ማረጋገጫ ደረሰኝ ያስፈልጋል)።',
      totalAmount: 'ጠቅላላ ዋጋ',
    },
    /**
     * Fallback labels for property types — mirrors `en/listings.js`.
     * Primary source of truth is `features.property_types_list` in config.
     */
    type: {
      'Apartment':         'አፓርታማ',
      'Villa':             'ቪላ',
      'Condo':             'ኮንዶሚኒየም',
      'Studio':            'ስቱዲዮ',
      'Townhouse':         'ታውንሃውስ',
      'Bungalow':          'ባንጋሎው',
      'Cottage':           'ኮቴጅ',
      'Cabin':             'ካቢን',
      'Penthouse':         'ፔንትሃውስ',
      'Loft':              'ሎፍት',
      'Farmhouse':         'የእርሻ ቤት',
      'Chalet':            'ሻሌት',
      'Traditional House': 'ባህላዊ ቤት',
      'Tukul':             'ጎጆ',
      'Gojjo':             'ጎጆ',
      'Office Space':      'የቢሮ ቦታ',
      'Shop':              'ሱቅ / የችርቻሮ',
      'Warehouse':         'መጋዘን',
      'Co-working Space':  'የጋራ የስራ ቦታ',
      'Hotel':             'ሆቴል',
      'Motel':             'ሞቴል',
      'Resort':            'ሪዞርት',
      'Lodge':             'ሎጅ',
      'Pension':           'ፔንሽን',
      'Hostel':            'ሆስቴል',
      'Guest House':       'እንግዳ ማረፊያ',
      'Bed & Breakfast':   'አልጋ እና ቁርስ',
    },
  },

  /* ── Location cascade chrome ── */
  searchCascade: {
    search: 'ፈልግ',
    searchRegions: 'ክልሎችን ይፈልጉ…',
    searchZones: 'ዞኖችን ይፈልጉ…',
    searchCities: 'ከተሞችን ይፈልጉ…',
    searchSubcities: 'ንዑስ ከተሞችን ይፈልጉ…',
    searchWoredas: 'ወረዳዎችን ይፈልጉ…',
    anyAt: 'በ{level} ውስጥ ማንኛውም',
    noResults: 'ምንም አልተገኘም',
    suggestedDestinations: 'የተጠቆሙ መድረሻዎች',
    nearby: 'በአቅራቢያ',
    nearbySubtitle: 'በዙሪያዎ ያለውን ያግኙ',
    regionSubtitle: 'ክልሉን ያስሱ',
    searchAnywhereFor: 'በ"{query}" የሚገኙ ማንኛውንም ስፍራ ይፈልጉ',
    searchAnywhereSubtitle: 'በዚህ ቁልፍ ቃል የሚገኙ ዝርዝሮችን ያግኙ',
  },

  /* ── When panel chrome ── */
  searchWhen: {
    duration: 'የቆይታ ጊዜ',
  },
};