-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — Migration 027: listings.booking_model
-- Path: apps/api/src/db/migrations/027_listings_booking_model.sql
--
-- Purpose:
--   Adds the `booking_model` column to `listings` — a derived field that
--   distinguishes whole-property listings from per-unit (hotel / guest house)
--   listings.
--
--   - `booking_model` is derived from `property_type` at write time via
--     `PROPERTY_TYPE_BOOKING_MODEL` in `packages/shared/src/constants.js`.
--   - Backfill reads the same mapping; existing listings receive their
--     correct model immediately (e.g. "Guest House" → 'per_unit').
--   - The column defaults to 'whole_property' for anything unrecognized so
--     no listing can land in an undefined state.
--   - Both `whole_property` and `per_unit` are valid today — no booking
--     flow behavior changes yet (that lands in a future phase).
--
-- Idempotent: column add and backfill guards check for existence first.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Add column ───────────────────────────────────────────────────────────────

ALTER TABLE listings
  ADD COLUMN IF NOT EXISTS booking_model TEXT NOT NULL
    DEFAULT 'whole_property'
    CHECK (booking_model IN ('whole_property', 'per_unit'));

-- ── Backfill from property_type ─────────────────────────────────────────────
--
-- Mirrors PROPERTY_TYPE_BOOKING_MODEL from packages/shared/src/constants.js.
-- Any property_type not listed here keeps the default 'whole_property'.
-- The CASE below encodes that map in SQL so the migration is self-contained.
--
-- Only updates rows still sitting at the default so a re-run is safe.
-- Any admin edit to a listing before this migration runs is preserved (the
-- 'whole_property' default applies to them until the next type change).

UPDATE listings
SET booking_model = CASE property_type
  /* Hospitality — per unit */
  WHEN 'Hotel'             THEN 'per_unit'
  WHEN 'Motel'             THEN 'per_unit'
  WHEN 'Resort'            THEN 'per_unit'
  WHEN 'Lodge'             THEN 'per_unit'
  WHEN 'Pension'           THEN 'per_unit'
  WHEN 'Hostel'            THEN 'per_unit'
  WHEN 'Guest House'       THEN 'per_unit'
  WHEN 'Bed & Breakfast'   THEN 'per_unit'

  /* Everything else stays whole_property (includes all residential +
   * traditional + commercial types) */
  ELSE 'whole_property'
END
WHERE booking_model = 'whole_property'
  AND property_type IN (
    'Hotel', 'Motel', 'Resort', 'Lodge', 'Pension', 'Hostel',
    'Guest House', 'Bed & Breakfast'
  );

-- ── Indexes ─────────────────────────────────────────────────────────────────
--
-- Search filters by booking_model. Public listings do not filter by this
-- today, but admin listings and future "hotels near me" queries will.

CREATE INDEX IF NOT EXISTS listings_booking_model_idx
  ON listings (booking_model);