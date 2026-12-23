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
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { ChevronDown, CreditCard } from 'lucide-react';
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

  const guestRef = useRef(null);
  const calendarRef = useRef(null);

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

    const payload = {
      listing_id: listing.id,
      rent_mode: mode,
      check_in: dayjs(checkIn).format('YYYY-MM-DD'),
      check_out: dayjs(checkOut).format('YYYY-MM-DD'),
      guests,
    };
    if (mode === 'long') payload.months = monthsForLong;
    if (isPerUnit && selectedUnitId) payload.unit_id = selectedUnitId;

    try {
      const { data } = await api.post('/bookings', payload);
      setCreatedBooking(data.booking);
      setShowPayment(true);
    } catch (err) {
      toast.error(err.message || 'Could not create booking');
    }
  };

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