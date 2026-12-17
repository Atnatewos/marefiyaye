/**
 * Oromo Locale — Home Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/om/home.js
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
      title: 'Mana jireenyaa Itoophiyaa keessatti yeroo kamiyyuu argadhu',
      subtitle: 'Halkan tokkoo hanga waggaa tokkoo — mirkanaa\'e, kallattii, komishinii malee.',
    },

    /* Search pill chrome — segment labels and placeholders */
    search: {
      where: 'EESSATTI',
      when: 'YEROOMAA',
      who: 'EENYU',
      anywhere: 'Bakka kamiyyuu',
      anyweek: 'Torban kamiyyuu',
      anyduration: 'Yeroo kamiyyuu',
      addguests: 'Keessummoota dabali',
      whereto: 'Eessatti deemuu barbaadda?',
      refine: 'Barbaacha sirreessi',
    },

    /* Filter chrome */
    filter: {
      all: 'Mana jireenyaa hunda',
      filters: 'Filtaroota',
      verified: 'Mirkanaa\'e',
      furnished: 'Meeshaalee qabu',
      wifi: 'WiFi',
      reset: 'Filtaroota irra deebi\'i',
      price: 'Hangii gatii',
      priceMin: 'Gatii gadi aanaa',
      priceMax: 'Gatii ol aanaa',
      stayType: 'Gosa turaa',
      amenities: 'Tajaajiloota',
      apply: 'Bu\'aa agarsiisi',
      clear: 'Hunda haqi',
      sort: 'Tartiiba',
    },

    /* Results chrome */
    results: {
      count: 'Qabeenya {count}',
      countOne: 'Qabeenya 1',
      empty: 'Filtaroota keetiin wal simu hin jiru',
      emptyHint: 'Filtara tokko haquudhaan ykn hangii gatii bal\'isuu dandeessa.',
      reset: 'Filtaroota hunda irra deebi\'i',
      filtersApplied: 'Filtaroota {count} hojiirra oolan',
      filtersAppliedOne: 'Filtara 1 hojiirra oole',
      clearAll: 'Hunda haqi',
    },

    /* Empty state on /stays */
    empty: {
      title: 'Filtaroota keetiin wal simu hin jiru',
      subtitle: 'Filtaroota barbaacha irra deebi\'i ykn bakka bira filadhu.',
      cta: 'Filtaroota irra deebi\'i',
    },

    /* Neighborhoods (used by old code paths, kept for compatibility) */
    neighborhoods: {
      bole: 'Apaartaamentoota Boolee',
      kazanchis: 'Istudiyoo Kaazaanchis',
      hawassa: 'Gamoo Hawaasaa',
      oldAirport: 'Mana Jireenyaa Airooportii Dursee',
      cmc: 'Kondoominiyeemii Maatii CMC',
      bishoftu: 'Viilaa Dhuma Torbanii Bishooftuu',
    },

    /* City rows — Airbnb-style "Popular stays in {city}" */
    cityRow: {
      titlePrefix: 'Jireenya makaa {city} keessatti beekamaa',
      scrollPrev: 'Gara duubaa iskrolii',
      scrollNext: 'Gara fuula duraa iskrolii',
      viewAll: 'Hunda ilaali',
      viewAllCount: 'Galmeewwan {count}',
    },
  },
};