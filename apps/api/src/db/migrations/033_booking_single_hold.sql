-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — Migration 033: one active hold per guest
-- Path: apps/api/src/db/migrations/033_booking_single_hold.sql
--
-- Purpose:
--   A guest can hold AT MOST ONE `pending_payment` booking at a time.
--   If they start a second reservation while the first is still awaiting
--   payment, they are blocking inventory from other guests — which is
--   unfair to hosts and other guests alike. Mature OTAs (Booking.com,
--   Airbnb) enforce a strict "resolve the active hold first" rule.
--
--   The invariant is enforced at the DB level via a partial unique index:
--     - `status = 'pending_payment'` rows for a guest → at most one per guest
--     - `payment_review`, `confirmed`, `cancelled`, etc. → unlimited per guest
--
--   This is defense-in-depth. The service layer also checks before insert
--   and returns a helpful 409 with the existing booking id so the client
--   can route the guest to resolve it. But the partial unique index is
--   the *authoritative* rule — it wins any race condition.
--
-- Why a partial unique index (not a CHECK or trigger):
--   - Partial unique indexes on (guest_id) WHERE status = 'pending_payment'
--     are a native Postgres feature — no trigger, no plpgsql, no extra
--     overhead. The index is tiny (only pending_payment rows) and cheap
--     to maintain.
--   - Violation returns `23505` (unique violation), which the service
--     layer catches and converts to `booking.active_hold_exists`.
--
-- Idempotent: safe to re-run (guards with IF NOT EXISTS).
-- ─────────────────────────────────────────────────────────────────────────────

CREATE UNIQUE INDEX IF NOT EXISTS bookings_one_pending_per_guest
  ON bookings (guest_id)
  WHERE status = 'pending_payment';