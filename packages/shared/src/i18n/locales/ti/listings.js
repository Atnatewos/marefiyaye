/**
 * Tigrinya Locale — Listings Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/ti/listings.js
 *
 * Scope: property cards, detail page, amenities, house rules, and the
 * search cascade + when panel chrome.
 *
 * Mirrors `en/listings.js` — same namespaces, same key structure.
 */
export default {
  listings: {
    card: {
      hybridBadge: 'ዝተሓመረ ገዛ',
      reviews: '({count} ሓሳባት)',
      pricePerNight: '{amount} ETB / ለይቲ',
      pricePerMonth: '{amount} ETB / ወርሒ',
      fromPrice: 'ካብ {amount} ETB',
    },
    detail: {
      reviewsLink: '{count} ሓሳባት',
      verifiedListing: 'ተረጋጊጹ ዝርዝር',
      unverifiedListing: 'ይጽበ ዘሎ ምርግጋጽ',
      hostedBy: 'ምሉእ {type} ብኣስተናጋዲ Marefiyaye ዝሓዘ',
      bedBathFurnished: '{bedrooms} ክፍልታት መድበል • {bathrooms} ክፍልታት ሽቓቕ • {furnished}',
      furnished: 'ብሓበሬታ ዝተሰናደ',
      unfurnished: 'ብዘይ ሓበሬታ',
      about: 'ብዛዕባ እዚ ቦታ',
      amenities: 'እዚ ቦታ እንታይ ይህብ?',
      houseRules: 'ሕግታት ቤትን ምስራዝን',
      flexibleCancellation: 'ተወሳኺ ምስራዝ',
      flexibleCancellationDesc: 'ቅድሚ መእተዊ 24 ሰዓት ኣቐዲምካ ምስራዝ ንሓጺር ግዜ ዝኸውን ምሉእ ተመላሽ ይህብ።',
      bankGuarantee: 'ብቐጥታ ዋሕዲ ባንክ',
      bankGuaranteeDesc: 'ክፍሊት ክሳብ ዝቕበል ብ Marefiyaye ብድሕንነት ይሕዝ።',
    },
    highlight: {
      workspace: 'ብሕታዊ መስርሕን ጀነሬተርን',
      workspaceDesc: 'ቀጻሊ ኤለክትሪክን ፈጣን ፋይበር ኢንተርነትን ንስራሕን ንዕረፍትን።',
      verified: 'ተረጋጊጹ ምርመራ ንብረት',
      verifiedDesc: 'ብናይ Marefiyaye ወኪላት ተመሪሙ። ዘይተረኽበ ናይ ደላላ ክፍሊት የለን።',
    },
    amenity: {
      wifi: 'ፋይበር ፈጣን ዋይፋይ',
      generator: 'ተወሳኺ ጀነሬተር (ቀጻሊ)',
      parking: 'ናጻ መዕረፊ መኪና',
      security: '24/7 ዝተኸፈተ ጥበቃ',
      tv: 'ስማርት ቲቪ ምስ DSTV & Netflix',
      waterTank: 'ቀጻሊ ታንኪ ማይ',
      kitchen: 'ብምሉኡ ዝተሰናደ ክሽን',
      airConditioning: 'ኤርኮንዲሽን',
      washer: 'መሕጸቢ ክዳን',
      elevator: 'ኤለቨተር',
      balcony: 'ብሕታዊ ባልኮን',
      pool: 'መሕለፊ ማይ',
    },
    widget: {
      perNight: '/ ለይቲ',
      perMonth: '/ ወርሒ',
      tabShort: 'መዓልታዊ ቆይታ',
      tabLong: 'ወርሓዊ ኪራይ',
      checkIn: 'መእተዊ',
      checkOut: 'መውጽኢ',
      addDate: 'መዓልቲ ወስኽ',
      guests: 'ኣጋይሽ',
      guestLabel: '1 ኣጋይሽ',
      guestLabelPlural: '{count} ኣጋይሽ',
      reserveCta: 'ኣቐምጥን ብባንክ ክፈልን',
      paymentNote: 'ብቀጥታ ብCBE፣ Telebirr ወይ CBE Birr ትረክብ ክፍሊት።',
      totalAmount: 'ጠቕላላ መጠን',
    },
  },

  /* ── Location cascade chrome ── */
  searchCascade: {
    search: 'ድለ',
    searchRegions: 'ክልል ድለ…',
    searchZones: 'ዞን ድለ…',
    searchCities: 'ከተማ ድለ…',
    searchSubcities: 'ንእሽቶ ከተማ ድለ…',
    searchWoredas: 'ወረዳ ድለ…',
    anyAt: 'ዝኾነ {level}',
    noResults: 'ዝሰማማዕ የለን',
    suggestedDestinations: 'ተጠቐምቲ መዓርፎታት',
    nearby: 'ኣብ ቀረባ',
    nearbySubtitle: 'ኣብ ዙርያኻ ዘሎ ርኸብ',
    regionSubtitle: 'እቲ ክልል ኣስስ',
    searchAnywhereFor: 'ኣብ ዝኾነ ቦታ "{query}" ድለ',
    searchAnywhereSubtitle: 'ምስዚ ቃል ዝሰማማዕ ዝርዝራት ርኸብ',
  },

  /* ── When panel chrome ── */
  searchWhen: {
    duration: 'ግዜ ቆይታ',
  },
};