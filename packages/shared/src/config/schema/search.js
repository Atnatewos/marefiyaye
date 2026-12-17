/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE — Search Settings Schema
 * Path: packages/shared/src/config/schema/search.js
 *
 * Purpose:
 *   Admin-editable data that drives the search UI. Every filter option the
 *   web client renders is loaded from here through the God Panel settings
 *   table.
 *
 * Shape conventions:
 *   search.regions[]      — { value, label_en, label_am }
 *   search.stay_types[]   — { value, label_en, label_am }
 *   search.sort_options[] — { value, label_en, label_am }
 *   search.neighborhoods[] — { value, label_en, label_am, subtitle_en?, subtitle_am?,
 *                              icon?, tint?, location_code? }
 *
 *   `location_code` on a neighborhood points at a canonical location row
 *   (from the `locations` table). When the user picks a "suggested destination"
 *   in the Where panel, the cascade emits the full ancestor chain from that
 *   code — so "Bole Apartments" populates region=addis_ababa, city=addis_ababa,
 *   subcity=bole.
 *
 *   `icon` is a Lucide icon key (compass, building, mountain, waves, wheat,
 *   landmark, map). `tint` picks the tile background from a small semantic
 *   palette (brand, blue, emerald, amber, purple, neutral). No hex codes.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ── Default data lists ──────────────────────────────────────────────────── */

export const DEFAULT_SEARCH_REGIONS = Object.freeze([
  { value: 'Bole',        label_en: 'Bole',        label_am: 'ቦሌ' },
  { value: 'Kazanchis',   label_en: 'Kazanchis',   label_am: 'ካዛንቺስ' },
  { value: 'Old Airport', label_en: 'Old Airport', label_am: 'የቀድሞ አየር ማረፊያ' },
  { value: 'CMC',         label_en: 'CMC',         label_am: 'ሲኤምሲ' },
  { value: 'Hawassa',     label_en: 'Hawassa',     label_am: 'ሀዋሳ' },
  { value: 'Bishoftu',    label_en: 'Bishoftu',    label_am: 'ቢሾፍቱ' },
]);

export const DEFAULT_SEARCH_SORT_OPTIONS = Object.freeze([
  { value: 'newest',      label_en: 'Newest first',        label_am: 'አዲስ በመጀመሪያ' },
  { value: 'price_asc',   label_en: 'Price: low to high',  label_am: 'ዋጋ፡ ከዝቅተኛ ወደ ከፍተኛ' },
  { value: 'price_desc',  label_en: 'Price: high to low',  label_am: 'ዋጋ፡ ከከፍተኛ ወደ ዝቅተኛ' },
  { value: 'rating_desc', label_en: 'Top rated',           label_am: 'ከፍተኛ ደረጃ' },
]);

/**
 * Suggested destinations shown in the Where panel — the Airbnb-style flat
 * list. `location_code` points to a canonical location row (from the seed
 * migrations 019/020). When a user picks one, the cascade emits the full
 * ancestor chain.
 */
export const DEFAULT_SEARCH_NEIGHBORHOODS = Object.freeze([
  {
    value: 'addis_ababa',
    label_en: 'Addis Ababa',
    label_am: 'አዲስ አበባ',
    subtitle_en: 'Popular urban destination',
    subtitle_am: 'ታዋቂ የከተማ መድረሻ',
    icon: 'building',
    tint: 'brand',
    location_code: 'region:addis_ababa',
  },
  {
    value: 'oromia',
    label_en: 'Oromia',
    label_am: 'ኦሮሚያ',
    subtitle_en: 'Homeland of plenty',
    subtitle_am: 'የብዝበዛ ምድር',
    icon: 'wheat',
    tint: 'amber',
    location_code: 'region:oromia',
  },
  {
    value: 'hawassa',
    label_en: 'Hawassa',
    label_am: 'ሀዋሳ',
    subtitle_en: 'Lakeside escapes',
    subtitle_am: 'የሐይቅ ዳርቻ ማረፊያዎች',
    icon: 'waves',
    tint: 'blue',
    location_code: 'city:hawassa',
  },
  {
    value: 'bishoftu',
    label_en: 'Bishoftu',
    label_am: 'ቢሾፍቱ',
    subtitle_en: 'Weekend crater lakes',
    subtitle_am: 'የሳምንት መጨረሻ የእሳተ ገሞራ ሐይቆች',
    icon: 'mountain',
    tint: 'emerald',
    location_code: 'city:bishoftu',
  },
  {
    value: 'fitche',
    label_en: 'Fitche',
    label_am: 'ፍቼ',
    subtitle_en: 'Oromia highlands',
    subtitle_am: 'የኦሮሚያ ደጋማ አካባቢ',
    icon: 'mountain',
    tint: 'purple',
    location_code: 'city:fitche',
  },
  {
    value: 'adama',
    label_en: 'Adama',
    label_am: 'አዳማ',
    subtitle_en: 'Commercial crossroads',
    subtitle_am: 'የንግድ መስቀለኛ',
    icon: 'building',
    tint: 'brand',
    location_code: 'city:adama',
  },
  {
    value: 'bahir_dar',
    label_en: 'Bahir Dar',
    label_am: 'ባሕር ዳር',
    subtitle_en: 'Lake Tana gateway',
    subtitle_am: 'የጣና ሐይቅ መግቢያ',
    icon: 'waves',
    tint: 'blue',
    location_code: 'city:bahir_dar',
  },
  {
    value: 'gondar',
    label_en: 'Gondar',
    label_am: 'ጎንደር',
    subtitle_en: 'Historic highland city',
    subtitle_am: 'ታሪካዊ ደጋማ ከተማ',
    icon: 'landmark',
    tint: 'amber',
    location_code: 'city:gondar',
  },
  {
    value: 'mekelle',
    label_en: 'Mekelle',
    label_am: 'መቀሌ',
    subtitle_en: 'Tigray capital',
    subtitle_am: 'የትግራይ ዋና ከተማ',
    icon: 'mountain',
    tint: 'emerald',
    location_code: 'city:mekelle',
  },
]);

