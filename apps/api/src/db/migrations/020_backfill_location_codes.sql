-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — 020: Backfill listing location codes
--
-- Existing listings only have free-text `city` / `subcity`. This migration
-- matches them to canonical locations (case-insensitive on name_en) and sets
-- the appropriate `*_code` columns.
--
-- Matches are best-effort:
--   - `city` "Hawassa" → city:hawassa
--   - `subcity` "Bole" → subcity:addis_ababa:bole and region_code=region:addis_ababa
--
-- Listings that don't match keep `*_code` NULL — never drop data. The admin
-- can fix them via the listing edit flow (Round 2 UI).
--
-- Idempotent: only fills NULL codes.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1. Match city level (city or subcity)
UPDATE listings l
SET city_code = loc.code
FROM locations loc
WHERE l.city_code IS NULL
  AND loc.level IN ('city', 'subcity')
  AND LOWER(loc.name_en) = LOWER(l.city);

-- 2. Match subcity level (when listings.subcity is populated)
UPDATE listings l
SET subcity_code = loc.code
FROM locations loc
WHERE l.subcity_code IS NULL
  AND l.subcity IS NOT NULL
  AND loc.level = 'subcity'
  AND LOWER(loc.name_en) = LOWER(l.subcity);

-- 3. Derive region_code from city_code / subcity_code via parent chain
UPDATE listings l
SET region_code = region.code
FROM locations child
JOIN locations region ON region.id = child.parent_id AND region.level = 'region'
WHERE l.region_code IS NULL
  AND (
    child.code = l.city_code
    OR child.code = l.subcity_code
  );

-- 4. Derive city_code from subcity_code when city is missing (Addis: subcity
-- parent is the region — so the subcity IS the city equivalent)
UPDATE listings l
SET city_code = COALESCE(l.city_code, l.subcity_code)
WHERE l.city_code IS NULL AND l.subcity_code IS NOT NULL;