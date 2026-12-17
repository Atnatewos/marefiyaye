/**
 * Tigrinya Locale — Home Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/ti/home.js
 *
 * Scope: hero (SEO H1), search pill chrome, filter chrome, city row labels.
 *
 * Option labels for regions / property types / amenities / sort live in
 * the admin config (`search.*` and `features.*_list`), not here. Option
 * labels for regions / cities / zones / sub-cities / woredas live in the
 * `locations` namespace.
 */
export default {
  home: {
    /* SEO-visible H1 (sr-only on the home page) + hero copy that may be
     * reused by other surfaces (announcements, meta tags, etc.) */
    hero: {
      title: 'ኣብ ኢትዮጵያ ንዝኾነ ግዜ መሕደሪ ረኽበሉ',
      subtitle: 'ካብ ሓደ ለይቲ ክሳብ ሓደ ዓመት — ዝተረጋገጸ፣ ቀጥታ፣ ከይደላላ ክፍሊት።',
    },

    /* Search pill chrome — segment labels and placeholders */
    search: {
      where: 'ኣበይ',
      when: 'መዓስ',
      who: 'መን',
      anywhere: 'ዝኾነ ቦታ',
      anyweek: 'ዝኾነ ሰሙን',
      anyduration: 'ዝኾነ ግዜ ቆይታ',
      addguests: 'ኣጋይሽ ወስኽ',
      whereto: 'ኣበይ ክትከይድ ትደሊ?',
      refine: 'ድሌት ኣስተካክል',
    },

    /* Filter chrome */
    filter: {
      all: 'ኩሎም ቤታት',
      filters: 'መጻረዪታት',
      verified: 'ዝተረጋገጸ',
      furnished: 'ብኣቕሑ ዝተዳለወ',
      wifi: 'WiFi',
      reset: 'መጻረዪታት እንደገና ጀምር',
      price: 'ህዳሴ ዋጋ',
      priceMin: 'ትሑት ዋጋ',
      priceMax: 'ልዑል ዋጋ',
      stayType: 'ዓይነት ቆይታ',
      amenities: 'ኣገልግሎታት',
      apply: 'ውጽኢት ኣርእይ',
      clear: 'ኩሉ ኣጽርይ',
      sort: 'ምድርዳር',
    },

    /* Results chrome */
    results: {
      count: '{count} ንብረታት',
      countOne: '1 ንብረት',
      empty: 'ምስ መጻረዪታትካ ዝሰማማዕ የለን',
      emptyHint: 'ሓደ መጻረዪ ኣወግድ ወይ ህዳሴ ዋጋ ኣስፍሕ።',
      reset: 'ኩሎም መጻረዪታት እንደገና ጀምር',
      filtersApplied: '{count} መጻረዪታት ተግቢሮም',
      filtersAppliedOne: '1 መጻረዪ ተግቢሩ',
      clearAll: 'ኩሉ ኣጽርይ',
    },

    /* Empty state on /stays */
    empty: {
      title: 'ምስ መጻረዪታትካ ዝሰማማዕ የለን',
      subtitle: 'መጻረዪታት እንደገና ጀምር ወይ ካልእ ቦታ ምረጽ።',
      cta: 'መጻረዪታት እንደገና ጀምር',
    },

    /* Neighborhoods (used by old code paths, kept for compatibility) */
    neighborhoods: {
      bole: 'ኣፓርታማታት ቦሌ',
      kazanchis: 'ስቱዲዮታት ካዛንቺስ',
      hawassa: 'ጥቓ ቀላይ ሀዋሳ',
      oldAirport: 'መንበሪ ናይ ቀደም መዕረፊ ነፈርቲ',
      cmc: 'ኮንዶሚኒየማት ስድራቤት CMC',
      bishoftu: 'ቪላታት መወዳእታ ሰሙን ቢሾፍቱ',
    },

    /* City rows — Airbnb-style "Popular stays in {city}" */
    cityRow: {
      titlePrefix: 'ተፈተውቲ መሕደሪታት ኣብ {city}',
      scrollPrev: 'ንድሕሪት ኣስንዕ',
      scrollNext: 'ንቕድሚት ኣስንዕ',
      viewAll: 'ኩሉ ርአ',
      viewAllCount: '{count} ዝርዝራት',
    },
  },
};