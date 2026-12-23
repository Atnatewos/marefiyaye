-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — 030: expand listings.property_type CHECK constraint
-- Path: apps/api/src/db/migrations/030_listings_property_type_expand.sql
--
-- Purpose:
--   The original migration 003 created the `property_type` CHECK constraint
--   with only the 6 types that existed at that point:
--     Apartment, Villa, Guest House, Condo, Studio, Townhouse
--
--   Option C Phase 1 added 21 more types to `@marefiyaye/shared/constants`
--   (PROPERTY_TYPES) and to `features.property_types_list` — but the
--   DB-level CHECK was never updated. So any INSERT with one of the new
--   types (Hotel, Resort, Traditional House, Bungalow, etc.) fails with:
--     ERROR: new row for relation "listings" violates check constraint
--     "listings_property_type_check"
--
--   This migration drops the old constraint and recreates it with the full
--   27-type list — matching `PROPERTY_TYPES` in
--   `packages/shared/src/constants.js` exactly.
--
--   Adding a new property type in the future requires:
--     1. Add to `packages/shared/src/constants.js` PROPERTY_TYPES
--     2. Add to `packages/shared/src/constants.js PROPERTY_TYPE_BOOKING_MODEL`
--     3. Add to `packages/shared/src/config/schema/features.js DEFAULT_PROPERTY_TYPES`
--     4. Add a migration that drops + recreates this CHECK constraint
--
--   Idempotent: DROP CONSTRAINT IF EXISTS + ADD CONSTRAINT (the file only
--   runs once per environment thanks to the schema_migrations tracker).
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Drop the original 6-type constraint ──────────────────────────────────────

ALTER TABLE listings
  DROP CONSTRAINT IF EXISTS listings_property_type_check;

-- ── Recreate with the full 27-type list ──────────────────────────────────────
--
-- Grouped by booking model so a reader can audit the split at a glance:
--   ── Whole-property (single unit) — residential, traditional, commercial
--   ── Per-unit (multi-room) — hotel, motel, resort, lodge, pension, hostel,
--      guest house, bed & breakfast

ALTER TABLE listings
  ADD CONSTRAINT listings_property_type_check
  CHECK (property_type IN (
    /* ── Residential — whole property ── */
    'Apartment',
    'Villa',
    'Condo',
    'Studio',
    'Townhouse',
    'Bungalow',
    'Cottage',
    'Cabin',
    'Penthouse',
    'Loft',
    'Farmhouse',
    'Chalet',

    /* ── Traditional / cultural — whole property ── */
    'Traditional House',
    'Tukul',
    'Gojjo',

    /* ── Commercial — whole property, long-term ── */
    'Office Space',
    'Shop',
    'Warehouse',
    'Co-working Space',

    /* ── Hospitality — per-unit (multi-room) ── */
    'Hotel',
    'Motel',
    'Resort',
    'Lodge',
    'Pension',
    'Hostel',
    'Guest House',
    'Bed & Breakfast'
  ));