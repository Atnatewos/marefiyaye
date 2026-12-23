/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE — Feature Flags & Configurable Lists
 * Path: packages/shared/src/config/schema/features.js
 *
 * Purpose:
 *   Boolean feature toggles AND the admin-editable data lists that drive
 *   UI options (amenities, property types). Both categories live here so
 *   the God Panel can group them under "Features" in a single screen.
 *
 *   Lists are stored as arrays of objects so each item carries its own
 *   English + Amharic labels and an optional icon key. Admins can extend
 *   the list without a code change.
 *
 * Property type entries now carry `booking_model` — the read-only field
 * indicating whether the type represents a whole-property booking or a
 * multi-unit (hotel / guest house) property. The canonical mapping lives in
 * `@marefiyaye/shared/constants` (`PROPERTY_TYPE_BOOKING_MODEL`) and every
 * entry below mirrors it.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import {
  BOOKING_MODELS,
  PROPERTY_TYPE_BOOKING_MODEL,
} from '../../constants.js';

/* ── Default data lists (seeded on first run, overridable via admin) ─────── */

export const DEFAULT_AMENITIES = Object.freeze([
  { value: 'wifi', icon: 'wifi', label_en: 'Fiber High-Speed WiFi', label_am: 'ፈጣን ፋይበር ዋይፋይ' },
  { value: 'parking', icon: 'car', label_en: 'Free On-Premises Parking', label_am: 'ነፃ የመኪና ማቆሚያ' },
  { value: 'generator', icon: 'zap', label_en: 'Backup Generator', label_am: 'የጀነሬተር ድጋፍ' },
  { value: 'security', icon: 'shield', label_en: '24/7 Gated Security', label_am: '24/7 የጥበቃ አገልግሎት' },
  { value: 'tv', icon: 'tv', label_en: 'Smart TV', label_am: 'ስማርት ቲቪ' },
  { value: 'kitchen', icon: 'utensils', label_en: 'Fully Equipped Kitchen', label_am: 'ሙሉ የተገጠመ ኩሽና' },
  { value: 'balcony', icon: 'sparkles', label_en: 'Private Balcony', label_am: 'የግል በረንዳ' },
  { value: 'pool', icon: 'waves', label_en: 'Swimming Pool', label_am: 'የመዋኛ ገና' },
  { value: 'washer', icon: 'washing-machine', label_en: 'Washing Machine', label_am: 'የልብስ ማጠቢያ ማሽን' },
  { value: 'air_conditioning', icon: 'wind', label_en: 'Air Conditioning', label_am: 'ኤር ኮንዲሽነር' },
  { value: 'elevator', icon: 'move-up', label_en: 'Elevator Access', label_am: 'ኤሌቬተር' },
  { value: 'water_tank', icon: 'droplet', label_en: 'Water Reserve Tank', label_am: 'የውሃ ማጠራቀሚያ' },
]);

/**
 * Helper — build a property-type entry with its derived `booking_model`.
 *
 * @param {string} value
 * @param {string} label_en
 * @param {string} label_am
 * @returns {{ value: string, label_en: string, label_am: string, booking_model: string }}
 */
function pt(value, label_en, label_am) {
  return {
    value,
    label_en,
    label_am,
    booking_model: PROPERTY_TYPE_BOOKING_MODEL[value] || BOOKING_MODELS.WHOLE_PROPERTY,
  };
}

/**
 * Full list of property types. Booking model per type derives from
 * `PROPERTY_TYPE_BOOKING_MODEL` in `constants.js` so the two never drift.
 *
 * Ordering is intentional:
 *   1. Residential (whole property) — most common first
 *   2. Traditional / cultural (whole property)
 *   3. Commercial (whole property, long-term)
 *   4. Hospitality (per-unit) — multi-room
 */
export const DEFAULT_PROPERTY_TYPES = Object.freeze([
  /* ── Residential — whole property ── */
  pt('Apartment',          'Apartment',          'አፓርታማ'),
  pt('Villa',              'Villa',              'ቪላ'),
  pt('Condo',              'Condo',              'ኮንዶሚኒየም'),
  pt('Studio',             'Studio',             'ስቱዲዮ'),
  pt('Townhouse',          'Townhouse',          'ታውንሃውስ'),
  pt('Bungalow',           'Bungalow',           'ባንጋሎ'),
  pt('Cottage',            'Cottage',            'ትንሽ ቤት'),
  pt('Cabin',              'Cabin',              'ካቢን'),
  pt('Penthouse',          'Penthouse',          'ፔንትሃውስ'),
  pt('Loft',               'Loft',               'ሎፍት'),
  pt('Farmhouse',          'Farmhouse',          'የእርሻ ቤት'),
  pt('Chalet',             'Chalet',             'ቻሌት'),

  /* ── Traditional / cultural — whole property ── */
  pt('Traditional House',  'Traditional House',  'ባህላዊ ቤት'),
  pt('Tukul',              'Tukul',              'ቱኩል'),
  pt('Gojjo',              'Gojjo',              'ጎጆ'),

  /* ── Commercial — whole property, long-term ── */
  pt('Office Space',       'Office Space',       'የቢሮ ቦታ'),
  pt('Shop',               'Shop / Retail',      'ሱቅ'),
  pt('Warehouse',          'Warehouse',          'መጋዘን'),
  pt('Co-working Space',   'Co-working Space',   'የጋራ የሥራ ቦታ'),

  /* ── Hospitality — per-unit (multi-room) ── */
  pt('Hotel',              'Hotel',              'ሆቴል'),
  pt('Motel',              'Motel',              'ሞቴል'),
  pt('Resort',             'Resort',             'ሪዞርት'),
  pt('Lodge',              'Lodge',              'ሎጅ'),
  pt('Pension',            'Pension',            'ፔንሲዮን'),
  pt('Hostel',             'Hostel',             'ሆስቴል'),
  pt('Guest House',        'Guest House',        'እንግዳ ማረፊያ'),
  pt('Bed & Breakfast',    'Bed & Breakfast',    'አልጋ እና ቁርስ'),
]);

