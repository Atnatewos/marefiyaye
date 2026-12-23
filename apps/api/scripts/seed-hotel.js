/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Seed Fitche Grand Hotel
 * Path: apps/api/scripts/seed-hotel.js
 *
 * Purpose:
 *   Idempotent dev fixture: one Hotel listing in Fitche with 10 tiered rooms
 *   — 5 Standard @ 3,500, 3 Deluxe @ 5,500, 2 Suite @ 8,500 — each with 5
 *   Unsplash images, real amenities, bilingual titles, and a `category`
 *   tier label (Standard | Deluxe | Suite) for the public Grouped Accordion
 *   RoomPicker.
 *
 *   Used to test the per-unit booking model end-to-end: room picker UI,
 *   per-room pricing, per-room exclusion constraint, and the whole-property
 *   vs per-unit branches side by side.
 *
 *   Safe to run multiple times — the host, listing, and every room are
 *   created via WHERE NOT EXISTS lookups. Re-running skips existing rows.
 *
 *   Category note:
 *     The `WHERE NOT EXISTS` check is by `title_en` — re-running this seed
 *     will NOT re-apply `category` to rooms that already exist. To backfill
 *     existing rooms, run `node apps/api/scripts/backfill-unit-categories.js`.
 *
 *   Run:  node apps/api/scripts/seed-hotel.js
 *
 * Not part of the production seed flow. Dev / staging only.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { hashPassword } from '../src/utils/password.js';

/* ── Env loading (matches the API's .env.local) ──────────────────────────── */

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

/* ── Fixture identity ────────────────────────────────────────────────────── */

const SEED_HOST_EMAIL = 'seed-host-fitche-hotel@marefiyaye.com';
const SEED_HOST_PASSWORD = 'HotelDemo123!';
const SEED_HOST_NAME = 'Fitche Grand Hotel';
const SEED_HOST_PHONE = '+251911000120';
const SEED_HOST_BIO =
  'Boutique mountain hotel in Fitche, Oromia. Warm hospitality, highland views, and clean rooms year-round.';

const HOTEL_TITLE_EN = 'Fitche Grand Hotel';
const HOTEL_TITLE_AM = 'የፍቼ ግራንድ ሆቴል';
const HOTEL_DESCRIPTION_EN =
  'Boutique mountain hotel perched on the highland ridge above Fitche. ' +
  'Ten clean, comfortable rooms — Standard, Deluxe, and Suite tiers. ' +
  'All rooms feature high-speed fiber internet, backup generator, and ' +
  'highland mountain views. Walking distance to the town center.';
const HOTEL_DESCRIPTION_AM =
  'በፍቼ ከፍተኛ ተራራ ላይ የሚገኝ ቡቲክ የተራራ ሆቴል። አስር ንጹህ እና ምቹ ክፍሎች — መደበኛ፣ ዴሉክስ እና ስዊት። ' +
  'ሁሉም ክፍሎች ፈጣን የፋይበር ኢንተርኔት፣ የጀነሬተር ድጋፍ እና የተራራ እይታ ያካትታሉ።';

/* ── Image pool (same Unsplash URLs as seed-listings.js — whitelisted in next.config.js) ── */

const IMAGE_POOL = {
  hotel_exterior: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
  hotel_lobby:    'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
  standard_room:  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
  deluxe_room:    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
  suite_room:     'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
  bathroom:       'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
  kitchen:        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
  balcony:        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
  dining:         'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
  mountain_view:  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80',
};

/**
 * Builds a 5-image array for a room. Same shape as the listing image
 * schema — `{ url, public_id, alt, order }`.
 *
 * @param {string} slug    — stable slug for public_id prefix (e.g. 'fitche-hotel-101')
 * @param {string[]} keys  — 5 keys from IMAGE_POOL
 * @param {string[]} alts  — 5 alt strings
 * @returns {Array<{url:string, public_id:string, alt:string, order:number}>}
 */
function buildImages(slug, keys, alts) {
  return keys.map((key, i) => ({
    url: IMAGE_POOL[key],
    public_id: `seed/hotel-fitche/${slug}/${i}`,
    alt: alts[i] || `Room photo ${i + 1}`,
    order: i,
  }));
}

/* ── Room fixtures — 10 rooms, tiered pricing + category ────────────────── */

/**
 * 5 Standard rooms @ 3,500 ETB/night  → category: 'Standard'
 * 3 Deluxe rooms @ 5,500 ETB/night    → category: 'Deluxe'
 * 2 Suite rooms @ 8,500 ETB/night     → category: 'Suite'
 *
 * Each room carries 5 images from the pool — 3 room photos + bathroom + view.
 * Each room also carries a `category` field used by the public RoomPicker
 * to group rooms into accordion sections.
 */
