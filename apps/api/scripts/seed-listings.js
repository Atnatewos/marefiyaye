/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Seed Test Hosts & Listings
 * Path: apps/api/scripts/seed-listings.js
 *
 * Purpose:
 *   Idempotent dev utility that seeds 10 verified hosts and 2 listings each
 *   (20 listings total) spread across Ethiopia's canonical location hierarchy.
 *   Every listing carries 5 images, bilingual copy, and realistic ETB rates.
 *
 * Location-code convention (from migration 018 + 020):
 *   - Addis Ababa is a chartered city — it has NO `city:*` node in the
 *     `locations` table. Its hierarchy is region → subcity → woreda. For
 *     Addis listings we set `city_code === subcity_code` (the subcity code
 *     acts as the city-equivalent), mirroring `020_backfill_location_codes.sql`
 *     step 4: `SET city_code = COALESCE(l.city_code, l.subcity_code)`.
 *   - Other cities (Hawassa, Adama, Bahir Dar, Mekelle, Gondar, Bishoftu,
 *     Fitche) DO have `city:*` nodes attached to their region — those are
 *     used directly.
 *
 * Why this shape:
 *   - Hosts must have BOTH a `users` row and a `hosts` row (hosts.user_id is
 *     UNIQUE REFERENCES users(id)). Both are created here.
 *   - Hosts are created VERIFIED + ACTIVE so listings pass the
 *     `createListing` gate in listing.service.js.
 *   - `listings.stay_type` is set explicitly to match the rate pair.
 *   - Every location code is validated against the `locations` table before
 *     any insert — a typo fails loudly instead of silently leaving NULLs.
 *   - Idempotency uses `WHERE NOT EXISTS` on (host_id, title_en) because the
 *     listings table has no unique constraint on title_en.
 *
 * Run:  node apps/api/scripts/seed-listings.js
 *
 * This is a DEV utility. Not part of the production seed flow.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { hashPassword } from '../src/utils/password.js';

/* ── Env loading (matches the API's own .env.local) ──────────────────────── */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '..', '.env.local') });
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

/* ── DB pool ─────────────────────────────────────────────────────────────── */

const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'false'
    ? false
    : { rejectUnauthorized: false },
});

/* ── Constants ───────────────────────────────────────────────────────────── */

/** Shared password for every seeded host — documented demo credential. */
const SEED_HOST_PASSWORD = 'HostDemo123!';

/** Email domain for seeded hosts. */
const SEED_HOST_DOMAIN = 'marefiyaye.com';

/** Email local-part prefix for seeded host users. */
const SEED_HOST_PREFIX = 'seed-host';

/* ── Image pool (Unsplash; already whitelisted in next.config.js) ────────── */

const IMAGE_POOL = {
  living:  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
  bedroom: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
  kitchen: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
  exterior:'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
  bath:    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
  pool:    'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80',
  balcony: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
  lobby:   'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
  studio:  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
  dining:  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
};

/**
 * Builds a 5-image array for a listing. Each entry has the shape required
 * by `listingImageSchema` (url, public_id, alt, order).
 *
 * @param {string} slug     — stable listing slug for public_id prefix
 * @param {string[]} keys   — keys from IMAGE_POOL
 * @param {string[]} alts   — alt text per image (same length as keys)
 * @returns {Array<{url:string, public_id:string, alt:string, order:number}>}
 */
function buildImages(slug, keys, alts) {
  return keys.map((key, i) => ({
    url: IMAGE_POOL[key],
    public_id: `seed/${slug}/${i}`,
    alt: alts[i] || `Image ${i + 1}`,
    order: i,
  }));
}

/* ── Host seed data (10 verified hosts) ──────────────────────────────────── */

const HOSTS = [
  { key: 'sara',   full_name: 'Sara Bekele',    display_name: 'Sara Bekele',    phone: '+251911000101', bio: 'Hosting stylish Addis apartments for business and leisure travelers.' },
  { key: 'dawit',  full_name: 'Dawit Mekonnen', display_name: 'Dawit Mekonnen', phone: '+251911000102', bio: 'Bole-based host specializing in modern condos and penthouses.' },
  { key: 'hanna',  full_name: 'Hanna Tesfaye',  display_name: 'Hanna Tesfaye',  phone: '+251911000103', bio: 'Lakeside villas and serene retreats in Hawassa and Bishoftu.' },
  { key: 'yonas',  full_name: 'Yonas Abera',    display_name: 'Yonas Abera',    phone: '+251911000104', bio: 'Affordable long-term homes across Addis Ababa.' },
  { key: 'marta',  full_name: 'Marta Alemu',    display_name: 'Marta Alemu',    phone: '+251911000105', bio: 'Boutique studios near universities and embassies.' },
  { key: 'solomon',full_name: 'Solomon Girma',  display_name: 'Solomon Girma',  phone: '+251911000106', bio: 'Highland homes in Fitche and Bahir Dar.' },
  { key: 'tsion',  full_name: 'Tsion Haile',    display_name: 'Tsion Haile',    phone: '+251911000107', bio: 'Family-friendly apartments and guest houses.' },
  { key: 'abel',   full_name: 'Abel Tadesse',   display_name: 'Abel Tadesse',   phone: '+251911000108', bio: 'Modern city-center listings in Adama and Hawassa.' },
  { key: 'eden',   full_name: 'Eden Fikru',     display_name: 'Eden Fikru',     phone: '+251911000109', bio: 'Premium villas and penthouses for discerning guests.' },
  { key: 'kaleb',  full_name: 'Kaleb Teshome',  display_name: 'Kaleb Teshome',  phone: '+251911000110', bio: 'Reliable host across Addis, Mekelle, and Gondar.' },
];