/* ── Schema ──────────────────────────────────────────────────────────────── */

export default [
  /* ── Boolean feature flags ── */
  {
    key: 'features.short_term_enabled',
    type: 'bool',
    default: true,
    category: 'features',
    label_en: 'Enable short-term rentals',
    label_am: 'የአጭር ጊዜ ኪራይ ይንቃ',
    is_public: true,
  },
  {
    key: 'features.long_term_enabled',
    type: 'bool',
    default: true,
    category: 'features',
    label_en: 'Enable long-term rentals',
    label_am: 'የረጅም ጊዜ ኪራይ ይንቃ',
    is_public: true,
  },
  {
    key: 'features.favorites_enabled',
    type: 'bool',
    default: true,
    category: 'features',
    label_en: 'Enable favorites / saved stays',
    label_am: 'ምርጫዎች / የተቀመጡ ቆይታዎች ይንቁ',
    is_public: true,
  },
  {
    key: 'features.reviews_enabled',
    type: 'bool',
    default: true,
    category: 'features',
    label_en: 'Enable guest reviews',
    label_am: 'የእንግዳ ግምገማዎች ይንቁ',
    is_public: true,
  },
  {
    key: 'features.host_registration_enabled',
    type: 'bool',
    default: true,
    category: 'features',
    label_en: 'Allow new host applications',
    label_am: 'አዲስ የአስተናጋጅ ማመልከቻዎችን ፍቀድ',
    is_public: true,
  },
  {
    key: 'features.new_listings_require_approval',
    type: 'bool',
    default: true,
    category: 'features',
    label_en: 'New listings require admin approval',
    label_am: 'አዲስ መኖሪያዎች የአስተዳዳሪ ማረጋገጫ ያስፈልጋቸዋል',
    is_public: false,
  },
  {
    key: 'features.notifications_enabled',
    type: 'bool',
    default: true,
    category: 'features',
    label_en: 'Enable in-app notifications',
    label_am: 'የውስጠ-መተግበሪያ ማሳወቂያዎችን ይንቁ',
    is_public: true,
  },
  {
    key: 'features.broadcast_enabled',
    type: 'bool',
    default: true,
    category: 'features',
    label_en: 'Enable broadcast messages',
    label_am: 'የስርጭት መልዕክቶችን ይንቁ',
    is_public: true,
  },
  {
    key: 'features.language_switcher_enabled',
    type: 'bool',
    default: true,
    category: 'features',
    label_en: 'Show language switcher',
    label_am: 'የቋንቋ መቀየሪያ አሳይ',
    is_public: true,
  },
  {
    key: 'features.dark_mode_enabled',
    type: 'bool',
    default: true,
    category: 'features',
    label_en: 'Allow dark mode',
    label_am: 'ጨለማ ገጽታ ፍቀድ',
    is_public: true,
  },

  /* ── Editable data lists ── */

  /**
   * Amenities list. Every entry is `{ value, icon, label_en, label_am }`.
   * `icon` is the kebab-case name of a Lucide icon.
   * Admins can add/remove entries from the God Panel.
   */
  {
    key: 'features.amenities_list',
    type: 'array',
    default: DEFAULT_AMENITIES,
    category: 'features',
    label_en: 'Amenities',
    label_am: 'መገልገያዎች',
    description: 'Amenities selectable when creating a listing.',
    is_public: true,
    validator: (value) =>
      Array.isArray(value) &&
      value.every(
        (a) =>
          a &&
          typeof a.value === 'string' &&
          typeof a.label_en === 'string' &&
          typeof a.label_am === 'string'
      ),
  },

  /**
   * Property types list. Every entry is
   * `{ value, label_en, label_am, booking_model }`.
   * `value` is what gets stored on the listing row.
   * `booking_model` is one of 'whole_property' | 'per_unit' — read-only,
   * derived from `PROPERTY_TYPE_BOOKING_MODEL` in `constants.js`.
   */
  {
    key: 'features.property_types_list',
    type: 'array',
    default: DEFAULT_PROPERTY_TYPES,
    category: 'features',
    label_en: 'Property types',
    label_am: 'የንብረት ዓይነቶች',
    description: 'Property types selectable when creating a listing.',
    is_public: true,
    validator: (value) =>
      Array.isArray(value) &&
      value.every(
        (t) =>
          t &&
          typeof t.value === 'string' &&
          typeof t.label_en === 'string' &&
          typeof t.label_am === 'string' &&
          typeof t.booking_model === 'string' &&
          Object.values(BOOKING_MODELS).includes(t.booking_model)
      ),
  },
];