/**
- English Locale — Home Namespace (Nested Format)
- Path: packages/shared/src/i18n/locales/en/home.js
 *
- Scope: hero (SEO H1), search pill chrome, filter chrome, city row labels.
 *
- Option labels for regions / property types / amenities / sort live in
- the admin config (`search.*` and `features.*_list`), not here. Option
- labels for regions / cities / zones / sub-cities / woredas live in the
- `locations` namespace.
 */
export default {
  home: {
    /* SEO-visible H1 (sr-only on the home page) + hero copy that may be
- reused by other surfaces (announcements, meta tags, etc.) */
    hero: {
      title: 'Turtii kamiiyyuu keessatti Itoophiyaa keessatti manneen argadhaa',
      subtitle: 'Halkan tokkoo hanga waggaa tokkotti - kan mirkanaa’e, kallattii, kaffaltii dallaalaa malee.',
    },

    /* Search pill chrome — segment labels and placeholders */
    search: {
      where: 'EESSATTI',
      when: 'YOOM',
      who: 'EENYU',
      anywhere: 'Bakka kamittuu',
      anyweek: 'Torban kamittuu',
      anyduration: 'Turtii kamiiyyuu',
      addguests: 'Keessummoota dabali',
      whereto: 'Gara eessaa?',
      refine: 'Barbaacha qulqulleessi',
    },

    /* Filter chrome */
    filter: {
      all: 'Manneen Hunda',
      filters: 'Calaltuuwwan',
      verified: 'Kan mirkanaa’e',
      furnished: 'Meeshaa guutuu kan qabu',
      wifi: 'Waayifaayii',
      reset: 'Calaltuuwwan deebisi',
      price: 'Daangaa gatii',
      priceMin: 'Gatii gadi aanaa',
      priceMax: 'Gatii ol aanaa',
      stayType: 'Gosa turtii',
      amenities: 'Tajaajiloota',
      apply: 'Bu’aawwan agarsiisi',
      clear: 'Hunda haqi',
      sort: 'Tartiibessi',
    },

    /* Results chrome */
    results: {
      count: 'Qabeenyaalee {count}',
      countOne: 'Qabeenya 1',
      empty: 'Turtiin calaltuuwwan keessan waliin walsimu hin jiru',
      emptyHint: 'Calaltuu tokko haquu ykn daangaa gatii keessan bal’isuu yaalaa.',
      reset: 'Calaltuuwwan hunda deebisi',
      filtersApplied: 'Calaltuuwwan {count} hojiirra oolaniiru',
      filtersAppliedOne: 'Calaltuun 1 hojiirra ooleera',
      clearAll: 'Hunda haqi',
    },

    /* Empty state on /stays */
    empty: {
      title: 'Qabeenyi calaltuu keessan waliin walsimu hin jiru',
      subtitle: 'Calaltuuwwan barbaachaa deebisuu ykn bakka biraa filachuu yaalaa.',
      cta: 'Calaltuuwwan deebisi',
    },

    /* Neighborhoods (used by old code paths, kept for compatibility) */
    neighborhoods: {
      bole: 'Apaartamaa Boolee',
      kazanchis: 'Istuudiyoo Kaazaanchiis',
      hawassa: 'Qarqara Haroo Hawaasaa',
      oldAirport: 'Manneen Jireenyaa Oold Eerpoort',
      cmc: 'Koondominiyeemii Maatii CMC',
      bishoftu: 'Viilaa Dhuma Torbanii Bishooftuu',
    },

    /* City rows — Airbnb-style "Popular stays in {city}" */
    cityRow: {
      titlePrefix: 'Turtiiwwan beekamoo {city} keessatti',
      scrollPrev: 'Gara isa duraatti sochoosi',
      scrollNext: 'Gara isa itti aanutti sochoosi',
      viewAll: 'Hunda ilaali',
      viewAllCount: 'Tarreeffamoota {count}',
    },
  },
};