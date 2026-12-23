/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — BookingWidget
 * Path: apps/web/src/components/booking/BookingWidget.jsx
 *
 * Purpose:
 *   Sticky booking panel. Guest picker dropdown works correctly — escapes
 *   parent clipping, renders above Reserve button, closes on Done or click
 *   outside.
 *
 * Per-unit listings:
 *   When `listing.booking_model === 'per_unit'`, the widget binds to the
 *   room selected in the RoomPicker (`selectedUnitId`). Every quote and
 *   booking call carries `unit_id`. If no room is selected yet, the CTA
 *   is disabled with a hint to pick a room first.
 *
 * `hideRateHeader`:
 *   When the widget is rendered inside the mobile BookingSheet, the sheet's
 *   stay-summary card already shows the property/room title + rate. Set
 *   `hideRateHeader` to `true` so the widget skips its own top line —
 *   otherwise the guest sees the rate twice. Default `false` (desktop
 *   right-column widget keeps its header).
 *
 * Single active hold — the intercept:
 *   A guest can hold AT MOST ONE `pending_payment` booking at a time.
 *   On mount (when authenticated), this widget fetches the guest's active
 *   hold via `GET /me/bookings?status=pending_payment&limit=1`. If a hold
 *   exists, the Reserve CTA is replaced by an intercept card:
 *     "You have an unpaid reservation — Complete payment or Cancel &
 *      book this instead"
 *   The intercept is *informational* — the date picker and guest picker
 *   stay fully functional so the guest can explore this listing while
 *   deciding. The actual Reserve call is guarded both client-side (the
 *   intercept replaces the CTA) and server-side (the service pre-check +
 *   DB unique index enforce the invariant authoritatively).
 *
 *   If a race condition slips through (e.g. another tab of the same guest
 *   created a hold between fetch and click), the server returns
 *   409 booking.active_hold_exists with `details.bookingId` — the widget
 *   catches it and surfaces the same intercept card.
 *
 *   "Cancel & book this instead":
 *     1. POST /bookings/:activeId/cancel — releases the old hold
 *     2. Clear local activeHold state
 *     3. Re-run handleReserve with the current date/guest pick
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import {
  ChevronDown, CreditCard, AlertTriangle, Clock,
} from 'lucide-react';
import { useI18n } from '../../hooks/useI18n.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import { useRouter } from 'next/navigation';
import api from '../../lib/api.js';
import { Button } from '../ui';
import Calendar from './Calendar.jsx';
import GuestPicker from './GuestPicker.jsx';
import PriceBreakdown from './PriceBreakdown.jsx';
import PaymentModal from '../payment/PaymentModal.jsx';
import { BOOKING_MODELS } from '@marefiyaye/shared/constants';

