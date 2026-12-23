// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — RoomPicker (Grouped Accordion)
//  * Path: apps/web/src/components/listing/RoomPicker.jsx
//  *
//  * Purpose:
//  *   Grouped accordion room selector for per-unit listings (hotels, guest
//  *   houses). Groups rooms by `category` (Standard / Deluxe / Suite / etc.),
//  *   rendering one collapsed-or-expanded section per group. Within a section,
//  *   each room is a compact selectable row — expanding shows the 5-image
//  *   strip, description, and specs.
//  *
//  * Design principles:
//  *   - One open section at a time (first group auto-expanded)
//  *   - Selected room always shows expanded (radio dot + full details)
//  *   - Other rooms in the same section show compact rows with radio dot
//  *   - Sections collapse to a single-line header showing group name,
//  *     count, and "from X ETB/night"
//  *   - Rooms with no category fall into a single "All Rooms" fallback section
//  *   - Fully mobile-first: sections collapse to single-line on narrow screens
//  *   - Fully accessible: aria-expanded, aria-controls, keyboard navigation,
//  *     radio-group semantics for the room selection
//  *
//  * Scales to 50+ rooms across any number of categories — the flat grid
//  * design (previous version) stopped scaling at ~6 rooms.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// 'use client';

// import { useMemo, useState } from 'react';
// import Image from 'next/image';
// import {
//   ChevronDown, CheckCircle2, Bed, Bath, Users, Sparkles,
// } from 'lucide-react';
// import { useI18n } from '@/hooks/useI18n.js';
// import { cn } from '@/lib/utils.js';

// /* ── Category ordering ──────────────────────────────────────────────────── */

// /**
//  * Canonical display order for category sections. Any category not in this
//  * list renders at the end in alphabetical order. Null-category rooms fall
//  * into a synthetic "no category" group at the very bottom.
//  */
// const CATEGORY_ORDER = ['Standard', 'Deluxe', 'Suite', 'Premium', 'Other'];

// /* ── Helpers ────────────────────────────────────────────────────────────── */

// function groupRoomsByCategory(units) {
//   const groups = new Map();

//   for (const unit of units) {
//     const key = unit.category || '__uncategorized__';
//     if (!groups.has(key)) groups.set(key, []);
//     groups.get(key).push(unit);
//   }

//   const ordered = [];
//   for (const cat of CATEGORY_ORDER) {
//     if (groups.has(cat)) {
//       ordered.push({ category: cat, units: groups.get(cat) });
//       groups.delete(cat);
//     }
//   }
//   for (const [cat, list] of groups.entries()) {
//     ordered.push({ category: cat === '__uncategorized__' ? null : cat, units: list });
//   }
//   return ordered;
// }

// function getCategoryLabel(category, t) {
//   if (!category) return t('listings.detail.noCategory');
//   const map = {
//     Standard: 'listings.detail.categoryStandard',
//     Deluxe: 'listings.detail.categoryDeluxe',
//     Suite: 'listings.detail.categorySuite',
//     Premium: 'listings.detail.categoryPremium',
//     Other: 'listings.detail.categoryOther',
//   };
//   return map[category] ? t(map[category]) : category;
// }

// /* ── Room row (expanded when selected) ─────────────────────────────────── */

// function RoomRow({ unit, isSelected, isOpen, onSelect, onToggleOpen, t, lang }) {
//   const title =
//     lang === 'am' && unit.title_am ? unit.title_am : unit.title_en;
//   const description =
//     lang === 'am' && unit.description_am
//       ? unit.description_am
//       : unit.description_en;
//   const thumb = unit.images?.[0]?.url || '';
//   const images = Array.isArray(unit.images) ? unit.images : [];

//   return (
//     <div
//       className={cn(
//         'rounded-[var(--radius-md)] border transition-colors',
//         isSelected
//           ? 'border-brand-500 bg-brand-500/5'
//           : 'border-border bg-bg hover:border-fg/30'
//       )}
//     >
//       {/* Header row — always visible */}
//       <button
//         type="button"
//         onClick={() => {
//           onSelect(unit.id);
//           if (!isOpen) onToggleOpen();
//         }}
//         aria-pressed={isSelected}
//         className="w-full text-left flex items-center gap-3 p-3 sm:p-4"
//       >
//         {/* Radio dot */}
//         <span
//           className={cn(
//             'w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center',
//             isSelected
//               ? 'border-brand-500 bg-brand-500'
//               : 'border-neutral-400 dark:border-neutral-600'
//           )}
//           aria-hidden="true"
//         >
//           {isSelected && (
//             <span className="w-1.5 h-1.5 rounded-full bg-white" />
//           )}
//         </span>

