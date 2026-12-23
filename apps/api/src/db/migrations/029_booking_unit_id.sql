-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — 029: bookings.unit_id + booking exclusion update
-- Path: apps/api/src/db/migrations/029_booking_unit_id.sql
--
-- Purpose:
--   Adds a nullable `unit_id` FK to `bookings` so per-unit bookings can
--   point at a `listing_units` row. Whole-property bookings keep
--   `unit_id = NULL` and continue to use `listing_id` for availability
--   checks.
--
--   The exclusion constraint on overlapping dates MUST be split into two:
--     - Whole-property bookings: exclude overlap on (listing_id, daterange)
--       WHERE unit_id IS NULL AND status IN (live)
--     - Per-unit bookings: exclude overlap on (unit_id, daterange)
--       WHERE unit_id IS NOT NULL AND status IN (live)
--
--   This lets a hotel with 10 rooms receive 10 overlapping bookings (one
--   per room) while still preventing a double-booking on any single room.
--
--   Two separate exclusion constraints — one per booking model — is the
--   only way Postgres can express both invariants cleanly.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Add unit_id FK ──────────────────────────────────────────────────────────

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS unit_id UUID REFERENCES listing_units(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS bookings_unit_idx
  ON bookings (unit_id) WHERE unit_id IS NOT NULL;

-- ── Drop old exclusion constraint, add per-model constraints ────────────────

ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_no_overlap;

-- Whole-property exclusion: overlap by listing_id for bookings without a unit
ALTER TABLE bookings
  ADD CONSTRAINT bookings_no_overlap_whole
  EXCLUDE USING gist (
    listing_id WITH =,
    daterange(check_in, check_out, '[]') WITH &&
  )
  WHERE (unit_id IS NULL AND status IN ('pending_payment', 'payment_review', 'confirmed'));

-- Per-unit exclusion: overlap by unit_id for bookings with a unit
ALTER TABLE bookings
  ADD CONSTRAINT bookings_no_overlap_unit
  EXCLUDE USING gist (
    unit_id WITH =,
    daterange(check_in, check_out, '[]') WITH &&
  )
  WHERE (unit_id IS NOT NULL AND status IN ('pending_payment', 'payment_review', 'confirmed'));