/* ── Listing seed data (2 listings per host, 5 images each) ─────────────── */

const LISTINGS = [
  /* ── Sara — Bole + Kirkos (Addis) ── */
  {
    hostKey: 'sara', slug: 'bole-atlas-loft',
    title_en: 'Bole Atlas Designer Loft',
    title_am: 'የቦሌ አትላስ ዲዛይነር ሎፍት',
    description_en: 'Contemporary designer loft minutes from Edna Mall and Bole Atlas. Fiber WiFi, generator backup, and around-the-clock gated security.',
    description_am: 'ከኤድና ሞል እና ከቦሌ አትላስ በአጭር ርቀት የሚገኝ ዘመናዊ ዲዛይነር ሎፍት። የፋይበር ዋይፋይ፣ የጀነሬተር ድጋፍ እና 24/7 የጥበቃ አገልግሎት።',
    city: 'Addis Ababa', subcity: 'Bole', area: 'Atlas', address: 'Bole Atlas, near Edna Mall',
    /* Addis: city_code === subcity_code (no city:* node in locations table) */
    region_code: 'region:addis_ababa', city_code: 'subcity:addis_ababa:bole',
    subcity_code: 'subcity:addis_ababa:bole', woreda_code: null,
    property_type: 'Apartment', bedrooms: 2, bathrooms: 2, max_guests: 4,
    amenities: ['wifi', 'generator', 'parking', 'security', 'tv', 'kitchen', 'elevator'],
    is_furnished: true, short_rate: 4500, long_rate: 85000, stay_type: 'hybrid',
    images: buildImages('bole-atlas-loft',
      ['living', 'bedroom', 'kitchen', 'exterior', 'bath'],
      ['Open-plan living area', 'Master bedroom', 'Fully equipped kitchen', 'Building exterior', 'Modern bathroom']),
  },
  {
    hostKey: 'sara', slug: 'kirkos-city-studio',
    title_en: 'Kirkos City Center Studio',
    title_am: 'የኪርኮስ ማዕከል ስቱዲዮ',
    description_en: 'Smart studio close to Kazanchis business district. Ideal for solo travelers and long-stay consultants.',
    description_am: 'በካዛንቺስ የንግድ አካባቢ አቅራቢያ የሚገኝ ስማርት ስቱዲዮ። ለብቻ ተጓዦች እና ለረጅም ጊዜ አማካሪዎች ተስማሚ።',
    city: 'Addis Ababa', subcity: 'Kirkos', area: 'Kazanchis', address: 'Kazanchis, near ECA',
    region_code: 'region:addis_ababa', city_code: 'subcity:addis_ababa:kirkos',
    subcity_code: 'subcity:addis_ababa:kirkos', woreda_code: null,
    property_type: 'Studio', bedrooms: 1, bathrooms: 1, max_guests: 2,
    amenities: ['wifi', 'generator', 'kitchen', 'tv', 'elevator'],
    is_furnished: true, short_rate: 2800, long_rate: 48000, stay_type: 'hybrid',
    images: buildImages('kirkos-city-studio',
      ['studio', 'living', 'kitchen', 'bath', 'lobby'],
      ['Studio main area', 'Living corner', 'Compact kitchen', 'Bathroom', 'Building lobby']),
  },

  /* ── Dawit — Yeka + Lemi Kura (Addis) ── */
  {
    hostKey: 'dawit', slug: 'yeka-hills-apartment',
    title_en: 'Yeka Hills Panoramic Apartment',
    title_am: 'የየካ ኮረብታ ፓኖራሚክ አፓርታማ',
    description_en: 'Three-bedroom apartment with sweeping views over Addis. Generous terrace and full backup power.',
    description_am: 'የአዲስ አበባን እይታ የሚያሳይ ሦስት መኝታ ቤት አፓርታማ። ሰፊ በረንዳ እና ሙሉ የኤሌክትሪክ ድጋፍ።',
    city: 'Addis Ababa', subcity: 'Yeka', area: 'Megnagna', address: 'Yeka Hills, Megnagna',
    region_code: 'region:addis_ababa', city_code: 'subcity:addis_ababa:yeka',
    subcity_code: 'subcity:addis_ababa:yeka', woreda_code: null,
    property_type: 'Apartment', bedrooms: 3, bathrooms: 2, max_guests: 6,
    amenities: ['wifi', 'generator', 'parking', 'security', 'tv', 'kitchen', 'balcony', 'washer'],
    is_furnished: true, short_rate: 5200, long_rate: 95000, stay_type: 'hybrid',
    images: buildImages('yeka-hills-apartment',
      ['balcony', 'living', 'bedroom', 'kitchen', 'bath'],
      ['Panoramic balcony', 'Living room', 'Master bedroom', 'Modern kitchen', 'Bathroom']),
  },
  {
    hostKey: 'dawit', slug: 'lemi-kura-condo',
    title_en: 'Lemi Kura Family Condo',
    title_am: 'የለሚ ኩራ የቤተሰብ ኮንዶሚኒየም',
    description_en: 'Spacious family condo in a quiet Lemi Kura neighborhood. Perfect for long-term stays.',
    description_am: 'በጸጥተኛ የለሚ ኩራ ሰፈር ውስጥ የሚገኝ ሰፊ የቤተሰብ ኮንዶሚኒየም። ለረጅም ጊዜ ቆይታ ተስማሚ።',
    city: 'Addis Ababa', subcity: 'Lemi Kura', area: 'Ayat', address: 'Lemi Kura, Ayat',
    region_code: 'region:addis_ababa', city_code: 'subcity:addis_ababa:lemi_kura',
    subcity_code: 'subcity:addis_ababa:lemi_kura', woreda_code: null,
    property_type: 'Condo', bedrooms: 3, bathrooms: 2, max_guests: 6,
    amenities: ['wifi', 'generator', 'parking', 'security', 'tv', 'kitchen', 'washer'],
    is_furnished: false, short_rate: 3200, long_rate: 65000, stay_type: 'hybrid',
    images: buildImages('lemi-kura-condo',
      ['living', 'dining', 'bedroom', 'kitchen', 'exterior'],
      ['Family living room', 'Dining area', 'Bedroom', 'Kitchen', 'Condo exterior']),
  },

  /* ── Hanna — Hawassa + Bishoftu ── */
  {
    hostKey: 'hanna', slug: 'hawassa-lakeside-villa',
    title_en: 'Hawassa Lakeside Garden Villa',
    title_am: 'የሀዋሳ ሐይቅ ዳር የአትክልት ቪላ',
    description_en: 'Four-bedroom villa with private lake access, expansive garden, and pool. Ideal for families and executive retreats.',
    description_am: 'ከግል የሐይቅ መግቢያ፣ ሰፊ የአትክልት ስፍራ እና የመዋኛ ገና ጋር አራት መኝታ ቤት ቪላ።',
    city: 'Hawassa', subcity: null, area: 'Lake Shore', address: 'Hawassa Lake Shore',
    region_code: 'region:sidama', city_code: 'city:hawassa',
    subcity_code: null, woreda_code: null,
    property_type: 'Villa', bedrooms: 4, bathrooms: 3, max_guests: 8,
    amenities: ['wifi', 'generator', 'parking', 'security', 'tv', 'kitchen', 'balcony', 'pool'],
    is_furnished: true, short_rate: 8500, long_rate: 160000, stay_type: 'hybrid',
    images: buildImages('hawassa-lakeside-villa',
      ['pool', 'exterior', 'living', 'bedroom', 'balcony'],
      ['Swimming pool', 'Villa exterior', 'Lakeside living room', 'Master bedroom', 'Lake-view balcony']),
  },
  {
    hostKey: 'hanna', slug: 'bishoftu-crater-villa',
    title_en: 'Bishoftu Crater Lake Villa',
    title_am: 'የቢሾፍቱ እሳተ ገሞራ ሐይቅ ቪላ',
    description_en: 'Weekend retreat villa overlooking Bishoftu crater lakes. Three bedrooms, hot tub, and private garden.',
    description_am: 'የቢሾፍቱን እሳተ ገሞራ ሐይቆች የሚመለከት የሳምንት መጨረሻ ማረፊያ ቪላ።',
    city: 'Bishoftu', subcity: null, area: 'Crater Lakes', address: 'Bishoftu Crater Lakes',
    region_code: 'region:oromia', city_code: 'city:bishoftu',
    subcity_code: null, woreda_code: null,
    property_type: 'Villa', bedrooms: 3, bathrooms: 2, max_guests: 6,
    amenities: ['wifi', 'generator', 'parking', 'security', 'tv', 'kitchen', 'balcony', 'pool'],
    is_furnished: true, short_rate: 7500, long_rate: 140000, stay_type: 'hybrid',
    images: buildImages('bishoftu-crater-villa',
      ['pool', 'exterior', 'balcony', 'bedroom', 'living'],
      ['Pool deck', 'Villa exterior', 'Crater-view balcony', 'Bedroom', 'Living room']),
  },

  /* ── Yonas — Arada + Gullele (Addis) ── */
  {
    hostKey: 'yonas', slug: 'arada-heritage-studio',
    title_en: 'Arada Heritage Studio',
    title_am: 'የአራዳ ቅርስ ስቱዲዮ',
    description_en: 'Cozy studio near Piassa. Walk to cafes, markets, and historic landmarks.',
    description_am: 'በፒያሳ አቅራቢያ የሚገኝ ምቹ ስቱዲዮ። ወደ ካፌዎች፣ ገበያዎች እና ታሪካዊ ስፍራዎች በእግር መሄድ ይቻላል።',
    city: 'Addis Ababa', subcity: 'Arada', area: 'Piassa', address: 'Arada, Piassa',
    region_code: 'region:addis_ababa', city_code: 'subcity:addis_ababa:arada',
    subcity_code: 'subcity:addis_ababa:arada', woreda_code: null,
    property_type: 'Studio', bedrooms: 1, bathrooms: 1, max_guests: 2,
    amenities: ['wifi', 'kitchen', 'tv', 'security'],
    is_furnished: true, short_rate: 1800, long_rate: 32000, stay_type: 'hybrid',
    images: buildImages('arada-heritage-studio',
      ['studio', 'living', 'kitchen', 'bath', 'exterior'],
      ['Studio main', 'Living corner', 'Kitchenette', 'Bathroom', 'Street exterior']),
  },
  {
    hostKey: 'yonas', slug: 'gullele-condo',
    title_en: 'Gullele Quiet Family Condo',
    title_am: 'የጉለሌ ጸጥተኛ የቤተሰብ ኮንዶ',
    description_en: 'Two-bedroom condo in leafy Gullele. Quiet street with easy access to Ring Road.',
    description_am: 'በቅጠል የተሸፈነው ጉለሌ ውስጥ ሁለት መኝታ ቤት ኮንዶ። ጸጥተኛ መንገድ እና ቀላል የቀለበት መንገድ መዳረሻ።',
    city: 'Addis Ababa', subcity: 'Gullele', area: 'Gullele', address: 'Gullele, near Ring Road',
    region_code: 'region:addis_ababa', city_code: 'subcity:addis_ababa:gullele',
    subcity_code: 'subcity:addis_ababa:gullele', woreda_code: null,
    property_type: 'Condo', bedrooms: 2, bathrooms: 1, max_guests: 4,
    amenities: ['wifi', 'generator', 'parking', 'security', 'kitchen', 'tv'],
    is_furnished: false, short_rate: 2600, long_rate: 45000, stay_type: 'hybrid',
    images: buildImages('gullele-condo',
      ['living', 'bedroom', 'kitchen', 'bath', 'exterior'],
      ['Living room', 'Bedroom', 'Kitchen', 'Bathroom', 'Building exterior']),
  },

  /* ── Marta — Lideta + Bole (Addis) ── */
  {
    hostKey: 'marta', slug: 'lideta-boutique-studio',
    title_en: 'Lideta Boutique Studio',
    title_am: 'የልደታ ቡቲክ ስቱዲዮ',
    description_en: 'Boutique studio steps from Lideta Church and the central market district.',
    description_am: 'ከልደታ ቤተ ክርስቲያን እና ከማዕከላዊ ገበያ አካባቢ በአጭር ርቀት የሚገኝ ቡቲክ ስቱዲዮ።',
    city: 'Addis Ababa', subcity: 'Lideta', area: 'Lideta', address: 'Lideta, near St. Lideta Church',
    region_code: 'region:addis_ababa', city_code: 'subcity:addis_ababa:lideta',
    subcity_code: 'subcity:addis_ababa:lideta', woreda_code: null,
    property_type: 'Studio', bedrooms: 1, bathrooms: 1, max_guests: 2,
    amenities: ['wifi', 'kitchen', 'tv', 'security', 'elevator'],
    is_furnished: true, short_rate: 2200, long_rate: 38000, stay_type: 'hybrid',
    images: buildImages('lideta-boutique-studio',
      ['studio', 'living', 'kitchen', 'bath', 'lobby'],
      ['Studio main', 'Living corner', 'Kitchenette', 'Bathroom', 'Lobby']),
  },
  {
    hostKey: 'marta', slug: 'bole-embassy-guest-house',
    title_en: 'Bole Embassy Row Guest House',
    title_am: 'የቦሌ ኤምባሲ መስመር እንግዳ ማረፊያ',
    description_en: 'Guest house near embassy row. Four rooms, ideal for delegations and families.',
    description_am: 'በኤምባሲ መስመር አቅራቢያ የሚገኝ የእንግዳ ማረፊያ። አራት ክፍሎች፣ ለውክልና ቡድኖች እና ለቤተሰቦች ተስማሚ።',
    city: 'Addis Ababa', subcity: 'Bole', area: 'Old Airport', address: 'Bole, Old Airport, near Embassies',
    region_code: 'region:addis_ababa', city_code: 'subcity:addis_ababa:bole',
    subcity_code: 'subcity:addis_ababa:bole', woreda_code: null,
    property_type: 'Guest House', bedrooms: 4, bathrooms: 3, max_guests: 8,
    amenities: ['wifi', 'generator', 'parking', 'security', 'tv', 'kitchen', 'balcony'],
    is_furnished: true, short_rate: 6500, long_rate: 120000, stay_type: 'hybrid',
    images: buildImages('bole-embassy-guest-house',
      ['exterior', 'living', 'bedroom', 'dining', 'balcony'],
      ['Guest house exterior', 'Living room', 'Bedroom', 'Dining area', 'Balcony']),
  },

  /* ── Solomon — Fitche + Bahir Dar ── */
  {
    hostKey: 'solomon', slug: 'fitche-highland-cottage',
    title_en: 'Fitche Highland Cottage',
    title_am: 'የፍቼ ደጋማ ጎጆ',
    description_en: 'Rustic highland cottage in Fitche with mountain views and cool air year-round.',
    description_am: 'በፍቼ የሚገኝ የተራራ እይታ ያለው ደጋማ ጎጆ። ዓመቱን ሙሉ ቀዝቃዛ አየር።',
    city: 'Fitche', subcity: null, area: 'Fitche Town', address: 'Fitche Town',
    region_code: 'region:oromia', city_code: 'city:fitche',
    subcity_code: null, woreda_code: 'woreda:fitche:fitche_town',
    property_type: 'Villa', bedrooms: 2, bathrooms: 1, max_guests: 4,
    amenities: ['wifi', 'parking', 'kitchen', 'tv', 'balcony'],
    is_furnished: true, short_rate: 2400, long_rate: 42000, stay_type: 'hybrid',
    images: buildImages('fitche-highland-cottage',
      ['exterior', 'living', 'bedroom', 'kitchen', 'balcony'],
      ['Cottage exterior', 'Living room', 'Bedroom', 'Kitchen', 'Mountain-view balcony']),
  },
  {
    hostKey: 'solomon', slug: 'bahir-dar-lake-view',
    title_en: 'Bahir Dar Lake Tana View',
    title_am: 'የባሕር ዳር ጣና ሐይቅ እይታ',
    description_en: 'Two-bedroom apartment facing Lake Tana with easy access to the lakefront promenade.',
    description_am: 'ወደ ጣና ሐይቅ የሚያይ ሁለት መኝታ ቤት አፓርታማ። ወደ ሐይቁ ዳርቻ በእግር መሄድ ይቻላል።',
    city: 'Bahir Dar', subcity: null, area: 'Lakefront', address: 'Bahir Dar Lakefront',
    region_code: 'region:amhara', city_code: 'city:bahir_dar',
    subcity_code: null, woreda_code: null,
    property_type: 'Apartment', bedrooms: 2, bathrooms: 1, max_guests: 4,
    amenities: ['wifi', 'generator', 'parking', 'security', 'tv', 'kitchen', 'balcony'],
    is_furnished: true, short_rate: 3000, long_rate: 55000, stay_type: 'hybrid',
    images: buildImages('bahir-dar-lake-view',
      ['balcony', 'living', 'bedroom', 'kitchen', 'bath'],
      ['Lake-view balcony', 'Living room', 'Bedroom', 'Kitchen', 'Bathroom']),
  },

  /* ── Tsion — Adama + Hawassa ── */
  {
    hostKey: 'tsion', slug: 'adama-family-apartment',
    title_en: 'Adama Family Apartment',
    title_am: 'የአዳማ የቤተሰብ አፓርታማ',
    description_en: 'Three-bedroom apartment near Adama central market. Ideal for relocating families.',
    description_am: 'በአዳማ ማዕከላዊ ገበያ አቅራቢያ የሚገኝ ሦስት መኝታ ቤት አፓርታማ።',
    city: 'Adama', subcity: null, area: 'Central', address: 'Adama Central',
    region_code: 'region:oromia', city_code: 'city:adama',
    subcity_code: null, woreda_code: null,
    property_type: 'Apartment', bedrooms: 3, bathrooms: 2, max_guests: 6,
    amenities: ['wifi', 'generator', 'parking', 'security', 'tv', 'kitchen', 'washer'],
    is_furnished: false, short_rate: 2800, long_rate: 52000, stay_type: 'hybrid',
    images: buildImages('adama-family-apartment',
      ['living', 'bedroom', 'kitchen', 'bath', 'exterior'],
      ['Family living room', 'Bedroom', 'Kitchen', 'Bathroom', 'Building exterior']),
  },
  {
    hostKey: 'tsion', slug: 'hawassa-guest-house',
    title_en: 'Hawassa Garden Guest House',
    title_am: 'የሀዋሳ የአትክልት እንግዳ ማረፊያ',
    description_en: 'Four-bedroom guest house with lush garden. Great for groups and retreats.',
    description_am: 'ሰፊ የአትክልት ስፍራ ያለው አራት መኝታ ቤት የእንግዳ ማረፊያ። ለቡድኖች እና ለማረፊያዎች ተስማሚ።',
    city: 'Hawassa', subcity: null, area: 'Garden', address: 'Hawassa Garden District',
    region_code: 'region:sidama', city_code: 'city:hawassa',
    subcity_code: null, woreda_code: null,
    property_type: 'Guest House', bedrooms: 4, bathrooms: 3, max_guests: 8,
    amenities: ['wifi', 'generator', 'parking', 'security', 'tv', 'kitchen', 'balcony'],
    is_furnished: true, short_rate: 5800, long_rate: 110000, stay_type: 'hybrid',
    images: buildImages('hawassa-guest-house',
      ['exterior', 'living', 'bedroom', 'dining', 'balcony'],
      ['Guest house exterior', 'Living room', 'Bedroom', 'Dining area', 'Garden balcony']),
  },

  /* ── Abel — Adama + Hawassa ── */
  {
    hostKey: 'abel', slug: 'adama-city-studio',
    title_en: 'Adama City Studio',
    title_am: 'የአዳማ ከተማ ስቱዲዮ',
    description_en: 'Modern studio in central Adama for short business stays.',
    description_am: 'ለአጭር የንግድ ቆይታ በአዳማ ማዕከል የሚገኝ ዘመናዊ ስቱዲዮ።',
    city: 'Adama', subcity: null, area: 'Central', address: 'Adama Central',
    region_code: 'region:oromia', city_code: 'city:adama',
    subcity_code: null, woreda_code: null,
    property_type: 'Studio', bedrooms: 1, bathrooms: 1, max_guests: 2,
    amenities: ['wifi', 'generator', 'kitchen', 'tv', 'security'],
    is_furnished: true, short_rate: 1800, long_rate: 34000, stay_type: 'hybrid',
    images: buildImages('adama-city-studio',
      ['studio', 'living', 'kitchen', 'bath', 'lobby'],
      ['Studio main', 'Living corner', 'Kitchenette', 'Bathroom', 'Lobby']),
  },
  {
    hostKey: 'abel', slug: 'hawassa-suba-city-condo',
    title_en: 'Hawassa Suba Condo',
    title_am: 'የሀዋሳ ሱባ ኮንዶ',
    description_en: 'Two-bedroom condo minutes from Hawassa Lake. Great for weekend getaways.',
    description_am: 'ከሀዋሳ ሐይቅ በአጭር ርቀት የሚገኝ ሁለት መኝታ ቤት ኮንዶ።',
    city: 'Hawassa', subcity: 'Mehal Ketema', area: 'Hawassa', address: 'Hawassa, Mehal Ketema',
    region_code: 'region:sidama', city_code: 'city:hawassa',
    subcity_code: 'subcity:hawassa:mehal_ketema', woreda_code: null,
    property_type: 'Condo', bedrooms: 2, bathrooms: 2, max_guests: 4,
    amenities: ['wifi', 'generator', 'parking', 'security', 'tv', 'kitchen'],
    is_furnished: true, short_rate: 3400, long_rate: 62000, stay_type: 'hybrid',
    images: buildImages('hawassa-suba-city-condo',
      ['living', 'bedroom', 'kitchen', 'bath', 'exterior'],
      ['Living room', 'Bedroom', 'Kitchen', 'Bathroom', 'Condo exterior']),
  },

  /* ── Eden — Bole (Addis) ── */
  {
    hostKey: 'eden', slug: 'bole-penthouse-suite',
    title_en: 'Bole Penthouse Suite',
    title_am: 'የቦሌ ፔንትሃውስ ስዊት',
    description_en: 'Four-bedroom penthouse with private terrace and city skyline views.',
    description_am: 'የግል በረንዳ እና የከተማ እይታ ያለው አራት መኝታ ቤት ፔንትሃውስ።',
    city: 'Addis Ababa', subcity: 'Bole', area: 'Atlas', address: 'Bole Atlas',
    region_code: 'region:addis_ababa', city_code: 'subcity:addis_ababa:bole',
    subcity_code: 'subcity:addis_ababa:bole', woreda_code: null,
    property_type: 'Apartment', bedrooms: 4, bathrooms: 3, max_guests: 8,
    amenities: ['wifi', 'generator', 'parking', 'security', 'tv', 'kitchen', 'balcony', 'elevator', 'washer'],
    is_furnished: true, short_rate: 9500, long_rate: 175000, stay_type: 'hybrid',
    images: buildImages('bole-penthouse-suite',
      ['living', 'balcony', 'bedroom', 'kitchen', 'dining'],
      ['Penthouse living room', 'Skyline terrace', 'Master bedroom', 'Gourmet kitchen', 'Dining area']),
  },
  {
    hostKey: 'eden', slug: 'old-airport-villa',
    title_en: 'Old Airport Executive Villa',
    title_am: 'የአሮጌው አየር ማረፊያ አስፈጻሚ ቪላ',
    description_en: 'Five-bedroom executive villa with pool and garden in Old Airport.',
    description_am: 'በአሮጌው አየር ማረፊያ ውስጥ የመዋኛ ገና እና የአትክልት ስፍራ ያለው አምስት መኝታ ቤት ቪላ።',
    city: 'Addis Ababa', subcity: 'Bole', area: 'Old Airport', address: 'Old Airport',
    region_code: 'region:addis_ababa', city_code: 'subcity:addis_ababa:bole',
    subcity_code: 'subcity:addis_ababa:bole', woreda_code: null,
    property_type: 'Villa', bedrooms: 5, bathrooms: 4, max_guests: 10,
    amenities: ['wifi', 'generator', 'parking', 'security', 'tv', 'kitchen', 'balcony', 'pool'],
    is_furnished: true, short_rate: 12000, long_rate: 220000, stay_type: 'hybrid',
    images: buildImages('old-airport-villa',
      ['pool', 'exterior', 'living', 'bedroom', 'balcony'],
      ['Private pool', 'Villa exterior', 'Living room', 'Master bedroom', 'Garden balcony']),
  },

  /* ── Kaleb — Mekelle + Gondar ── */
  {
    hostKey: 'kaleb', slug: 'mekelle-planet-hotel-studio',
    title_en: 'Mekelle Planet Area Studio',
    title_am: 'የመቀሌ ፕላኔት አካባቢ ስቱዲዮ',
    description_en: 'Compact studio near Planet Hotel, ideal for short business trips.',
    description_am: 'በፕላኔት ሆቴል አቅራቢያ የሚገኝ አነስተኛ ስቱዲዮ፣ ለአጭር የንግድ ጉዞዎች ተስማሚ።',
    city: 'Mekelle', subcity: null, area: 'Planet', address: 'Mekelle, near Planet Hotel',
    region_code: 'region:tigray', city_code: 'city:mekelle',
    subcity_code: null, woreda_code: null,
    property_type: 'Studio', bedrooms: 1, bathrooms: 1, max_guests: 2,
    amenities: ['wifi', 'generator', 'kitchen', 'tv'],
    is_furnished: true, short_rate: 1800, long_rate: 34000, stay_type: 'hybrid',
    images: buildImages('mekelle-planet-hotel-studio',
      ['studio', 'living', 'kitchen', 'bath', 'lobby'],
      ['Studio main', 'Living corner', 'Kitchenette', 'Bathroom', 'Lobby']),
  },
  {
    hostKey: 'kaleb', slug: 'gondar-castle-villa',
    title_en: 'Gondar Castle View Villa',
    title_am: 'የጎንደር ቤተመንግስት እይታ ቪላ',
    description_en: 'Three-bedroom villa with Gondar castle views, garden, and modern amenities.',
    description_am: 'የጎንደር ቤተመንግስት እይታ ያለው ሦስት መኝታ ቤት ቪላ፣ የአትክልት ስፍራ እና ዘመናዊ አገልግሎቶች።',
    city: 'Gondar', subcity: null, area: 'Castle View', address: 'Gondar Castle View',
    region_code: 'region:amhara', city_code: 'city:gondar',
    subcity_code: null, woreda_code: null,
    property_type: 'Villa', bedrooms: 3, bathrooms: 2, max_guests: 6,
    amenities: ['wifi', 'generator', 'parking', 'security', 'tv', 'kitchen', 'balcony'],
    is_furnished: true, short_rate: 4200, long_rate: 78000, stay_type: 'hybrid',
    images: buildImages('gondar-castle-villa',
      ['exterior', 'living', 'bedroom', 'kitchen', 'balcony'],
      ['Villa exterior', 'Living room', 'Bedroom', 'Kitchen', 'Castle-view balcony']),
  },
];