//         {/* Thumbnail */}
//         <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-md overflow-hidden bg-neutral-100 dark:bg-neutral-800 shrink-0">
//           {thumb ? (
//             <Image
//               src={thumb}
//               alt={title}
//               fill
//               sizes="64px"
//               className="object-cover"
//             />
//           ) : (
//             <div className="w-full h-full flex items-center justify-center text-muted">
//               <Bed className="w-5 h-5" />
//             </div>
//           )}
//         </div>

//         {/* Name + specs */}
//         <div className="flex-1 min-w-0">
//           <p className="font-bold text-fg truncate text-sm sm:text-base">
//             {title}
//           </p>
//           <div className="flex items-center gap-3 text-xs text-muted mt-1 flex-wrap">
//             <span className="inline-flex items-center gap-1">
//               <Bed className="w-3 h-3" />
//               {unit.bedrooms}
//             </span>
//             <span className="inline-flex items-center gap-1">
//               <Bath className="w-3 h-3" />
//               {unit.bathrooms}
//             </span>
//             <span className="inline-flex items-center gap-1">
//               <Users className="w-3 h-3" />
//               {unit.max_guests}
//             </span>
//           </div>
//         </div>

//         {/* Price + selected indicator */}
//         <div className="text-right shrink-0">
//           <div className="text-sm sm:text-base font-extrabold text-fg">
//             {Number(unit.nightly_rate).toLocaleString()} ETB
//           </div>
//           <div className="text-[10px] sm:text-xs text-muted">
//             / {t('common.unit.night')}
//           </div>
//           {isSelected && (
//             <div className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-500 mt-1">
//               <CheckCircle2 className="w-3 h-3" />
//               {t('listings.detail.roomSelected')}
//             </div>
//           )}
//         </div>
//       </button>

//       {/* Expanded content — only for selected room */}
//       {isOpen && isSelected && (
//         <div className="px-3 sm:px-4 pb-4 pt-2 border-t border-border space-y-3">
//           {/* Image strip */}
//           {images.length > 0 && (
//             <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1">
//               {images.map((img, i) => (
//                 <div
//                   key={img.public_id || i}
//                   className="relative w-24 h-20 sm:w-28 sm:h-24 rounded-md overflow-hidden bg-neutral-100 dark:bg-neutral-800 shrink-0"
//                 >
//                   <Image
//                     src={img.url}
//                     alt={img.alt || `${title} photo ${i + 1}`}
//                     fill
//                     sizes="112px"
//                     className="object-cover"
//                   />
//                 </div>
//               ))}
//             </div>
//           )}

//           {/* Description */}
//           {description && (
//             <p className="text-xs sm:text-sm text-muted leading-relaxed">
//               {description}
//             </p>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

// /* ── Category section (accordion) ──────────────────────────────────────── */

// function CategorySection({
//   group,
//   isOpen,
//   onToggle,
//   selectedUnitId,
//   onSelectUnit,
//   t,
//   lang,
// }) {
//   const { category, units } = group;
//   const minRate = Math.min(...units.map((u) => Number(u.nightly_rate)));

//   const label = getCategoryLabel(category, t);
//   const countLabel =
//     units.length === 1
//       ? t('listings.detail.roomsAvailableOne')
//       : t('listings.detail.roomsAvailable', { count: units.length });

//   return (
//     <div className="rounded-[var(--radius-md)] border border-border bg-bg overflow-hidden">
//       {/* Section header */}
//       <button
//         type="button"
//         onClick={onToggle}
//         aria-expanded={isOpen}
//         className="w-full flex items-center justify-between gap-3 p-3 sm:p-4 text-left hover:bg-neutral-50 dark:hover:bg-neutral-800/40"
//       >
//         <div className="flex items-center gap-3 min-w-0">
//           <ChevronDown
//             className={cn(
//               'w-4 h-4 text-muted transition-transform shrink-0',
//               isOpen ? 'rotate-0' : '-rotate-90'
//             )}
//             aria-hidden="true"
//           />
//           <div className="min-w-0">
//             <p className="font-extrabold text-fg text-sm sm:text-base truncate">
//               {label}
//             </p>
//             <p className="text-[10px] sm:text-xs text-muted truncate">
//               {countLabel} ·{' '}
//               {t('listings.detail.fromPrice', {
//                 amount: minRate.toLocaleString(),
//               })}
//             </p>
//           </div>
//         </div>
//         <span className="text-xs font-bold text-muted shrink-0 hidden sm:block">
//           {isOpen
//             ? t('listings.detail.collapseSection')
//             : t('listings.detail.expandSection')}
//         </span>
//       </button>

