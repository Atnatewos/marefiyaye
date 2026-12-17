/**
 * Amharic Locale — Home Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/am/home.js
 *
 * Scope: hero, search bar labels, filter chrome, landing copy, and the new
 * SearchPill chrome (When/Who segment labels, cascade, results actions).
 *
 * Amharic translations cover the chrome. Native review of the newest
 * segment labels is welcome — the keys are aligned with the English file.
 */
export default {
  home: {
    hero: {
      title: 'በኢትዮጵያ ውስጥ ለማንኛውም ጊዜ ቆይታ የሚሆኑ ቤቶችን ያግኙ',
      subtitle: 'ያለ ደላላ ጣልቃ ገብነት ለአጭር ወይም ለረጅም ጊዜ የሚሆኑ ቤቶችን እና ማረፊያዎችን ይከራዩ።',
    },
    search: {
      /* Legacy search-bar labels */
      where: 'የት',
      type: 'አይነት',
      budget: 'ከፍተኛ በጀት (ብር)',
      allRegions: 'በሁሉም ክልሎች ይፈልጉ',
      allTypes: 'ማንኛውም የንብረት አይነት',
      button: 'ፈልግ',

      /* SearchPill segment labels + placeholders */
      when: 'መቼ',
      who: 'ማን',
      anywhere: 'የትኛውም ቦታ',
      anyweek: 'ማንኛውም ሳምንት',
      anyduration: 'ማንኛውም ቆይታ',
      addguests: 'እንግዶች ጨምር',
      whereto: 'የት መሄድ ይፈልጋሉ?',
      refine: 'ፍለጋ አስተካክል',
    },
    filter: {
      all: 'ሁሉም ቤቶች',
      filters: 'ማጣሪያዎች',
      verified: 'የተረጋገጠ',
      furnished: 'የተካረረ',
      wifi: 'ዋይፋይ',
      reset: 'ማጣሪያዎችን እንደገና ያስጀምሩ',
      price: 'የዋጋ ክልል',
      priceMin: 'ዝቅተኛ ዋጋ',
      priceMax: 'ከፍተኛ ዋጋ',
      stayType: 'የቆይታ ዓይነት',
      amenities: 'አገልግሎቶች',
      apply: 'ውጤቶችን አሳይ',
      clear: 'ሁሉንም አጽዳ',
      sort: 'ደርድር',
    },
    results: {
      count: '{count} ንብረቶች',
      countOne: '1 ንብረት',
      empty: 'ከማጣሪያዎችዎ ጋር የሚዛመድ ማረፊያ አልተገኘም',
      emptyHint: 'አንድ ማጣሪያ ያስወግዱ ወይም የዋጋ ክልልዎን ያስፉ።',
      reset: 'ሁሉንም ማጣሪያዎች ዳግም አስጀምር',
      filtersApplied: '{count} ማጣሪያዎች ተተግብረዋል',
      filtersAppliedOne: '1 ማጣሪያ ተተግብሯል',
      clearAll: 'ሁሉንም አጥፋ',
    },
    empty: {
      title: 'ከማጣሪያዎ ጋር የሚመሳሰል ማረፊያ የለም',
      subtitle: 'የፍለጋ ማጣሪያዎችን እንደገና ማስጀመር ወይም ሌላ ቦታ መምረጥ ይሞክሩ።',
      cta: 'ማጣሪያዎችን እንደገና አስጀምር',
    },
    neighborhoods: {
      bole: 'የቦሌ አፓርታማዎች',
      kazanchis: 'የካዛንቺስ ስቱዲዮዎች',
      hawassa: 'የሃዋሳ ሐይቅ ዳርቻ',
      oldAirport: 'የአሮጌ አየር ማረፊያ መኖሪያዎች',
      cmc: 'የCMC የቤተሰብ ኮንዶሚኒየሞች',
      bishoftu: 'የቢሾፍቱ የሳምንት መጨረሻ ቪላዎች',
    },
  },
};