/* ── Validation helpers ──────────────────────────────────────────────────── */

/**
 * Fetches the set of valid location codes from the DB. Every code the seed
 * wants to reference must exist here or the insert will fail its FK.
 *
 * @returns {Promise<Set<string>>}
 */
async function fetchValidLocationCodes() {
  const { rows } = await pool.query('SELECT code FROM locations');
  return new Set(rows.map((r) => r.code));
}

/**
 * Validates every location code in a listing against the set of valid
 * codes. Throws on the first mismatch so problems surface loudly.
 *
 * @param {object} listing
 * @param {Set<string>} validCodes
 */
function assertListingLocationCodes(listing, validCodes) {
  for (const field of ['region_code', 'city_code', 'subcity_code', 'woreda_code']) {
    const value = listing[field];
    if (value !== null && value !== undefined && !validCodes.has(value)) {
      throw new Error(
        `[seed-listings] listing "${listing.title_en}" references unknown ${field} "${value}". ` +
          `Add it to migration 019 or correct the seed data.`
      );
    }
  }
}

/* ── Host upsert ─────────────────────────────────────────────────────────── */

/**
 * Ensures a verified host exists for a host seed entry. Creates the `users`
 * row (role='host', hashed password) if missing, then creates the `hosts`
 * row (verification_status='verified', status='active') if missing.
 *
 * Idempotent: if the user exists, its password is NOT reset. If the host
 * row exists, its verification is re-asserted.
 *
 * @param {object} host — one entry from HOSTS
 * @param {string} passwordHash — precomputed bcrypt hash (shared across all seed hosts)
 * @returns {Promise<{ hostId: string, userId: string }>}
 */