function buildRooms() {
  const rooms = [];

  /* ── 5 Standard rooms (101–105) ── */
  for (let i = 1; i <= 5; i += 1) {
    const number = 100 + i;
    rooms.push({
      title_en: `Standard Room ${number}`,
      title_am: `መደበኛ ክፍል ${number}`,
      description_en:
        'Comfortable standard room with queen bed, work desk, and highland mountain view. ' +
        'Fiber WiFi, satellite TV, and daily housekeeping included.',
      description_am:
        'ምቹ መደበኛ ክፍል ከንግስት አልጋ፣ የስራ ጠረጴዛ እና የተራራ እይታ ጋር። ' +
        'የፋይበር ዋይፋይ፣ የሳተላይት ቲቪ እና የዕለት ተዕለት የክፍል ጽዳት ያካትታል።',
      category: 'Standard',
      nightly_rate: 3500,
      monthly_rate: 60000,
      max_guests: 2,
      bedrooms: 1,
      bathrooms: 1,
      amenities: ['wifi', 'generator', 'tv', 'security', 'parking'],
      images: buildImages(`standard-${number}`,
        ['standard_room', 'bathroom', 'mountain_view', 'hotel_exterior', 'hotel_lobby'],
        [`Standard Room ${number} — bed`, 'Bathroom', 'Highland mountain view', 'Hotel exterior', 'Hotel lobby']),
      display_order: rooms.length,
    });
  }

  /* ── 3 Deluxe rooms (201–203) ── */
  for (let i = 1; i <= 3; i += 1) {
    const number = 200 + i;
    rooms.push({
      title_en: `Deluxe Room ${number}`,
      title_am: `ዴሉክስ ክፍል ${number}`,
      description_en:
        'Spacious deluxe room with king bed, private balcony, and panoramic highland views. ' +
        'Includes mini-fridge, coffee station, and premium bedding.',
      description_am:
        'ሰፊ ዴሉክስ ክፍል ከኪንግ አልጋ፣ ከግል በረንዳ እና ከሰፊ የተራራ እይታ ጋር። ' +
        'ሚኒ ፍሪጅ፣ የቡና ማዘጋጃ እና ፕሪሚየም የአልጋ ልብስ ያካትታል።',
      category: 'Deluxe',
      nightly_rate: 5500,
      monthly_rate: 90000,
      max_guests: 3,
      bedrooms: 1,
      bathrooms: 1,
      amenities: ['wifi', 'generator', 'tv', 'security', 'parking', 'balcony', 'kitchen'],
      images: buildImages(`deluxe-${number}`,
        ['deluxe_room', 'balcony', 'bathroom', 'mountain_view', 'hotel_exterior'],
        [`Deluxe Room ${number}`, 'Private balcony', 'Bathroom', 'Highland view', 'Hotel exterior']),
      display_order: rooms.length,
    });
  }

  /* ── 2 Suite rooms (301–302) ── */
  for (let i = 1; i <= 2; i += 1) {
    const number = 300 + i;
    rooms.push({
      title_en: `Executive Suite ${number}`,
      title_am: `አስፈጻሚ ስዊት ${number}`,
      description_en:
        'Executive suite with separate living room, dining area, and wrap-around balcony. ' +
        'Ideal for business travelers and longer stays. Premium amenities throughout.',
      description_am:
        'አስፈጻሚ ስዊት ከተለየ የመኖሪያ ክፍል፣ ከመመገቢያ ቦታ እና ከዙሪያ በረንዳ ጋር። ' +
        'ለንግድ ተጓዦች እና ለረጅም ቆይታዎች ተስማሚ።',
      category: 'Suite',
      nightly_rate: 8500,
      monthly_rate: 150000,
      max_guests: 4,
      bedrooms: 2,
      bathrooms: 2,
      amenities: ['wifi', 'generator', 'tv', 'security', 'parking', 'balcony', 'kitchen', 'washer'],
      images: buildImages(`suite-${number}`,
        ['suite_room', 'dining', 'balcony', 'bathroom', 'mountain_view'],
        [`Executive Suite ${number}`, 'Dining area', 'Wrap-around balcony', 'Bathroom', 'Highland view']),
      display_order: rooms.length,
    });
  }

  return rooms;
}

const ROOMS = buildRooms();

/* ── Host upsert ─────────────────────────────────────────────────────────── */

/**
 * Ensures the Fitche Grand Hotel host account exists. Creates the user
 * (role='host') + host profile (verification_status='verified') if missing.
 * Idempotent — re-running preserves any existing changes to the account.
 *
 * @returns {Promise<{ hostId: string, userId: string }>}
 */
