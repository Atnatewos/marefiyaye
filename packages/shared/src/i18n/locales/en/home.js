/**
 * English Locale — Home Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/en/home.js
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
      title: 'Find homes in Ethiopia for any duration',
      subtitle: 'From one night to one year - verified, direct, no broker fees.',
    },

    /* Search pill chrome — segment labels and placeholders */
    search: {
      where: 'WHERE',
      when: 'WHEN',
      who: 'WHO',
      anywhere: 'Anywhere',
      anyweek: 'Any week',
      anyduration: 'Any duration',
      addguests: 'Add guests',
      whereto: 'Where to?',
      refine: 'Refine search',
    },

    /* Filter chrome */
    filter: {
      all: 'All Homes',
      filters: 'Filters',
      verified: 'Verified',
      furnished: 'Furnished',
      wifi: 'Wifi',
      reset: 'Reset Filters',
      price: 'Price range',
      priceMin: 'Min price',
      priceMax: 'Max price',
      stayType: 'Stay type',
      amenities: 'Amenities',
      apply: 'Show results',
      clear: 'Clear all',
      sort: 'Sort',
    },

    /* Results chrome */
    results: {
      count: '{count} properties',
      countOne: '1 property',
      empty: 'No stays match your filters',
      emptyHint: 'Try removing a filter or widening your price range.',
      reset: 'Reset all filters',
      filtersApplied: '{count} filters applied',
      filtersAppliedOne: '1 filter applied',
      clearAll: 'Clear all',
    },

    /* Empty state on /stays */
    empty: {
      title: 'No properties match your filter',
      subtitle: 'Try resetting search filters or selecting another location.',
      cta: 'Reset Filters',
    },

    /* Neighborhoods (used by old code paths, kept for compatibility) */
    neighborhoods: {
      bole: 'Bole Apartments',
      kazanchis: 'Kazanchis Studios',
      hawassa: 'Hawassa Lakeside',
      oldAirport: 'Old Airport Residences',
      cmc: 'CMC Family Condos',
      bishoftu: 'Bishoftu Weekend Villas',
    },

    /* City rows — Airbnb-style "Popular stays in {city}" */
    cityRow: {
      titlePrefix: 'Popular stays in {city}',
      scrollPrev: 'Scroll previous',
      scrollNext: 'Scroll next',
      viewAll: 'View all',
      viewAllCount: '{count} listings',
    },
  },
};