async function ensureHost(host, passwordHash) {
  const email = `${SEED_HOST_PREFIX}-${host.key}@${SEED_HOST_DOMAIN}`.toLowerCase();

  /* 1. Upsert the user row */
  const existingUser = await pool.query(
    'SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1',
    [email]
  );

  let userId;
  if (existingUser.rows.length > 0) {
    userId = existingUser.rows[0].id;
  } else {
    const inserted = await pool.query(
      `INSERT INTO users (email, phone, password_hash, full_name, role, preferred_lang, status, email_verified)
       VALUES (LOWER($1), $2, $3, $4, 'host', 'en', 'active', TRUE)
       RETURNING id`,
      [email, host.phone, passwordHash, host.full_name]
    );
    userId = inserted.rows[0].id;
  }

  /* 2. Upsert the host row — verified + active so listings are allowed */
  const existingHost = await pool.query(
    'SELECT id FROM hosts WHERE user_id = $1 LIMIT 1',
    [userId]
  );

  if (existingHost.rows.length > 0) {
    await pool.query(
      `UPDATE hosts
       SET display_name = $1,
           bio = $2,
           verification_status = 'verified',
           verified_at = COALESCE(verified_at, NOW()),
           status = 'active',
           updated_at = NOW()
       WHERE user_id = $3`,
      [host.display_name, host.bio, userId]
    );
    return { hostId: existingHost.rows[0].id, userId };
  }

  const insertedHost = await pool.query(
    `INSERT INTO hosts (user_id, display_name, bio, verification_status, verified_at, status)
     VALUES ($1, $2, $3, 'verified', NOW(), 'active')
     RETURNING id`,
    [userId, host.display_name, host.bio]
  );

  return { hostId: insertedHost.rows[0].id, userId };
}

