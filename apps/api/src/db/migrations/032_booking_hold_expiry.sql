-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — Migration 032: booking soft-hold expiry
-- Path: apps/api/src/db/migrations/032_booking_hold_expiry.sql
--
-- Purpose:
--   Adds a `hold_expires_at` column to `bookings` so the platform can
--   distinguish between a *soft hold* (guest clicked Reserve but hasn't
--   paid — holds the dates for a limited window) and a *committed hold*
--   (guest submitted a payment receipt — admin review, no timer).
--
--   The invariant:
--     - `pending_payment` rows carry a non-NULL `hold_expires_at`
--       = created_at + config.booking.hold_minutes (default 30 min).
--     - `payment_review`, `confirmed`, `completed`, `cancelled`,
--       `refunded` rows have `hold_expires_at = NULL`.
--
--   Enforcement:
--     - `sweepExpiredHolds()` in `booking.service.js` runs lazily on read
--       paths (quote, create, list) — it flips any `pending_payment` row
--       whose `hold_expires_at < now()` to `cancelled` with a
--       `cancellation_reason = 'Payment hold expired'`. That releases the
--       dates from the exclusion constraint (migrations 015 / 029) back
--       into the available pool.
--     - The exclusion constraints themselves remain unchanged — they still
--       block overlapping `pending_payment` rows while the hold is live.
--       Once the sweeper cancels the row, the constraint no longer blocks.
--
-- Backfill:
--   Existing `pending_payment` rows (from before this migration) get a
--   hold expiry of `created_at + 30 minutes`. Any that already passed will
--   be cancelled on the next sweep — no manual cleanup required.
--
-- Idempotent: safe to re-run (guards with IF NOT EXISTS).
-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS hold_expires_at TIMESTAMPTZ;

-- Backfill existing pending_payment rows so they have a hold timer going
-- forward. Uses a fixed 30-minute default — the actual configured value
-- (`booking.hold_minutes`) applies only to new bookings created after this
-- migration. A one-time historical backfill is the right thing here: it
-- prevents pre-migration rows from being hold-less forever.
UPDATE bookings
   SET hold_expires_at = created_at + INTERVAL '30 minutes'
 WHERE status = 'pending_payment'
   AND hold_expires_at IS NULL;

-- Sweep index — the sweeper runs one indexed UPDATE per read path.
-- Partial index keeps the footprint tiny (most rows are confirmed/cancelled).
CREATE INDEX IF NOT EXISTS bookings_pending_hold_idx
  ON bookings (hold_expires_at)
  WHERE status = 'pending_payment';