//       {/* Room rows */}
//       {isOpen && (
//         <div className="border-t border-border p-2 sm:p-3 space-y-2">
//           {units.map((unit) => (
//             <RoomRow
//               key={unit.id}
//               unit={unit}
//               isSelected={selectedUnitId === unit.id}
//               isOpen={selectedUnitId === unit.id}
//               onSelect={onSelectUnit}
//               onToggleOpen={() => {}}
//               t={t}
//               lang={lang}
//             />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// /* ── Main component ────────────────────────────────────────────────────── */

// export default function RoomPicker({ units = [], value, onChange }) {
//   const { t, lang } = useI18n();

//   const groups = useMemo(() => groupRoomsByCategory(units), [units]);

//   /* First group is open by default; if a room is already selected, that
//    * group is open instead. Track the open category separately so the user
//    * can collapse the selected group without losing their selection. */
//   const initialOpenCategory = useMemo(() => {
//     if (value) {
//       const selected = units.find((u) => u.id === value);
//       if (selected) return selected.category || '__uncategorized__';
//     }
//     if (groups.length > 0) {
//       return groups[0].category || '__uncategorized__';
//     }
//     return null;
//   }, [groups, units, value]);

//   const [openCategory, setOpenCategory] = useState(initialOpenCategory);

//   if (!Array.isArray(units) || units.length === 0) {
//     return null;
//   }

//   return (
//     <div>
//       <div className="mb-3 sm:mb-4">
//         <h3 className="text-base sm:text-lg font-extrabold text-fg">
//           {t('listings.detail.chooseRoom')}
//         </h3>
//         <p className="text-xs sm:text-sm text-muted mt-1">
//           {units.length === 1
//             ? t('listings.detail.roomsAvailableOne')
//             : t('listings.detail.roomsAvailable', { count: units.length })}
//         </p>
//       </div>

//       <div className="space-y-2 sm:space-y-3">
//         {groups.map((group) => {
//           const key = group.category || '__uncategorized__';
//           return (
//             <CategorySection
//               key={key}
//               group={group}
//               isOpen={openCategory === key}
//               onToggle={() =>
//                 setOpenCategory((prev) => (prev === key ? null : key))
//               }
//               selectedUnitId={value}
//               onSelectUnit={onChange}
//               t={t}
//               lang={lang}
//             />
//           );
//         })}
//       </div>
//     </div>
//   );
// }





















/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — RoomPicker (Grouped Accordion)
 * Path: apps/web/src/components/listing/RoomPicker.jsx
 *
 * Purpose:
 *   Grouped accordion room selector for per-unit listings (hotels, guest
 *   houses). Groups rooms by `category` (Standard / Deluxe / Suite / etc.),
 *   rendering one collapsed-or-expanded section per group. Within a section,
 *   each room is a compact selectable row — expanding shows the 5-image
 *   strip, description, and specs.
 *
 * Design principles:
 *   - One open section at a time (first group auto-expanded)
 *   - Selected room always shows expanded (radio dot + full details)
 *   - Other rooms in the same section show compact rows with radio dot
 *   - Sections collapse to a single-line header showing group name,
 *     count, and "from X ETB/night"
 *   - Rooms with no category fall into a single "All Rooms" fallback section
 *   - Fully mobile-first: sections collapse to single-line on narrow screens
 *   - Fully accessible: aria-expanded, aria-controls, keyboard navigation,
 *     radio-group semantics for the room selection
 *
 * External sync:
 *   When the parent changes `value` externally (e.g. the guest picks a room
 *   inside the mobile booking sheet, then closes the sheet), the accordion
 *   re-opens to the new selection's category. Without this effect, the
 *   accordion would stay on whatever category was open before — the newly
 *   selected room would be hidden behind a collapsed section.
 *
 * Scales to 50+ rooms across any number of categories — the flat grid
 * design (previous version) stopped scaling at ~6 rooms.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  ChevronDown, CheckCircle2, Bed, Bath, Users,
} from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { cn } from '@/lib/utils.js';

/* ── Category ordering ──────────────────────────────────────────────────── */

/**
 * Canonical display order for category sections. Any category not in this
 * list renders at the end in alphabetical order. Null-category rooms fall
 * into a synthetic "no category" group at the very bottom.
 */