/* ── Listing upsert ──────────────────────────────────────────────────────── */

/**
 * Ensures a listing exists for the given host. Idempotency uses an explicit
 * `WHERE NOT EXISTS` check on (host_id, title_en) because the listings
 * table has no unique constraint on title_en.
 *
 * @param {string} hostId
 * @param {object} listing
 * @returns {Promise<{ inserted: boolean, id: string | null }>}
 */
async function ensureListing(hostId, listing) {
  const existing = await pool.query(
    'SELECT id FROM listings WHERE host_id = $1 AND title_en = $2 LIMIT 1',
    [hostId, listing.title_en]
  );
  if (existing.rows.length > 0) {
    return { inserted: false, id: existing.rows[0].id };
  }

  const inserted = await pool.query(
    `INSERT INTO listings (
       host_id,
       title_en, title_am, description_en, description_am,
       city, subcity, area, address,
       region_code, zone_code, city_code, subcity_code, woreda_code,
       property_type, bedrooms, bathrooms, max_guests,
       amenities, is_furnished,
       short_rate, long_rate, currency,
       stay_type, status, is_verified, images
     ) VALUES (
       $1,
       $2, $3, $4, $5,
       $6, $7, $8, $9,
       $10, $11, $12, $13, $14,
       $15, $16, $17, $18,
       $19::jsonb, $20,
       $21, $22, 'ETB',
       $23, 'approved', TRUE, $24::jsonb
     )
     RETURNING id`,
    [
      hostId,
      listing.title_en,
      listing.title_am,
      listing.description_en,
      listing.description_am,
      listing.city,
      listing.subcity,
      listing.area,
      listing.address,
      listing.region_code,
      listing.zone_code || null,
      listing.city_code,
      listing.subcity_code,
      listing.woreda_code,
      listing.property_type,
      listing.bedrooms,
      listing.bathrooms,
      listing.max_guests,
      JSON.stringify(listing.amenities),
      listing.is_furnished,
      listing.short_rate,
      listing.long_rate,
      listing.stay_type,
      JSON.stringify(listing.images),
    ]
  );

  return { inserted: true, id: inserted.rows[0].id };
}

