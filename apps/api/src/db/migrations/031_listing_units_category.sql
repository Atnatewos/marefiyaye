-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — Migration 031: listing_units category
-- Path: apps/api/src/db/migrations/031_listing_units_category.sql
--
-- Purpose:
--   The public RoomPicker groups rooms by a tier label (Standard / Deluxe /
--   Suite / Premium / Other). This migration adds the `category` column
--   the frontend already reads.
--
--   The column is nullable — rooms without a category fall into the
--   "All Rooms" fallback section in the RoomPicker.
--
--   Backfill: the seed for Fitche Grand Hotel will assign tiers when it
--   runs. Existing rooms created before this migration will have NULL
--   category and appear under "All Rooms" until a host assigns one.
-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE listing_units
  ADD COLUMN IF NOT EXISTS category TEXT
    CHECK (category IS NULL OR category IN ('Standard', 'Deluxe', 'Suite', 'Premium', 'Other'));

CREATE INDEX IF NOT EXISTS listing_units_category_idx
  ON listing_units (listing_id, category)
  WHERE category IS NOT NULL;