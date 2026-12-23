/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — MobileBookingBar
 * Path: apps/web/src/components/booking/MobileBookingBar.jsx
 *
 * Purpose:
 *   Sticky bottom bar (mobile only, hidden at `lg+`) — shows the current
 *   rate + room selection state and a CTA that opens the BookingSheet.
 *
 *   The bar is stateless — it does NOT own date/quote state. That state
 *   lives in the BookingWidget rendered inside the sheet. The bar only
 *   knows:
 *     - `listing`, `selectedUnit`, `units` — for the rate display
 *     - `onOpenSheet` — the callback when the user taps the Reserve CTA
 *     - `onChangeRoom` — the callback when the user taps the room name
 *
 *   On per-unit listings, the room title is a clickable button. Tapping
 *   it calls `onChangeRoom` — the parent (DetailClient) closes the sheet
 *   (no-op if it's not open) and scrolls to the page-level RoomPicker.
 *   This makes the bar a natural "change room" entry point without a
 *   second picker inside the sheet.
 *
 *   On mobile, this is the guest's primary path into the booking flow.
 *   The desktop widget is hidden (`hidden lg:block`) so the two never
 *   duplicate state.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { CreditCard, Pencil } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { BOOKING_MODELS } from '@marefiyaye/shared/constants';

/**
 * @param {object} props
 * @param {object} props.listing
 * @param {object|null} props.selectedUnit
 * @param {Array<object>} props.units
 * @param {() => void} props.onOpenSheet
 * @param {() => void} props.onChangeRoom
 */
export default function MobileBookingBar({
  listing,
  selectedUnit,
  units,
  onOpenSheet,
  onChangeRoom,
}) {
  const { t, lang } = useI18n();

  const isPerUnit = listing.booking_model === BOOKING_MODELS.PER_UNIT;
  const hasRoom = !isPerUnit || !!selectedUnit;

  const rate = selectedUnit
    ? Number(selectedUnit.nightly_rate)
    : Number(listing.short_rate);

  const unitLabel = t('common.unit.night');

  const roomTitle = selectedUnit
    ? lang === 'am' && selectedUnit.title_am
      ? selectedUnit.title_am
      : selectedUnit.title_en
    : listing.title_en;

  return (
    <div
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-bg border-t border-border shadow-modal"
      role="region"
      aria-label={t('listings.detail.mobileBookingBar')}
    >
      <div className="px-3 py-3 sm:px-4 flex items-center gap-3">
        {/* Left — price + room / hint */}
        <div className="min-w-0 flex-1">
          {hasRoom ? (
            <>
              <p className="text-sm font-extrabold text-fg leading-tight truncate">
                {rate.toLocaleString()} ETB{' '}
                <span className="font-normal text-muted text-xs">
                  / {unitLabel}
                </span>
              </p>

              {/* Room name — clickable on per-unit listings so the guest can
                  jump straight to the RoomPicker. On whole-property listings
                  there's nothing to change, so it's a static line. */}
              {isPerUnit && selectedUnit ? (
                <button
                  type="button"
                  onClick={onChangeRoom}
                  className="group mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted hover:text-brand-500 transition-colors max-w-full"
                >
                  <span className="truncate">{roomTitle}</span>
                  <Pencil
                    className="w-3 h-3 shrink-0 opacity-60 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                  <span className="sr-only">
                    {t('listings.detail.changeRoom')}
                  </span>
                </button>
              ) : (
                <p className="text-[11px] text-muted truncate mt-0.5">
                  {listing.title_en}
                </p>
              )}
            </>
          ) : (
            <>
              <p className="text-sm font-bold text-fg leading-tight truncate">
                {t('listings.detail.chooseRoomFirst')}
              </p>
              <p className="text-[11px] text-muted truncate mt-0.5">
                {t('listings.detail.chooseRoomHint', { count: units.length })}
              </p>
            </>
          )}
        </div>

        {/* Right — CTA */}
        <button
          type="button"
          onClick={onOpenSheet}
          disabled={!hasRoom}
          className={`h-11 px-4 rounded-md text-sm font-bold inline-flex items-center gap-2 transition-colors shrink-0 ${
            hasRoom
              ? 'bg-brand-500 text-white hover:bg-brand-600 active:bg-brand-700'
              : 'bg-neutral-200 dark:bg-neutral-800 text-muted cursor-not-allowed'
          }`}
        >
          <CreditCard className="w-4 h-4" aria-hidden="true" />
          <span>
            {hasRoom ? t('listings.detail.reserve') : t('listings.detail.selectRoom')}
          </span>
        </button>
      </div>
    </div>
  );
}