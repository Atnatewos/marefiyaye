-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — 018: Locations table + listing location codes
--
-- Introduces the canonical Ethiopian location hierarchy as a self-referencing
-- table. Every geographic node is one row: region → zone → city → subcity →
-- woreda → kebele. Parent-child links are by `parent_id`.
--
-- The `code` column is the stable slug — used everywhere filters reference a
-- location. `name_en` is the fallback English label. Translated names live in
-- `packages/shared/src/i18n/locales/*/locations.js` and win when present.
--
-- Listings gain denormalized `*_code` columns so search can filter by stable
-- IDs. The existing free-text `city`, `subcity`, `area` columns stay as
-- display strings and legacy fallback.
--
-- Note on indexing: for the current scale (~250 locations) the `LOWER(name_en)
-- LIKE` search pattern is fast without a trigram index. When the table grows
-- past ~10k rows, add a `pg_trgm` extension in the Neon SQL Editor and then
-- create a `GIN (LOWER(name_en) gin_trgm_ops)` index in a follow-up migration.
-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS locations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id     UUID REFERENCES locations(id) ON DELETE CASCADE,
  level         TEXT NOT NULL CHECK (level IN ('region', 'zone', 'city', 'subcity', 'woreda', 'kebele')),
  code          TEXT NOT NULL UNIQUE,
  name_en       TEXT NOT NULL,
  latitude      NUMERIC(10, 7),
  longitude     NUMERIC(10, 7),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS locations_parent_idx ON locations (parent_id);
CREATE INDEX IF NOT EXISTS locations_level_idx  ON locations (level);
CREATE INDEX IF NOT EXISTS locations_code_idx   ON locations (code);
CREATE INDEX IF NOT EXISTS locations_active_idx ON locations (is_active) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS locations_name_en_lower_idx ON locations (LOWER(name_en));

DROP TRIGGER IF EXISTS trg_locations_updated_at ON locations;
CREATE TRIGGER trg_locations_updated_at
  BEFORE UPDATE ON locations
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── Listings: denormalized location codes ─────────────────────────────────

ALTER TABLE listings
  ADD COLUMN IF NOT EXISTS region_code   TEXT REFERENCES locations(code),
  ADD COLUMN IF NOT EXISTS zone_code     TEXT REFERENCES locations(code),
  ADD COLUMN IF NOT EXISTS city_code     TEXT REFERENCES locations(code),
  ADD COLUMN IF NOT EXISTS subcity_code  TEXT REFERENCES locations(code),
  ADD COLUMN IF NOT EXISTS woreda_code   TEXT REFERENCES locations(code);

CREATE INDEX IF NOT EXISTS listings_region_code_idx  ON listings (region_code);
CREATE INDEX IF NOT EXISTS listings_zone_code_idx    ON listings (zone_code);
CREATE INDEX IF NOT EXISTS listings_city_code_idx    ON listings (city_code);
CREATE INDEX IF NOT EXISTS listings_subcity_code_idx ON listings (subcity_code);
CREATE INDEX IF NOT EXISTS listings_woreda_code_idx  ON listings (woreda_code);