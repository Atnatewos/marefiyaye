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
 * Stay summary card — per-unit vs whole-property:
 *   - Per-unit listings (hotels, guest houses): rich "Your room" card
 *     echoing the RoomPicker selection — header with `YOUR ROOM` label +
 *     `Change room →` link, thumbnail + title, bed/bath/guest specs, rate,
 *     photo strip (up to 5 images), 2-line description. Gives the guest
 *     visual confirmation of exactly what they picked before paying.
 *   - Whole-property listings (apartments, villas, etc.): the sheet header
 *     becomes the property title itself (no generic "Book your stay"),
 *     plus a trust-forward "Entire property" card — location + property
 *     type + specs (bed/bath/guest/furnished) + verified badge if verified
 *     + rate. No photo strip — the property hero is visible dimmed behind
 *     the sheet, so re-showing images would be noise.
 *
 * Room selection — single source of truth:
 *   The page-level <RoomPicker /> is the SOLE writer of `selectedUnitId`.
 *   The sheet shows the selection in the summary card; the `Change room`
 *   link closes the sheet and scrolls back to the RoomPicker. No second
 *   picker inside the sheet — no double-selection.
 *
 * Layout:
 *   ┌────────────────────────────────────────────────┐
 *   │  ░░░░░░░░░ dimmed page (top 8%) ░░░░░░░░░░░░░  │
 *   ├────────────────────────────────────────────────┤
 *   │              ▬▬▬▬ (drag handle)                │
 *   │  [title — "Book your stay" or property name] ✕ │
 *   ├────────────────────────────────────────────────┤
 *   │  ┌──────────────────────────────────────────┐ │
 *   │  │ YOUR ROOM · Change                       │ │
 *   │  │ [img] Standard Room 101                  │ │
 *   │  │       [bed]1 [bath]1 [guest]2            │ │
 *   │  │       3,500 ETB / night                  │ │
 *   │  │ [5-photo strip]                          │ │
 *   │  │ Description (2-line clamp)               │ │
 *   │  └──────────────────────────────────────────┘ │
 *   │  [ BookingWidget — dates, guests, quote ]      │
 *   └────────────────────────────────────────────────┘
 *
 * Stacking:
 *   The sheet sits at `z-[80]` — deliberately BELOW the Modal primitive's
 *   `z-[90]`. This ensures the PaymentModal renders ON TOP of the sheet.
 *
 * Behavior:
 *   - Backdrop click closes
 *   - Escape key closes
 *   - Body scroll locked while open
 *   - Sheet slides in from translateY(100%) → translateY(0)
 *
 * The `widget` prop is the shared <BookingWidget /> element passed by the
 * parent — same instance as the desktop widget (never mounted twice).
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect } from 'react';
import {
  X,
  ChevronRight,
  Bed,
  Bath,
  Users,
  MapPin,
  Building2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Image from 'next/image';
import { useI18n } from '@/hooks/useI18n.js';
import { useConfig } from '@/hooks/useConfig.js';
import { cn } from '@/lib/utils.js';

/* ── Per-unit "Your room" card ──────────────────────────────────────────── */

/**
 * Rich room summary for per-unit bookings — mirrors the RoomPicker's
 * selected card so the guest gets visual confirmation of what they picked
 * right before paying.
 *
 * @param {object} props
 * @param {object} props.unit          — the selected unit row
 * @param {string} props.lang          — 'en' | 'am'
 * @param {() => void} props.onChangeRoom
 * @param {(key: string, vars?: object) => string} props.t
 */
function RoomSummaryCard({ unit, lang, onChangeRoom, t }) {
  const title = lang === 'am' && unit.title_am ? unit.title_am : unit.title_en;
  const description =
    lang === 'am' && unit.description_am
      ? unit.description_am
      : unit.description_en;
  const images = Array.isArray(unit.images) ? unit.images : [];
  const thumb = images[0]?.url || '';

  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-bg overflow-hidden">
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

      {/* Summary row — thumbnail + title + specs + rate */}
      <div className="flex items-start gap-3 p-3">
        <div className="relative w-14 h-14 rounded-md overflow-hidden bg-neutral-100 dark:bg-neutral-800 shrink-0">
          {thumb ? (
            <Image
              src={thumb}
              alt={title}
              fill
              sizes="56px"
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted">
              <Bed className="w-5 h-5" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-extrabold text-fg leading-tight">
            {title}
          </p>
          <div className="flex items-center gap-3 text-[11px] text-muted mt-1 flex-wrap">
            <span className="inline-flex items-center gap-1">
              <Bed className="w-3 h-3" />
              {unit.bedrooms}
            </span>
            <span className="inline-flex items-center gap-1">
              <Bath className="w-3 h-3" />
              {unit.bathrooms}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="w-3 h-3" />
              {unit.max_guests}
            </span>
          </div>
          <p className="text-xs font-bold text-fg mt-1.5">
            {Number(unit.nightly_rate).toLocaleString()} ETB{' '}
            <span className="font-normal text-muted">
              / {t('common.unit.night')}
            </span>
          </p>
        </div>
      </div>

      {/* Photo strip — up to 5 images, horizontally scrollable */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto scrollbar-hide px-3 pb-3">
          {images.slice(0, 5).map((img, i) => (
            <div
              key={img.public_id || i}
              className="relative w-20 h-16 rounded-md overflow-hidden bg-neutral-100 dark:bg-neutral-800 shrink-0"
            >
              <Image
                src={img.url}
                alt={img.alt || `${title} photo ${i + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* Description — 2-line clamp */}
      {description && (
        <div className="px-3 pb-3">
          <p className="text-xs text-muted leading-relaxed line-clamp-2">
            {description}
          </p>
        </div>
      )}
    </div>
  );
}

/* ── Whole-property "Entire property" card ──────────────────────────────── */

/**
 * Trust-forward summary for whole-property bookings. No photo strip —
 * the hero gallery is visible dimmed behind the sheet. Instead this card
 * gives the guest *confidence signals*: where the property is, what type
 * it is, how many people it fits, and whether it's verified.
 *
 * @param {object} props
 * @param {object} props.listing
 * @param {string} props.lang
 * @param {(key: string, vars?: object) => string} props.t
 * @param {Array<object>} props.propertyTypes  — from config
 */
function WholePropertySummaryCard({ listing, lang, t, propertyTypes }) {
  const matchedType = propertyTypes.find(
    (pt) => pt.value === listing.property_type
  );
  const typeLabel = matchedType
    ? lang === 'am'
      ? matchedType.label_am
      : matchedType.label_en
    : listing.property_type;

  const cityLine = [listing.city, listing.subcity]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-bg overflow-hidden">
      {/* Header row — "Entire property" label */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <p className="text-[10px] font-extrabold text-muted uppercase tracking-wider">
          {t('listings.detail.entireProperty')}
        </p>
        {listing.is_verified && (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
            <ShieldCheck className="w-3 h-3" aria-hidden="true" />
            {t('listings.detail.verifiedListing')}
          </span>
        )}
      </div>

      {/* Body — location + type + specs */}
      <div className="p-3 space-y-2.5">
        {/* Location */}
        {cityLine && (
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{cityLine}</span>
          </div>
        )}

        {/* Type chip */}
        {listing.property_type && (
          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 text-[11px] font-bold text-fg">
            <Building2 className="w-3 h-3" aria-hidden="true" />
            {typeLabel}
          </div>
        )}

        {/* Specs row — bed / bath / guests / furnished */}
        <div className="flex items-center gap-3 text-xs text-fg flex-wrap">
          <span className="inline-flex items-center gap-1 font-semibold">
            <Bed className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
            {listing.bedrooms}{' '}
            {listing.bedrooms === 1
              ? t('common.unit.bedroom')
              : t('common.unit.bedrooms')}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold">
            <Bath className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
            {listing.bathrooms}{' '}
            {listing.bathrooms === 1
              ? t('common.unit.bathroom')
              : t('common.unit.bathrooms')}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold">
            <Users className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
            {listing.max_guests}{' '}
            {listing.max_guests === 1
              ? t('common.unit.guest')
              : t('common.unit.guests')}
          </span>
        </div>

        {/* Furnishing badge */}
        {typeof listing.is_furnished === 'boolean' && (
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted">
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            {listing.is_furnished
              ? t('listings.detail.furnished')
              : t('listings.detail.unfurnished')}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Main component ────────────────────────────────────────────────────── */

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
  const { get } = useConfig();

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
  const showRoomCard = isPerUnit && !!selectedUnit;

  const propertyTypes = get('features.property_types_list', []) || [];

  /* Header title — property name for whole-property, generic for per-unit */
  const listingTitle =
    lang === 'am' && listing.title_am ? listing.title_am : listing.title_en;
  const headerTitle = isPerUnit
    ? t('listings.detail.bookingSheetTitle')
    : listingTitle;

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
            {headerTitle}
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
          {showRoomCard ? (
            <RoomSummaryCard
              unit={selectedUnit}
              lang={lang}
              onChangeRoom={onChangeRoom}
              t={t}
            />
          ) : !isPerUnit ? (
            <WholePropertySummaryCard
              listing={listing}
              lang={lang}
              t={t}
              propertyTypes={propertyTypes}
            />
          ) : null}

          <div>{widget}</div>
        </div>
      </div>
    </div>
  );
}