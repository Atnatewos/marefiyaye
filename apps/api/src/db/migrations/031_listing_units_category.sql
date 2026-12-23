-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — 031: listing_units.category
-- Path: apps/api/src/db/migrations/031_listing_units_category.sql
--
-- Purpose:
--   Adds a nullable `category` column to `listing_units` — used by the
--   Grouped Accordion RoomPicker to group rooms into tiers (Standard /
--   Deluxe / Suite / etc.) on the public detail page.
--
--   Categories are host-settable, optional, and constrained to a small
--   whitelist that matches `UNIT_CATEGORIES` in
--   `packages/shared/src/constants.js`.
--
--   Nullable: existing rooms that don't have a category get NULL —
--   the RoomPicker falls back to a single "All Rooms" section for them.
--
-- Idempotent: guarded by IF NOT EXISTS.
-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE listing_units
  ADD COLUMN IF NOT EXISTS category TEXT
  CHECK (category IS NULL OR category IN ('Standard', 'Deluxe', 'Suite', 'Premium', 'Other'));

-- Filtered index — only rows that actually have a category. The RoomPicker
-- groups by category; this index lets that query stay fast even with many
-- ungrouped rooms.
CREATE INDEX IF NOT EXISTS listing_units_category_idx
  ON listing_units (listing_id, category) WHERE category IS NOT NULL;