export default function BookingWidget({
  listing,
  selectedUnitId = null,
  units = [],
  hideRateHeader = false,
}) {
  const { t } = useI18n();
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const router = useRouter();

  const isPerUnit = listing.booking_model === BOOKING_MODELS.PER_UNIT;
  const selectedUnit =
    isPerUnit && selectedUnitId
      ? units.find((u) => u.id === selectedUnitId) || null
      : null;

  const [mode, setMode] = useState('short');
  const [checkIn, setCheckIn] = useState(null);
  const [checkOut, setCheckOut] = useState(null);
  const [guests, setGuests] = useState({ adults: 1, children: 0, infants: 0 });
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showGuests, setShowGuests] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [createdBooking, setCreatedBooking] = useState(null);

  /**
   * The guest's currently active `pending_payment` booking (if any).
   * `null` when there's no live hold. Set either by the mount fetch or
   * by catching a 409 booking.active_hold_exists from POST /bookings.
   */
  const [activeHold, setActiveHold] = useState(null);
  const [cancellingHold, setCancellingHold] = useState(false);

  const guestRef = useRef(null);
  const calendarRef = useRef(null);

  /* ── Fetch active hold on mount (when authenticated) ── */
  useEffect(() => {
    if (!isAuthenticated) {
      setActiveHold(null);
      return undefined;
    }
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get(
          '/me/bookings?status=pending_payment&limit=1'
        );
        const rows = Array.isArray(data?.bookings) ? data.bookings : [];
        if (!cancelled) setActiveHold(rows[0] || null);
      } catch {
        /* Silent — the server-side guard is authoritative. */
        if (!cancelled) setActiveHold(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  /* Rate source — unit if per_unit + selected, else listing */
  const rate =
    isPerUnit && selectedUnit
      ? mode === 'short'
        ? Number(selectedUnit.nightly_rate)
        : Number(selectedUnit.monthly_rate)
      : mode === 'short'
        ? Number(listing.short_rate)
        : Number(listing.long_rate);

  const maxGuests =
    isPerUnit && selectedUnit ? selectedUnit.max_guests : listing.max_guests;

  const unitLabel = mode === 'short' ? t('common.unit.night') : t('common.unit.month');

  const totalGuests = guests.adults + guests.children;
  const guestSummary =
    totalGuests === 1
      ? `1 ${t('common.unit.guest')}`
      : `${totalGuests} ${t('common.unit.guests')}`;

  const monthsForLong =
    checkIn && checkOut
      ? Math.max(1, Math.ceil(dayjs(checkOut).diff(dayjs(checkIn), 'month', true)))
      : 1;

  /* ── Quote fetch ── */
  useEffect(() => {
    if (!checkIn) {
      setQuote(null);
      return;
    }
    const run = async () => {
      setLoading(true);
      try {
        const payload = {
          listing_id: listing.id,
          rent_mode: mode,
          check_in: dayjs(checkIn).format('YYYY-MM-DD'),
          check_out: checkOut
            ? dayjs(checkOut).format('YYYY-MM-DD')
            : dayjs(checkIn).add(1, 'day').format('YYYY-MM-DD'),
          guests,
        };
        if (mode === 'long') payload.months = monthsForLong;
        if (isPerUnit && selectedUnitId) payload.unit_id = selectedUnitId;

        const { data } = await api.post('/bookings/quote', payload);
        setQuote(data?.quote || null);
      } catch {
        setQuote(null);
      } finally {
        setLoading(false);
      }
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, checkIn, checkOut, guests, listing.id, selectedUnitId]);

  /* ── Outside-click handlers ── */
  useEffect(() => {
    if (!showGuests) return;
    const onClick = (e) => {
      if (guestRef.current && !guestRef.current.contains(e.target)) {
        setShowGuests(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [showGuests]);

  useEffect(() => {
    if (!showCalendar) return;
    const onClick = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target)) {
        setShowCalendar(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [showCalendar]);

  const canReserve =
    !!checkIn &&
    !!checkOut &&
    !!quote &&
    (!isPerUnit || !!selectedUnitId);

  /**
   * Builds the create-booking payload from current widget state. Extracted
   * so both `handleReserve` and `handleCancelHoldAndReserve` share one
   * source of truth.
   */
  const buildBookingPayload = () => {
    const payload = {
      listing_id: listing.id,
      rent_mode: mode,
      check_in: dayjs(checkIn).format('YYYY-MM-DD'),
      check_out: dayjs(checkOut).format('YYYY-MM-DD'),
      guests,
    };
    if (mode === 'long') payload.months = monthsForLong;
    if (isPerUnit && selectedUnitId) payload.unit_id = selectedUnitId;
    return payload;
  };

  /**
   * Core reserve path — called by both the primary Reserve button and by
   * "Cancel & book this instead" after cancelling the old hold. Throws
   * nothing; catches errors into toasts + intercept state.
   */
  const performReserve = async () => {
    try {
      const { data } = await api.post('/bookings', buildBookingPayload());
      setCreatedBooking(data.booking);
      setShowPayment(true);
    } catch (err) {
      /* Server-side single-hold guard tripped (race with another tab) —
         surface the same intercept card with the competing hold. */
      if (err?.code === 'booking.active_hold_exists' && err?.details) {
        const d = err.details;
        setActiveHold({
          id: d.bookingId,
          code: d.bookingCode,
          hold_expires_at: d.holdExpiresAt,
          listing_title_en: d.listingTitleEn,
        });
        return;
      }
      toast.error(err.message || 'Could not create booking');
    }
  };

  const handleReserve = async () => {
    if (!isAuthenticated) {
      toast.info('Please log in to book');
      router.push('/login');
      return;
    }
    if (!canReserve) {
      if (isPerUnit && !selectedUnitId) {
        toast.error(t('errors.booking.unitRequired'));
      } else {
        toast.error('Pick your dates first');
      }
      return;
    }
    await performReserve();
  };

  /**
   * "Cancel & book this instead" — cancels the guest's active hold, clears
   * the intercept, then re-fires the reserve with the current selection.
   */
  const handleCancelHoldAndReserve = async () => {
    if (!activeHold?.id) return;
    setCancellingHold(true);
    try {
      await api.post(`/bookings/${activeHold.id}/cancel`, {});
      setActiveHold(null);
      toast.success(t('booking.activeHold.cancelled'));
      /* Re-run the reserve with the guest's current pick. */
      await performReserve();
    } catch (err) {
      toast.error(err.message || t('errors.generic'));
    } finally {
      setCancellingHold(false);
    }
  };

  const handleGoToActiveHold = () => {
    if (activeHold?.id) router.push(`/bookings/${activeHold.id}`);
  };

  /* Format a live countdown if the active hold carries one. */
  const activeHoldCountdown = (() => {
    if (!activeHold?.hold_expires_at) return null;
    const ms = new Date(activeHold.hold_expires_at).getTime() - Date.now();
    if (Number.isNaN(ms) || ms <= 0) return null;
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  })();

  return (
    <>
      <div className="bg-bg border border-border rounded-lg p-4 sm:p-6 shadow-card sm:sticky sm:top-24">
        <div className="space-y-4">
          {/* Price — hidden inside the mobile sheet (StaySummaryCard shows it) */}
          {!hideRateHeader && (
            <div className="flex items-baseline justify-between pb-3 border-b border-border">
              <div>
                <span className="text-2xl font-extrabold text-fg">
                  {rate.toLocaleString()} ETB
                </span>
                <span className="text-sm text-muted"> / {unitLabel}</span>
              </div>
              {isPerUnit && selectedUnit && (
                <span className="text-xs font-bold text-brand-500 truncate ml-2">
                  {selectedUnit.title_en}
                </span>
              )}
            </div>
          )}

          {/* Per-unit hint when no room selected */}
          {isPerUnit && !selectedUnitId && (
            <div className="p-3 rounded-md bg-warning-bg text-warning-fg text-xs font-semibold">
              {t('listings.detail.chooseRoomHint', { count: units.length })}
            </div>
          )}

          {/* Active hold intercept — replaces the Reserve CTA */}
          {activeHold ? (
            <div className="p-4 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 space-y-3">
              <div className="flex items-start gap-2">
                <AlertTriangle
                  className="w-5 h-5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-amber-900 dark:text-amber-100">
                    {t('booking.activeHold.title')}
                  </p>
                  <p className="text-xs text-amber-800 dark:text-amber-200 mt-1">
                    {t('booking.activeHold.desc')}
                  </p>
                  {activeHold.listing_title_en && (
                    <p className="text-xs font-semibold text-amber-900 dark:text-amber-100 mt-1 truncate">
                      {activeHold.listing_title_en}
                      {activeHold.code ? ` · ${activeHold.code}` : ''}
                    </p>
                  )}
                </div>
                {activeHoldCountdown && (
                  <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-200/60 dark:bg-amber-900/60 shrink-0">
                    <Clock
                      className="w-3 h-3 text-amber-800 dark:text-amber-200"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-extrabold text-amber-900 dark:text-amber-100 tabular-nums">
                      {activeHoldCountdown}
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2">
                <Button
                  variant="primary"
                  size="md"
                  fullWidth
                  leftIcon={CreditCard}
                  onClick={handleGoToActiveHold}
                >
                  {t('booking.activeHold.complete')}
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  fullWidth
                  loading={cancellingHold}
                  onClick={handleCancelHoldAndReserve}
                >
                  {t('booking.activeHold.cancelAndBook')}
                </Button>
              </div>
            </div>
          ) : null}

          {/* Mode tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-md text-xs font-bold text-center">
            <button
              type="button"
              onClick={() => setMode('short')}
              className={`py-2 rounded ${mode === 'short' ? 'bg-bg shadow-sm text-fg' : 'text-muted'}`}
            >
              {t('listings.widget.tabShort')}
            </button>
            <button
              type="button"
              onClick={() => setMode('long')}
              className={`py-2 rounded ${mode === 'long' ? 'bg-bg shadow-sm text-fg' : 'text-muted'}`}
            >
              {t('listings.widget.tabLong')}
            </button>
          </div>

          {/* Dates + guests */}
          <div className="border border-border rounded-md">
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                setShowCalendar((v) => !v);
                setShowGuests(false);
              }}
              onKeyDown={(e) => e.key === 'Enter' && setShowCalendar((v) => !v)}
              className="grid grid-cols-2 divide-x divide-border cursor-pointer"
            >
              <div className="p-3">
                <span className="block text-[10px] font-extrabold text-fg uppercase tracking-wider">
                  {t('listings.widget.checkIn')}
                </span>
                <span className="block text-sm font-semibold text-fg mt-0.5">
                  {checkIn ? dayjs(checkIn).format('MMM D') : t('listings.widget.addDate')}
                </span>
              </div>
              <div className="p-3">
                <span className="block text-[10px] font-extrabold text-fg uppercase tracking-wider">
                  {t('listings.widget.checkOut')}
                </span>
                <span className="block text-sm font-semibold text-fg mt-0.5">
                  {checkOut ? dayjs(checkOut).format('MMM D') : t('listings.widget.addDate')}
                </span>
              </div>
            </div>

            <div ref={guestRef} className="relative border-t border-border">
              <button
                type="button"
                onClick={() => {
                  setShowGuests((v) => !v);
                  setShowCalendar(false);
                }}
                className="w-full p-3 text-left flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-800/50 rounded-b-md"
              >
                <div>
                  <span className="block text-[10px] font-extrabold text-fg uppercase tracking-wider">
                    {t('listings.widget.guests')}
                  </span>
                  <span className="block text-sm font-semibold text-fg mt-0.5">
                    {guestSummary}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-muted transition-transform ${showGuests ? 'rotate-180' : ''}`}
                />
              </button>

              {showGuests && (
                <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-bg border border-border rounded-lg shadow-modal">
                  <GuestPicker
                    value={guests}
                    onChange={setGuests}
                    onDone={() => setShowGuests(false)}
                    maxGuests={maxGuests}
                  />
                </div>
              )}
            </div>
          </div>

          {showCalendar && (
            <div ref={calendarRef} className="border border-border rounded-md p-3 bg-bg">
              <Calendar
                checkIn={checkIn}
                checkOut={checkOut}
                onChange={({ checkIn: ci, checkOut: co }) => {
                  setCheckIn(ci);
                  setCheckOut(co);
                  if (ci && co) setShowCalendar(false);
                }}
              />
            </div>
          )}

          {/* Reserve CTA — hidden while the intercept card is showing */}
          {!activeHold && (
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleReserve}
              disabled={loading || !canReserve}
              leftIcon={CreditCard}
            >
              {t('listings.widget.reserveCta')}
            </Button>
          )}

          <p className="text-xs text-muted text-center">
            {t('listings.widget.paymentNote')}
          </p>

          {quote && (
            <div className="pt-3 border-t border-border">
              <PriceBreakdown quote={quote} />
            </div>
          )}
        </div>
      </div>

      {createdBooking && (
        <PaymentModal
          open={showPayment}
          onClose={() => setShowPayment(false)}
          booking={createdBooking}
        />
      )}
    </>
  );
}