async function ensureHotelHost() {
  const passwordHash = await hashPassword(SEED_HOST_PASSWORD);

  /* 1. User row */
  const existingUser = await pool.query(
    'SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1',
    [SEED_HOST_EMAIL]
  );

  let userId;
  if (existingUser.rows.length > 0) {
    userId = existingUser.rows[0].id;
    console.log(`[seed-hotel] ✓ host user exists (${userId})`);
  } else {
    const inserted = await pool.query(
      `INSERT INTO users (email, phone, password_hash, full_name, role, preferred_lang, status, email_verified)
       VALUES (LOWER($1), $2, $3, $4, 'host', 'en', 'active', TRUE)
       RETURNING id`,
      [SEED_HOST_EMAIL, SEED_HOST_PHONE, passwordHash, SEED_HOST_NAME]
    );
    userId = inserted.rows[0].id;
    console.log(`[seed-hotel] ✓ created host user (${userId})`);
  }

  /* 2. Host row — verified + active */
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
      [SEED_HOST_NAME, SEED_HOST_BIO, userId]
    );
    console.log(`[seed-hotel] ✓ host profile ready`);
    return { hostId: existingHost.rows[0].id, userId };
  }

  const insertedHost = await pool.query(
    `INSERT INTO hosts (user_id, display_name, bio, verification_status, verified_at, status)
     VALUES ($1, $2, $3, 'verified', NOW(), 'active')
     RETURNING id`,
    [userId, SEED_HOST_NAME, SEED_HOST_BIO]
  );
  console.log(`[seed-hotel] ✓ created host profile`);
  return { hostId: insertedHost.rows[0].id, userId };
}

/* ── Listing upsert ──────────────────────────────────────────────────────── */

/**
 * Ensures the Fitche Grand Hotel listing exists. The listing is a per_unit
 * hotel with the lowest room rate (3,500 ETB/night) as its own `short_rate`
 * so the public card shows a sensible "from" price.
 *
 * @param {string} hostId
 * @returns {Promise<string>} — listing id
 */
async function ensureHotelListing(hostId) {
  const existing = await pool.query(
    'SELECT id FROM listings WHERE host_id = $1 AND title_en = $2 LIMIT 1',
    [hostId, HOTEL_TITLE_EN]
  );
  if (existing.rows.length > 0) {
    console.log(`[seed-hotel] ✓ listing exists (${existing.rows[0].id})`);
    return existing.rows[0].id;
  }

  /* Listing images — hero + exterior + lobby + terrace + view */
  const listingImages = buildImages(
    'listing',
    ['hotel_exterior', 'hotel_lobby', 'mountain_view', 'dining', 'balcony'],
    ['Hotel exterior', 'Lobby', 'Highland view', 'Dining area', 'Terrace']
  );

  const inserted = await pool.query(
    `INSERT INTO listings (
       host_id,
       title_en, title_am, description_en, description_am,
       city, subcity, area, address,
       region_code, zone_code, city_code, subcity_code, woreda_code,
       property_type, booking_model,
       bedrooms, bathrooms, max_guests,
       amenities, is_furnished,
       short_rate, long_rate, currency,
       status, is_verified, images
     ) VALUES (
       $1,
       $2, $3, $4, $5,
       $6, $7, $8, $9,
       $10, $11, $12, $13, $14,
       $15, $16,
       $17, $18, $19,
       $20::jsonb, $21,
       $22, $23, 'ETB',
       'approved', TRUE, $24::jsonb
     )
     RETURNING id`,
    [
      hostId,
      HOTEL_TITLE_EN,
      HOTEL_TITLE_AM,
      HOTEL_DESCRIPTION_EN,
      HOTEL_DESCRIPTION_AM,
      'Fitche',                 // city
      null,                     // subcity (Fitche has none)
      'Town Center',            // area
      'Fitche Town, North Shewa', // address
      'region:oromia',          // region_code
      'zone:oromia:north_shewa', // zone_code
      'city:fitche',            // city_code
      null,                     // subcity_code
      'woreda:fitche:fitche_town', // woreda_code
      'Hotel',                  // property_type
      'per_unit',               // booking_model
      10,                       // bedrooms (aggregate — hotel has 10 rooms)
      10,                       // bathrooms
      25,                       // max_guests (aggregate — sum of room capacities)
      JSON.stringify(['wifi', 'generator', 'security', 'parking', 'tv']),
      true,                     // is_furnished
      3500,                     // short_rate — lowest room rate (card "from" price)
      60000,                    // long_rate — lowest monthly room rate
      JSON.stringify(listingImages),
    ]
  );

  console.log(`[seed-hotel] ✓ created hotel listing (${inserted.rows[0].id})`);
  return inserted.rows[0].id;
}

