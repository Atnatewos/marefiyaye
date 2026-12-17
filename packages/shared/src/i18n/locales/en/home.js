/**
 * English Locale — Home Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/en/home.js
 *
 * Scope: hero, search bar labels, filter chrome, landing copy, and the new
 * SearchPill chrome (When/Who segment labels, cascade, results actions).
 *
 * Option labels for regions / property types / amenities / sort live in the
 * admin config (`search.*` and `features.*_list`), not here. Option labels
 * for regions / cities / zones / sub-cities / woredas live in the new
 * `locations` namespace.
 */
export default {
  home: {
    hero: {
      title: 'Find homes in Ethiopia for any duration',
      subtitle: 'Flexible daily rentals or long-term lease stays without broker friction.',
    },
    search: {
      /* Legacy search-bar labels — still used by mobile/other entry points */
      where: 'WHERE',
      type: 'TYPE',
      budget: 'MAX BUDGET (ETB)',
      allRegions: 'Search all regions',
      allTypes: 'Any property type',
      button: 'Search',

      /* SearchPill segment labels + placeholders */
      when: 'WHEN',
      who: 'WHO',
      anywhere: 'Anywhere',
      anyweek: 'Any week',
      anyduration: 'Any duration',
      addguests: 'Add guests',
      whereto: 'Where to?',
      refine: 'Refine search',
    },
    filter: {
      /* Filters chrome */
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
    empty: {
      title: 'No properties match your filter',
      subtitle: 'Try resetting search filters or selecting another location.',
      cta: 'Reset Filters',
    },
    neighborhoods: {
      bole: 'Bole Apartments',
      kazanchis: 'Kazanchis Studios',
      hawassa: 'Hawassa Lakeside',
      oldAirport: 'Old Airport Residences',
      cmc: 'CMC Family Condos',
      bishoftu: 'Bishoftu Weekend Villas',
    },
  },
};