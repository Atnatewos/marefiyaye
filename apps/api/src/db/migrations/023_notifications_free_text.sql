-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — Migration 023: Admin-authored notification free-text
-- Path: apps/api/src/db/migrations/023_notifications_free_text.sql
--
-- Purpose:
--   Admin-authored notifications are not i18n-keyed — the admin types the
--   title and body in EN and AM directly. This migration adds four free-text
--   columns so a single `notifications` row can carry either:
--     - an i18n-key reference (system notifications, existing rows)
--     - free-text content (admin-authored notifications)
--
--   The controller checks which path applies at render time.
--
--   Backwards-compatible: every existing row keeps its i18n keys and the
--   new columns are NULL.
--
-- Also adds a `priority` field so admin can flag urgent messages.
-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE notifications
  ADD COLUMN IF NOT EXISTS title_en TEXT,
  ADD COLUMN IF NOT EXISTS title_am TEXT,
  ADD COLUMN IF NOT EXISTS body_en  TEXT,
  ADD COLUMN IF NOT EXISTS body_am  TEXT,
  ADD COLUMN IF NOT EXISTS priority TEXT NOT NULL DEFAULT 'normal'
    CHECK (priority IN ('low', 'normal', 'high', 'urgent'));

CREATE INDEX IF NOT EXISTS notifications_priority_idx
  ON notifications (user_id, priority)
  WHERE is_read = FALSE;
