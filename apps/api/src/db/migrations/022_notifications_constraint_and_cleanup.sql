-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — Migration 022: Notifications settings category
-- Path: apps/api/src/db/migrations/022_notifications_constraint_and_cleanup.sql
--
-- Purpose:
--   Extends the `settings_category_check` constraint to allow the new
--   `notifications` category so the God Panel can store notification
--   configuration. This is the same pattern used in migration 021 for the
--   `search` category.
-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE settings DROP CONSTRAINT IF EXISTS settings_category_check;

ALTER TABLE settings ADD CONSTRAINT settings_category_check
  CHECK (category IN (
    'general', 'commission', 'payment', 'features',
    'theme', 'booking', 'seo', 'search', 'notifications'
  ));