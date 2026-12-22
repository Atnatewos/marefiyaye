-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — 024: Impersonation log session tracking
-- Path: apps/api/src/db/migrations/024_impersonation_logs_indexes.sql
--
-- Purpose:
--   Migration 001 created `impersonation_logs` but nothing wrote to it. This
--   migration adds a unique "open session" guard so stop-impersonation can
--   reliably close the exact log row that start-impersonation opened, plus
--   an index for the audit-log-style "recent impersonations" view.
--
-- Idempotent: all guards use IF NOT EXISTS.
-- ─────────────────────────────────────────────────────────────────────────────

-- A user can only have one *open* impersonation session at a time. The partial
-- unique index encodes that: two active rows for the same (admin, target) are
-- rejected, but historical (ended_at IS NOT NULL) rows are unrestricted.
CREATE UNIQUE INDEX IF NOT EXISTS impersonation_logs_open_unique
  ON impersonation_logs (admin_id, target_user_id)
  WHERE ended_at IS NULL;

-- Lookup the open session for an admin during stop-impersonation.
CREATE INDEX IF NOT EXISTS impersonation_logs_open_admin_idx
  ON impersonation_logs (admin_id)
  WHERE ended_at IS NULL;

-- "Recent impersonations" admin view.
CREATE INDEX IF NOT EXISTS impersonation_logs_started_desc_idx
  ON impersonation_logs (started_at DESC);