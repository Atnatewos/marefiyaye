/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — BookingSheet
 * Path: apps/web/src/components/booking/BookingSheet.jsx
 *
 * Purpose:
 *   Bottom sheet (mobile only) that slides up from the bottom of the screen
 *   when the guest taps the sticky bar. The sheet occupies 92% of the
 *   viewport — the top 8% peeks through dimmed, giving the guest visual
 *   context that there's a page behind it while maximizing usable space.
 *
 * Room selection — single source of truth:
 *   The guest already picked a room on the property detail page (via the
 *   page-level <RoomPicker />). The sheet does NOT re-render the picker —
 *   that would duplicate the selection UX and split the state ownership
 *   across two surfaces. Instead, the sheet shows a compact "Your room"
 *   summary card with a "Change room" link that closes the sheet and
 *   scrolls the page to the RoomPicker. The guest gets full control without
 *   a redundant accordion inside a modal.
 *
 *   For whole-property listings (`booking_model !== 'per_unit'`) no room
 *   summary is shown — the sheet is purely dates + guests + price + CTA.
 *
 * Layout:
 *   ┌────────────────────────────────────────────────┐
 *   │  ░░░░░░░░░ dimmed page (top 8%) ░░░░░░░░░░░░░  │
 *   ├────────────────────────────────────────────────┤
 *   │              ▬▬▬▬ (drag handle)                │
 *   │  Book your stay                            ✕  │  ← pinned header
 *   ├────────────────────────────────────────────────┤
 *   │  ┌──────────────────────────────────────────┐ │
 *   │  │ Your room · Change                       │ │  ← compact summary (per-unit)
 *   │  │ [img] Standard Room 101   3,500 ETB/night│ │
 *   │  └──────────────────────────────────────────┘ │
 *   │  [ BookingWidget — dates, guests, quote ]      │
 *   └────────────────────────────────────────────────┘
 *
 * Stacking:
 *   The sheet sits at `z-[80]` — deliberately BELOW the Modal primitive's
 *   `z-[90]`. This ensures that when the guest reserves a booking inside
 *   the sheet, the PaymentModal (which portals to `document.body`) renders
 *   ON TOP of the sheet, not behind it.
 *
 * Behavior:
 *   - Backdrop click closes
 *   - Escape key closes
 *   - Body scroll locked while open
 *   - Sheet slides in from translateY(100%) → translateY(0)
 *   - Sheet has rounded top corners + shadow
 *   - No drag-to-dismiss gesture (dismiss via X, backdrop, or Escape)
 *
 * The `widget` prop is the shared <BookingWidget /> element passed by the
 * parent — same instance as the desktop widget (never mounted twice).
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect } from 'react';
import { X, ChevronRight, Bed } from 'lucide-react';
import Image from 'next/image';
import { useI18n } from '@/hooks/useI18n.js';
import { cn } from '@/lib/utils.js';

/**
 * Compact room summary row shown at the top of the sheet body.
 *
 * Displays the currently selected room (thumbnail + title + rate) and a
 * "Change" affordance. The Change action delegates to the parent's
 * `onChangeRoom` callback — the parent is responsible for closing the
 * sheet and scrolling the page back to the RoomPicker. Keeping the sheet
 * unaware of how "change" is implemented keeps both components decoupled.
 *
 * @param {object} props
 * @param {object} props.unit      — the selected unit row
 * @param {string} props.lang      — 'en' | 'am'
 * @param {() => void} props.onChangeRoom
 * @param {(key: string, vars?: object) => string} props.t
 */
function RoomSummaryCard({ unit, lang, onChangeRoom, t }) {
  const title = lang === 'am' && unit.title_am ? unit.title_am : unit.title_en;
  const thumb = unit.images?.[0]?.url || '';

  return (
    <div className="rounded-lg border border-border bg-neutral-50 dark:bg-neutral-800/40 overflow-hidden">
      {/* Header row — label + change link */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <p className="text-[10px] font-extrabold text-muted uppercase tracking-wider">
          {t('listings.detail.yourRoom')}
        </p>
        <button
          type="button"
          onClick={onChangeRoom}
          className="text-[11px] font-bold text-brand-500 hover:text-brand-600 inline-flex items-center gap-0.5 transition-colors"
        >
          {t('listings.detail.changeRoom')}
          <ChevronRight className="w-3 h-3" aria-hidden="true" />
        </button>
      </div>

      {/* Body row — thumbnail + title + rate */}
      <div className="flex items-center gap-3 p-3">
        <div className="relative w-12 h-12 rounded-md overflow-hidden bg-neutral-200 dark:bg-neutral-700 shrink-0">
          {thumb ? (
            <Image
              src={thumb}
              alt={title}
              fill
              sizes="48px"
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted">
              <Bed className="w-4 h-4" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-fg truncate">{title}</p>
          <p className="text-xs text-muted">
            {Number(unit.nightly_rate).toLocaleString()} ETB /{' '}
            {t('common.unit.night')}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * @param {object} props
 * @param {boolean} props.open
 * @param {() => void} props.onClose
 * @param {object} props.listing
 * @param {object|null} props.selectedUnit  — resolved selected room (per-unit only)
 * @param {() => void} props.onChangeRoom   — close sheet + scroll to page RoomPicker
 * @param {React.ReactNode} props.widget    — the BookingWidget element
 */
export default function BookingSheet({
  open,
  onClose,
  listing,
  selectedUnit = null,
  onChangeRoom,
  widget,
}) {
  const { t, lang } = useI18n();

  /* Escape closes the sheet */
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  /* Lock body scroll while the sheet is open */
  useEffect(() => {
    if (!open) return undefined;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  const isPerUnit = listing.booking_model === 'per_unit';
  const showRoomSummary = isPerUnit && !!selectedUnit;

  return (
    <div
      className={cn(
        'lg:hidden fixed inset-0 z-[80] transition-opacity duration-200',
        open
          ? 'opacity-100 pointer-events-auto'
          : 'opacity-0 pointer-events-none'
      )}
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-sheet-title"
    >
      {/* Backdrop — covers full viewport */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet — anchored to bottom, 92% of viewport height */}
      <div
        className={cn(
          'absolute inset-x-0 bottom-0 h-[92vh]',
          'flex flex-col bg-bg border-t border-border',
          'rounded-t-2xl shadow-modal',
          'transition-transform duration-200 ease-out',
          open ? 'translate-y-0' : 'translate-y-full'
        )}
        style={{ backgroundColor: 'rgb(var(--color-bg))' }}
      >
        {/* Drag handle pill — visual affordance */}
        <div className="flex justify-center pt-2 pb-1 shrink-0">
          <span
            className="w-10 h-1 rounded-full bg-neutral-300 dark:bg-neutral-600"
            aria-hidden="true"
          />
        </div>

        {/* Pinned header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border shrink-0">
          <h2
            id="booking-sheet-title"
            className="text-base font-extrabold text-fg truncate"
          >
            {t('listings.detail.bookingSheetTitle')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('listings.detail.bookingSheetClose')}
            className="w-10 h-10 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 scrollbar-thin">
          {showRoomSummary && (
            <RoomSummaryCard
              unit={selectedUnit}
              lang={lang}
              onChangeRoom={onChangeRoom}
              t={t}
            />
          )}

          <div>{widget}</div>
        </div>
      </div>
    </div>
  );
}