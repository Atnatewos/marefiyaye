-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — 017: Listings stay_type
--
-- Adds the `stay_type` column used by the search filter and by the
-- hybrid/short/long listing model. Existing rows are backfilled from
-- their current rate columns so nothing changes until an admin edits them.
--
-- Values:
--   'short_term' → only short_rate is set
--   'long_term'  → only long_rate is set
--   'hybrid'     → both rates are set (the default for legacy rows)
-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE listings
  ADD COLUMN IF NOT EXISTS stay_type text
  NOT NULL DEFAULT 'hybrid'
  CHECK (stay_type IN ('short_term', 'long_term', 'hybrid'));

-- Backfill existing rows from their rate columns. Only updates rows still
-- sitting at the default so a re-run is safe and never clobbers admin edits.
UPDATE listings
SET stay_type = CASE
  WHEN short_rate IS NOT NULL AND long_rate IS NOT NULL THEN 'hybrid'
  WHEN short_rate IS NOT NULL THEN 'short_term'
  WHEN long_rate  IS NOT NULL THEN 'long_term'
  ELSE 'hybrid'
END
WHERE stay_type = 'hybrid'
  AND (short_rate IS NULL OR long_rate IS NULL);

CREATE INDEX IF NOT EXISTS listings_stay_type_idx ON listings (stay_type);