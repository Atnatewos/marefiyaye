-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — 021: Extend settings_category_check to include 'search'
--
-- The `settings.category` column has a CHECK constraint listing every valid
-- category. When the `search` category was introduced with the search-config
-- schema (search.regions, search.neighborhoods, search.stay_types, …), the
-- constraint was not extended — so the seed's INSERT for every `search.*`
-- key fails with:
--
--   code: 23514
--   constraint: settings_category_check
--   detail: Failing row contains (..., array, search, ...)
--
-- This migration drops the constraint and recreates it with 'search' added
-- to the allowed list. It is idempotent — safe to re-run.
--
-- The schema-side extension of SETTINGS_CATEGORIES in
-- `packages/shared/src/constants.js` already includes SEARCH — that change
-- was made in the previous round. This migration aligns the DB with the
-- shared schema.
-- ─────────────────────────────────────────────────────────────────────────────

-- Drop the existing constraint (if it exists under the auto-generated name)
ALTER TABLE settings
  DROP CONSTRAINT IF EXISTS settings_category_check;

-- Recreate with 'search' added
ALTER TABLE settings
  ADD CONSTRAINT settings_category_check
  CHECK (
    category IN (
      'general',
      'commission',
      'payment',
      'features',
      'theme',
      'booking',
      'seo',
      'search'
    )
  );