/**
 * Tigrinya Locale — Home Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/ti/home.js
 *
 * Note: The `neighborhoods` keys are place names. City names remain
 * in Latin script (Bole, Kazanchis, Hawassa) because they're used as
 * URL query params. Translating them would break search.
 */

export default {
  home: {
    hero: {
      title: 'ናይ ዝኾነ ግዜ ኣብ ኢትዮጵያ ናይ ገዛ ድሌት ርኸብ', // Find homes in Ethiopia for any duration
      subtitle: 'ተደጋጋሚ መዓልታዊ ኪራይ ወይ ነዊሕ ግዜ ኪራይ ብዘይ ደላላ ገዛ', // Flexible daily rentals or long-term lease without broker
    },
    search: {
      where: 'ኣበይ', // WHERE
      type: 'ዓይነት', // TYPE
      budget: 'ዝለዓለ ባጀት (ETB)', // MAX BUDGET (ETB)
      allRegions: 'ኩሉ ክልላት ድሕሪት', // Search all regions
      allTypes: 'ዝኾነ ዓይነት ንብረት', // Any property type
      button: 'ድሕሪት', // Search
    },
    filter: {
      all: 'ኩሎም ገዛታት', // All homes
      verified: 'ተረጋጊጹ', // Verified
      furnished: 'ብሓበሬታ ዝተሰናደ', // Furnished
      wifi: 'ዋይፋይ', // Wifi (borrowed)
      reset: 'ማጻራሪታት ተመለስ', // Reset filters
    },
    results: {
      count: 'ብዝሒ ንብረታት: {count}', // {count} properties
      countOne: '1 ንብረት', // 1 property
    },
    empty: {
      title: 'ምስ ማጻራሪትካ ዝሰማማዕ ንብረት የለን', // No properties match your filter
      subtitle: 'ማጻራሪታት ተመለስ ወይ ካልእ ቦታ ምረጽ', // Try resetting search filters or another location
      cta: 'ማጻራሪታት ተመለስ', // Reset filters
    },
    neighborhoods: {
      bole: 'ቦሌ ኣፓርትመንታት', // Bole Apartments
      kazanchis: 'ካዛንቺስ ስቱዲዮታት', // Kazanchis Studios
      hawassa: 'ሐዋሳ ገምጻዊ ገዛታት', // Hawassa Lakeside
      oldAirport: 'ብሉይ ኣየርፖርት መንበሪ', // Old Airport Residences
      cmc: 'ሲምሲ ናይ ስድራ ኮንዶታት', // CMC Family Condos
      bishoftu: 'ቢሾፍቱ ናይ ሰሙን መወዳእታ ቪላታት', // Bishoftu Weekend Villas
    },
  },
};