/* ── Room upserts ────────────────────────────────────────────────────────── */

/**
 * Ensures all 10 rooms exist for the listing. Idempotent per room via
 * (listing_id, title_en) lookup — matches the WHERE NOT EXISTS pattern
 * used in seed-listings.js.
 *
 * The `category` column is now part of the INSERT. On a fresh database
 * every room lands with its tier set. On an existing database, the
 * `WHERE NOT EXISTS` check skips rooms that already exist — to backfill
 * category on already-seeded rooms, run backfill-unit-categories.js.
 *
 * @param {string} listingId
 * @returns {Promise<{ inserted: number, skipped: number }>}
 */
async function ensureRooms(listingId) {
  let inserted = 0;
  let skipped = 0;

  for (const room of ROOMS) {
    const existing = await pool.query(
      'SELECT id FROM listing_units WHERE listing_id = $1 AND title_en = $2 LIMIT 1',
      [listingId, room.title_en]
    );

    if (existing.rows.length > 0) {
      skipped += 1;
      continue;
    }

    await pool.query(
      `INSERT INTO listing_units (
         listing_id,
         title_en, title_am, description_en, description_am,
         category,
         nightly_rate, monthly_rate, currency,
         max_guests, bedrooms, bathrooms,
         amenities, images,
         is_active, display_order
       ) VALUES (
         $1, $2, $3, $4, $5,
         $6,
         $7, $8, 'ETB',
         $9, $10, $11,
         $12::jsonb, $13::jsonb,
         TRUE, $14
       )`,
      [
        listingId,
        room.title_en,
        room.title_am,
        room.description_en,
        room.description_am,
        room.category || null,
        room.nightly_rate,
        room.monthly_rate,
        room.max_guests,
        room.bedrooms,
        room.bathrooms,
        JSON.stringify(room.amenities),
        JSON.stringify(room.images),
        room.display_order,
      ]
    );

    inserted += 1;
    console.log(`[seed-hotel] ✓ inserted "${room.title_en}" (${room.category})`);
  }

  return { inserted, skipped };
}

/* ── Main ────────────────────────────────────────────────────────────────── */

async function run() {
  console.log('[seed-hotel] starting');

  /* Sanity check — migrations must have been run */
  const tableCheck = await pool.query(
    `SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename = 'listing_units' LIMIT 1`
  );
  if (tableCheck.rows.length === 0) {
    throw new Error(
      '[seed-hotel] "listing_units" table not found — run `npm run migrate` first.'
    );
  }

  /* Also verify the `category` column exists — migration 031 applied? */
  const colCheck = await pool.query(
    `SELECT column_name
     FROM information_schema.columns
     WHERE table_name = 'listing_units' AND column_name = 'category'
     LIMIT 1`
  );
  if (colCheck.rows.length === 0) {
    throw new Error(
      '[seed-hotel] "listing_units.category" column not found — run migration 031 first.'
    );
  }

  const { hostId } = await ensureHotelHost();
  const listingId = await ensureHotelListing(hostId);
  const roomStats = await ensureRooms(listingId);

  /* Summary */
  const totalRooms = await pool.query(
    'SELECT COUNT(*)::int AS n FROM listing_units WHERE listing_id = $1',
    [listingId]
  );

  const categoryCounts = await pool.query(
    `SELECT COALESCE(category, 'uncategorized') AS category, COUNT(*)::int AS n
     FROM listing_units
     WHERE listing_id = $1
     GROUP BY category
     ORDER BY category NULLS LAST`,
    [listingId]
  );

  console.log('──────────────────────────────────────────────');
  console.log('[seed-hotel] complete');
  console.log(`  Listing ID      : ${listingId}`);
  console.log(`  Rooms inserted  : ${roomStats.inserted}`);
  console.log(`  Rooms skipped   : ${roomStats.skipped}`);
  console.log(`  Rooms total     : ${totalRooms.rows[0].n}`);
  console.log(`  Categories      :`);
  for (const row of categoryCounts.rows) {
    console.log(`    ${row.category} — ${row.n}`);
  }
  console.log(`  Host login      : ${SEED_HOST_EMAIL} / ${SEED_HOST_PASSWORD}`);
  console.log(`  View in browser : http://localhost:3000/stays/${listingId}`);
  console.log('──────────────────────────────────────────────');
}

/* ── Entrypoint ──────────────────────────────────────────────────────────── */

run()
  .then(async () => {
    await pool.end();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('[seed-hotel] aborted:', err);
    await pool.end();
    process.exit(1);
  });