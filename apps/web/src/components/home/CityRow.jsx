/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — CityRow
 * Path: apps/web/src/components/home/CityRow.jsx
 *
 * Purpose:
 *   One horizontal row of listings for a single city. Airbnb's
 *   "Popular homes in {city}" pattern:
 *     - Section title with a trailing arrow (links to /stays filtered by city)
 *     - Horizontal scroll of listing cards
 *     - Prev/Next scroll buttons on desktop (top-right of the row)
 *     - Natural swipe scroll on mobile
 *
 *   Horizontal scroll implementation:
 *     - `flex overflow-x-auto scrollbar-hide snap-x snap-mandatory`
 *     - Each card: `shrink-0 w-[240px] sm:w-[280px] snap-start`
 *     - Scroll buttons call `scrollBy({ left: ±0.8 * clientWidth, behavior: 'smooth' })`
 *     - Buttons disable at scroll ends (tracked via onScroll + ResizeObserver)
 *
 *   Row title links to /stays filtered by this city's location_code. That's
 *   the "→" affordance — click the title, see all listings in this city.
 *
 *   If the row has only 1–2 cards (like today with your seed data), the
 *   scroll buttons are hidden because `canLeft && canRight` are false —
 *   no useless controls for a short row.
 *
 * Props:
 *   city        — { value, label, subtitle, icon, tint, location_code }
 *   listings    — array of listing objects (already filtered to this city)
 *   totalCount  — total listings in this city (may exceed the visible slice)
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import PropertyCard from '@/components/listings/PropertyCard.jsx';
import { cn } from '@/lib/utils.js';

export default function CityRow({ city, listings = [], totalCount = 0 }) {
  const { t } = useI18n();
  const scrollRef = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  /**
   * Updates the scroll-button enabled state. Called on mount, on scroll,
   * and on resize.
   */
  const updateScrollButtons = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollButtons();
    const el = scrollRef.current;
    if (!el) return;

    /* Re-check whenever the row size changes (e.g. on window resize) */
    const observer = new ResizeObserver(updateScrollButtons);
    observer.observe(el);

    return () => observer.disconnect();
  }, [listings.length]);

  const scroll = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    /* Scroll by ~80% of the visible width — most of one full row,
     * but leaves a partial peek of the next card as a hint. */
    const amount = el.clientWidth * 0.8;
    el.scrollBy({ left: dir * amount, behavior: 'smooth' });
  };

  /* The list of listings to display — cap at 12 per row to keep DOM light.
   * 12 is the max that fits the config's default_limit and gives users
   * enough to scroll without infinite content. */
  const visibleListings = listings.slice(0, 12);

  /* Show the "view all" arrow in the title if there are more listings
   * than the row shows — signals "click to see everything". */
  const hasMore = totalCount > visibleListings.length;

  const staysLink = city.location_code
    ? `/stays?city_code=${encodeURIComponent(city.location_code)}`
    : `/stays?location=${encodeURIComponent(city.label)}`;

  return (
    <section aria-labelledby={`city-row-${city.value}`} className="relative">
      {/* Row header — title link on left, scroll buttons on right */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <Link
          href={staysLink}
          id={`city-row-${city.value}`}
          className="group inline-flex items-center gap-1.5 text-lg sm:text-xl font-extrabold text-fg hover:text-brand-500 transition-colors"
        >
          <span>{t('home.cityRow.titlePrefix', { city: city.label })}</span>
          <ArrowRight
            className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>

        {/* Scroll controls — hidden on mobile (swipe works naturally) and
         *  hidden when the row doesn't need scrolling */}
        {(canLeft || canRight) && (
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scroll(-1)}
              disabled={!canLeft}
              aria-label={t('home.cityRow.scrollPrev')}
              className={cn(
                'w-8 h-8 rounded-full border border-border bg-bg',
                'flex items-center justify-center',
                'transition-all',
                canLeft
                  ? 'hover:border-fg hover:shadow-sm text-fg'
                  : 'opacity-30 cursor-not-allowed'
              )}
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              disabled={!canRight}
              aria-label={t('home.cityRow.scrollNext')}
              className={cn(
                'w-8 h-8 rounded-full border border-border bg-bg',
                'flex items-center justify-center',
                'transition-all',
                canRight
                  ? 'hover:border-fg hover:shadow-sm text-fg'
                  : 'opacity-30 cursor-not-allowed'
              )}
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Horizontal scroll of listing cards */}
      <div
        ref={scrollRef}
        onScroll={updateScrollButtons}
        className="flex gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory -mx-1 px-1 pb-1"
      >
        {visibleListings.map((listing) => (
          <div
            key={listing.id}
            className="shrink-0 w-[240px] sm:w-[280px] snap-start"
          >
            <PropertyCard listing={listing} />
          </div>
        ))}

        {/* If there are more listings than we showed, append a "view all" tile */}
        {hasMore && (
          <Link
            href={staysLink}
            className="shrink-0 w-[240px] sm:w-[280px] snap-start flex items-center justify-center rounded-lg border border-dashed border-border bg-neutral-50 dark:bg-neutral-900/40 hover:border-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10 transition-colors p-6"
          >
            <div className="text-center">
              <ArrowRight className="w-8 h-8 mx-auto text-brand-500" aria-hidden="true" />
              <p className="text-sm font-bold text-fg mt-2">
                {t('home.cityRow.viewAll')}
              </p>
              <p className="text-xs text-muted mt-0.5">
                {t('home.cityRow.viewAllCount', { count: totalCount })}
              </p>
            </div>
          </Link>
        )}
      </div>
    </section>
  );
}