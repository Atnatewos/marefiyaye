-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — 028: listing_units
-- Path: apps/api/src/db/migrations/028_listing_units.sql
--
-- Purpose:
--   Introduces the `listing_units` table — the per-room bookable items
--   for properties with `booking_model = 'per_unit'` (hotels, guest
--   houses, pensions, etc.).
--
--   A listing with booking_model = 'whole_property' continues to be
--   booked directly on the `listings` row (unchanged). A listing with
--   booking_model = 'per_unit' has N rows in `listing_units`; each unit
--   is booked individually.
--
--   Every existing whole_property listing does NOT get a unit backfill —
--   the booking model branches at the service layer, keeping the
--   migration backward compatible with zero data movement.
--
-- Idempotent: guarded by IF NOT EXISTS.
-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS listing_units (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id            UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,

  title_en              TEXT NOT NULL,
  title_am              TEXT,

  description_en        TEXT,
  description_am        TEXT,

  nightly_rate          NUMERIC(14, 2) NOT NULL CHECK (nightly_rate >= 0),
  monthly_rate          NUMERIC(14, 2) NOT NULL CHECK (monthly_rate >= 0),
  currency              TEXT NOT NULL DEFAULT 'ETB'
                          CHECK (currency IN ('ETB')),

  max_guests            INTEGER NOT NULL CHECK (max_guests >= 1 AND max_guests <= 100),
  bedrooms              INTEGER NOT NULL CHECK (bedrooms >= 1 AND bedrooms <= 50),
  bathrooms             INTEGER NOT NULL CHECK (bathrooms >= 1 AND bathrooms <= 50),

  amenities             JSONB NOT NULL DEFAULT '[]'::jsonb,
  images                JSONB NOT NULL DEFAULT '[]'::jsonb,

  is_active             BOOLEAN NOT NULL DEFAULT TRUE,
  display_order         INTEGER NOT NULL DEFAULT 0,

  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS listing_units_listing_idx       ON listing_units (listing_id);
CREATE INDEX IF NOT EXISTS listing_units_active_idx        ON listing_units (is_active) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS listing_units_order_idx         ON listing_units (listing_id, display_order);

DROP TRIGGER IF EXISTS trg_listing_units_updated_at ON listing_units;
CREATE TRIGGER trg_listing_units_updated_at
  BEFORE UPDATE ON listing_units
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();