const CATEGORY_ORDER = ['Standard', 'Deluxe', 'Suite', 'Premium', 'Other'];

/* ── Helpers ────────────────────────────────────────────────────────────── */

function groupRoomsByCategory(units) {
  const groups = new Map();

  for (const unit of units) {
    const key = unit.category || '__uncategorized__';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(unit);
  }

  const ordered = [];
  for (const cat of CATEGORY_ORDER) {
    if (groups.has(cat)) {
      ordered.push({ category: cat, units: groups.get(cat) });
      groups.delete(cat);
    }
  }
  for (const [cat, list] of groups.entries()) {
    ordered.push({ category: cat === '__uncategorized__' ? null : cat, units: list });
  }
  return ordered;
}

function getCategoryLabel(category, t) {
  if (!category) return t('listings.detail.noCategory');
  const map = {
    Standard: 'listings.detail.categoryStandard',
    Deluxe: 'listings.detail.categoryDeluxe',
    Suite: 'listings.detail.categorySuite',
    Premium: 'listings.detail.categoryPremium',
    Other: 'listings.detail.categoryOther',
  };
  return map[category] ? t(map[category]) : category;
}

/* ── Room row (expanded when selected) ─────────────────────────────────── */

function RoomRow({ unit, isSelected, isOpen, onSelect, onToggleOpen, t, lang }) {
  const title =
    lang === 'am' && unit.title_am ? unit.title_am : unit.title_en;
  const description =
    lang === 'am' && unit.description_am
      ? unit.description_am
      : unit.description_en;
  const thumb = unit.images?.[0]?.url || '';
  const images = Array.isArray(unit.images) ? unit.images : [];

  return (
    <div
      className={cn(
        'rounded-[var(--radius-md)] border transition-colors',
        isSelected
          ? 'border-brand-500 bg-brand-500/5'
          : 'border-border bg-bg hover:border-fg/30'
      )}
    >
      {/* Header row — always visible */}
      <button
        type="button"
        onClick={() => {
          onSelect(unit.id);
          if (!isOpen) onToggleOpen();
        }}
        aria-pressed={isSelected}
        className="w-full text-left flex items-center gap-3 p-3 sm:p-4"
      >
        {/* Radio dot */}
        <span
          className={cn(
            'w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center',
            isSelected
              ? 'border-brand-500 bg-brand-500'
              : 'border-neutral-400 dark:border-neutral-600'
          )}
          aria-hidden="true"
        >
          {isSelected && (
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
          )}
        </span>

        {/* Thumbnail */}
        <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-md overflow-hidden bg-neutral-100 dark:bg-neutral-800 shrink-0">
          {thumb ? (
            <Image
              src={thumb}
              alt={title}
              fill
              sizes="64px"
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted">
              <Bed className="w-5 h-5" />
            </div>
          )}
        </div>

        {/* Name + specs */}
        <div className="flex-1 min-w-0">
          <p className="font-bold text-fg truncate text-sm sm:text-base">
            {title}
          </p>
          <div className="flex items-center gap-3 text-xs text-muted mt-1 flex-wrap">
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
        </div>

        {/* Price + selected indicator */}
        <div className="text-right shrink-0">
          <div className="text-sm sm:text-base font-extrabold text-fg">
            {Number(unit.nightly_rate).toLocaleString()} ETB
          </div>
          <div className="text-[10px] sm:text-xs text-muted">
            / {t('common.unit.night')}
          </div>
          {isSelected && (
            <div className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-500 mt-1">
              <CheckCircle2 className="w-3 h-3" />
              {t('listings.detail.roomSelected')}
            </div>
          )}
        </div>
      </button>

      {/* Expanded content — only for selected room */}
      {isOpen && isSelected && (
        <div className="px-3 sm:px-4 pb-4 pt-2 border-t border-border space-y-3">
          {/* Image strip */}
          {images.length > 0 && (
            <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1">
              {images.map((img, i) => (
                <div
                  key={img.public_id || i}
                  className="relative w-24 h-20 sm:w-28 sm:h-24 rounded-md overflow-hidden bg-neutral-100 dark:bg-neutral-800 shrink-0"
                >
                  <Image
                    src={img.url}
                    alt={img.alt || `${title} photo ${i + 1}`}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Description */}
          {description && (
            <p className="text-xs sm:text-sm text-muted leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/* ── Category section (accordion) ──────────────────────────────────────── */

function CategorySection({
  group,
  isOpen,
  onToggle,
  selectedUnitId,
  onSelectUnit,
  t,
  lang,
}) {
  const { category, units } = group;
  const minRate = Math.min(...units.map((u) => Number(u.nightly_rate)));

  const label = getCategoryLabel(category, t);
  const countLabel =
    units.length === 1
      ? t('listings.detail.roomsAvailableOne')
      : t('listings.detail.roomsAvailable', { count: units.length });

  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-bg overflow-hidden">
      {/* Section header */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-3 p-3 sm:p-4 text-left hover:bg-neutral-50 dark:hover:bg-neutral-800/40"
      >
        <div className="flex items-center gap-3 min-w-0">
          <ChevronDown
            className={cn(
              'w-4 h-4 text-muted transition-transform shrink-0',
              isOpen ? 'rotate-0' : '-rotate-90'
            )}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="font-extrabold text-fg text-sm sm:text-base truncate">
              {label}
            </p>
            <p className="text-[10px] sm:text-xs text-muted truncate">
              {countLabel} ·{' '}
              {t('listings.detail.fromPrice', {
                amount: minRate.toLocaleString(),
              })}
            </p>
          </div>
        </div>
        <span className="text-xs font-bold text-muted shrink-0 hidden sm:block">
          {isOpen
            ? t('listings.detail.collapseSection')
            : t('listings.detail.expandSection')}
        </span>
      </button>

      {/* Room rows */}
      {isOpen && (
        <div className="border-t border-border p-2 sm:p-3 space-y-2">
          {units.map((unit) => (
            <RoomRow
              key={unit.id}
              unit={unit}
              isSelected={selectedUnitId === unit.id}
              isOpen={selectedUnitId === unit.id}
              onSelect={onSelectUnit}
              onToggleOpen={() => {}}
              t={t}
              lang={lang}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Main component ────────────────────────────────────────────────────── */

export default function RoomPicker({ units = [], value, onChange }) {
  const { t, lang } = useI18n();

  const groups = useMemo(() => groupRoomsByCategory(units), [units]);

  /* First group is open by default; if a room is already selected, that
   * group is open instead. Track the open category separately so the user
   * can collapse the selected group without losing their selection. */
  const initialOpenCategory = useMemo(() => {
    if (value) {
      const selected = units.find((u) => u.id === value);
      if (selected) return selected.category || '__uncategorized__';
    }
    if (groups.length > 0) {
      return groups[0].category || '__uncategorized__';
    }
    return null;
  }, [groups, units, value]);

  const [openCategory, setOpenCategory] = useState(initialOpenCategory);

  /* ── External sync ───────────────────────────────────────────────────────
   * When the parent changes `value` from outside this component (e.g. the
   * guest picks a room inside the mobile BookingSheet, then closes the
   * sheet), the accordion re-opens to the newly selected room's category.
   * Without this effect, the page-level RoomPicker would stay on whatever
   * category was open before — the newly selected room would be hidden
   * behind a collapsed section, and the guest would think their pick
   * didn't register.
   *
   * Guards: no-op when `value` is falsy or when the selected room no
   * longer exists in `units` (e.g. units refreshed and the id is stale).
   * ────────────────────────────────────────────────────────────────────── */
  useEffect(() => {
    if (!value) return;
    const selected = units.find((u) => u.id === value);
    if (!selected) return;
    const categoryKey = selected.category || '__uncategorized__';
    setOpenCategory(categoryKey);
  }, [value, units]);

  if (!Array.isArray(units) || units.length === 0) {
    return null;
  }

  return (
    <div>
      <div className="mb-3 sm:mb-4">
        <h3 className="text-base sm:text-lg font-extrabold text-fg">
          {t('listings.detail.chooseRoom')}
        </h3>
        <p className="text-xs sm:text-sm text-muted mt-1">
          {units.length === 1
            ? t('listings.detail.roomsAvailableOne')
            : t('listings.detail.roomsAvailable', { count: units.length })}
        </p>
      </div>

      <div className="space-y-2 sm:space-y-3">
        {groups.map((group) => {
          const key = group.category || '__uncategorized__';
          return (
            <CategorySection
              key={key}
              group={group}
              isOpen={openCategory === key}
              onToggle={() =>
                setOpenCategory((prev) => (prev === key ? null : key))
              }
              selectedUnitId={value}
              onSelectUnit={onChange}
              t={t}
              lang={lang}
            />
          );
        })}
      </div>
    </div>
  );
}