/* ── Schema ──────────────────────────────────────────────────────────────── */

export default [
  {
    key: 'search.regions',
    type: 'array',
    default: DEFAULT_SEARCH_REGIONS,
    category: 'search',
    label_en: 'Search regions',
    label_am: 'የፍለጋ ክልሎች',
    description: 'Regions shown in the "Where" dropdown.',
    is_public: true,
    validator: (value) =>
      Array.isArray(value) &&
      value.every(
        (r) =>
          r && typeof r.value === 'string' &&
          typeof r.label_en === 'string' &&
          typeof r.label_am === 'string'
      ),
  },
  {
    key: 'search.neighborhoods',
    type: 'array',
    default: DEFAULT_SEARCH_NEIGHBORHOODS,
    category: 'search',
    label_en: 'Suggested destinations',
    label_am: 'የተጠቆሙ መድረሻዎች',
    description:
      'Suggested destinations shown in the "Where" panel. Each entry may carry a location_code (points to a canonical location row) — used to build the full ancestor chain on selection.',
    is_public: true,
    validator: (value) =>
      Array.isArray(value) &&
      value.every(
        (n) =>
          n && typeof n.value === 'string' &&
          typeof n.label_en === 'string' &&
          typeof n.label_am === 'string'
      ),
  },
  {
    key: 'search.stay_types',
    type: 'array',
    default: [
      { value: 'short_term', label_en: 'Short term', label_am: 'አጭር ጊዜ' },
      { value: 'long_term',  label_en: 'Long term',  label_am: 'ረጅም ጊዜ' },
      { value: 'hybrid',     label_en: 'Hybrid',     label_am: 'ሁለቱም' },
    ],
    category: 'search',
    label_en: 'Stay type options',
    label_am: 'የቆይታ ዓይነት አማራጮች',
    description: 'Filter options for listing stay_type. Must match the listings.stay_type CHECK constraint.',
    is_public: true,
    validator: (value) =>
      Array.isArray(value) &&
      value.every(
        (s) =>
          s && ['short_term', 'long_term', 'hybrid'].includes(s.value) &&
          typeof s.label_en === 'string' &&
          typeof s.label_am === 'string'
      ),
  },
  {
    key: 'search.sort_options',
    type: 'array',
    default: DEFAULT_SEARCH_SORT_OPTIONS,
    category: 'search',
    label_en: 'Sort options',
    label_am: 'የደርደር አማራጮች',
    description: 'Sort options shown above the results grid. Must match the API sort whitelist.',
    is_public: true,
    validator: (value) =>
      Array.isArray(value) &&
      value.every(
        (s) =>
          s && ['newest', 'price_asc', 'price_desc', 'rating_desc'].includes(s.value) &&
          typeof s.label_en === 'string' &&
          typeof s.label_am === 'string'
      ),
  },
  {
    key: 'search.max_price',
    type: 'number',
    default: 500000,
    category: 'search',
    label_en: 'Maximum searchable price (ETB)',
    label_am: 'ከፍተኛ የፍለጋ ዋጋ (ብር)',
    description: 'Upper bound for the price range filter.',
    is_public: true,
    validator: (value) => typeof value === 'number' && value > 0 && value <= 10_000_000,
  },
  {
    key: 'search.default_limit',
    type: 'number',
    default: 12,
    category: 'search',
    label_en: 'Results per page (default)',
    label_am: 'ውጤቶች በአንድ ገጽ (ነባሪ)',
    description: 'Default page size for public search.',
    is_public: true,
    validator: (value) => typeof value === 'number' && value >= 1 && value <= 50,
  },
  {
    key: 'search.show_verified_chip',
    type: 'bool',
    default: true,
    category: 'search',
    label_en: 'Show "Verified" quick filter',
    label_am: 'የ"ተረጋገጠ" ፈጣን ማጣሪያ አሳይ',
    is_public: true,
  },
  {
    key: 'search.show_furnished_chip',
    type: 'bool',
    default: true,
    category: 'search',
    label_en: 'Show "Furnished" quick filter',
    label_am: 'የ"የተካረረ" ፈጣን ማጣሪያ አሳይ',
    is_public: true,
  },
  {
    key: 'search.show_wifi_chip',
    type: 'bool',
    default: true,
    category: 'search',
    label_en: 'Show "Wi-Fi" quick filter',
    label_am: 'የ"ዋይፋይ" ፈጣን ማጣሪያ አሳይ',
    is_public: true,
  },
];