/* ── Main ────────────────────────────────────────────────────────────────── */

async function run() {
  console.log('[seed-listings] starting');

  /* Sanity — locations must be migrated first */
  const validCodes = await fetchValidLocationCodes();
  if (validCodes.size === 0) {
    throw new Error(
      '[seed-listings] no locations found — run `npm run migrate` before seeding.'
    );
  }
  console.log(`[seed-listings] loaded ${validCodes.size} valid location codes`);

  /* Validate every listing's location codes up front — fail fast */
  for (const listing of LISTINGS) {
    assertListingLocationCodes(listing, validCodes);
  }

  /* Precompute the shared password hash once (bcrypt is slow) */
  const passwordHash = await hashPassword(SEED_HOST_PASSWORD);

  /* Ensure all hosts exist */
  const hostIds = new Map();
  let hostReady = 0;
  let hostFailed = 0;

  for (const host of HOSTS) {
    try {
      const { hostId } = await ensureHost(host, passwordHash);
      hostIds.set(host.key, hostId);
      hostReady += 1;
      console.log(`[seed-listings] ✓ host ready: ${host.display_name}`);
    } catch (err) {
      console.error(`[seed-listings] ✗ host failed: ${host.full_name}:`, err.message);
      hostFailed += 1;
    }
  }

  /* Ensure all listings exist */
  let listingInserted = 0;
  let listingSkipped = 0;

  for (const listing of LISTINGS) {
    const hostId = hostIds.get(listing.hostKey);
    if (!hostId) {
      console.warn(
        `[seed-listings] ⏭  skipping listing "${listing.title_en}" — host "${listing.hostKey}" not ready`
      );
      continue;
    }

    try {
      const { inserted } = await ensureListing(hostId, listing);
      if (inserted) {
        listingInserted += 1;
        console.log(`[seed-listings] ✓ inserted "${listing.title_en}"`);
      } else {
        listingSkipped += 1;
        console.log(`[seed-listings] ⏭  "${listing.title_en}" already exists`);
      }
    } catch (err) {
      console.error(`[seed-listings] ✗ failed "${listing.title_en}":`, err.message);
    }
  }

  /* Summary */
  console.log('──────────────────────────────────────────────');
  console.log('[seed-listings] complete');
  console.log(`  Hosts processed : ${HOSTS.length} (ready: ${hostReady}, failed: ${hostFailed})`);
  console.log(`  Listings        : ${LISTINGS.length} (inserted: ${listingInserted}, skipped: ${listingSkipped})`);
  console.log(`  Images per list : ${LISTINGS[0].images.length}`);
  console.log(`  Demo host login : ${SEED_HOST_PREFIX}-sara@${SEED_HOST_DOMAIN} / ${SEED_HOST_PASSWORD}`);
  console.log('──────────────────────────────────────────────');
}

/* ── Entrypoint ──────────────────────────────────────────────────────────── */

run()
  .then(async () => {
    await pool.end();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('[seed-listings] aborted:', err);
    await pool.end();
    process.exit(1);
  });