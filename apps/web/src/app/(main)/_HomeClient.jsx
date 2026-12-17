/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Homepage Client (Airbnb-style)
 * Path: apps/web/src/app/(main)/_HomeClient.jsx
 *
 * Purpose:
 *   The landing page — Airbnb-style. Search pill at top, then one row per
 *   city that has listings. Nothing else.
 *
 *   Layout:
 *     1. Search section  — SearchPill (no H1, no subhead, no marketing copy)
 *     2. City rows       — one per city from config, only for cities with
 *                          listings. Each row is a horizontal scroll of
 *                          PropertyCard components.
 *
 *   Grouping logic (client-side):
 *     - All listings come from the server via props — one API call.
 *     - Group listings by city_code / subcity_code / region_code.
 *     - Derive a region prefix from subcity codes so that a listing in
 *       "subcity:addis_ababa:bole" also matches "region:addis_ababa" when
 *       we're looking for Addis Ababa listings.
 *     - For each city in `search.neighborhoods` config, find all listings
 *       that match by any of their location codes.
 *     - Only render cities that have at least 1 listing.
 *     - If a city has more than 12 listings, the CityRow shows a "view all"
 *       tile at the end.
 *
 *   Why one API call instead of one per city:
 *     - Fewer requests, faster page load.
 *     - Grouping happens once client-side — O(n) over a small array.
 *     - As long as the listing count stays under `limit=100`, this is
 *       sufficient. If the platform grows past 100 listings, we switch to
 *       a `/listings/by-city` grouped endpoint or per-city fetches.
 *
 * Props:
 *   listings — array of approved listings from the server (already fetched)
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useMemo } from 'react';
import { useSearchConfig } from '@/hooks/useSearchConfig.js';
import HomeSearchSection from '@/components/home/HomeSearchSection.jsx';
import CityRow from '@/components/home/CityRow.jsx';

export default function HomeClient({ listings = [] }) {
  const { neighborhoods } = useSearchConfig();

  /**
   * Groups listings by city, then filters the config's neighborhoods list
   * down to only cities that actually have listings.
   *
   * Matching logic — a listing belongs to a neighborhood config entry if
   * any of its location code fields matches the config's location_code.
   * Also: for subcity codes like "subcity:addis_ababa:bole", we derive
   * the parent region code "region:addis_ababa" so a search for Addis
   * Ababa catches the listing even when the region_code field wasn't set
   * at creation time.
   */
  const cityRows = useMemo(() => {
    if (!Array.isArray(listings) || listings.length === 0) return [];
    if (!Array.isArray(neighborhoods) || neighborhoods.length === 0) return [];

    const rows = [];

    for (const city of neighborhoods) {
      const target = city.location_code;
      if (!target) continue;

      /* Find all listings whose any location code matches this city.
       * Match by equality OR by parent-region derivation. */
      const matches = listings.filter((listing) => {
        const codes = [
          listing.city_code,
          listing.subcity_code,
          listing.region_code,
          listing.zone_code,
          listing.woreda_code,
        ].filter(Boolean);

        if (codes.includes(target)) return true;

        /* Derive parent region from any subcity / woreda code.
         * "subcity:addis_ababa:bole" → "region:addis_ababa"
         * "woreda:addis_ababa:01" → "region:addis_ababa" */
        for (const code of codes) {
          const parts = code.split(':');
          if (parts.length >= 2) {
            const derived = `region:${parts[1]}`;
            if (derived === target) return true;
          }
        }

        return false;
      });

      if (matches.length > 0) {
        rows.push({
          city,
          listings: matches,
          totalCount: matches.length,
        });
      }
    }

    return rows;
  }, [listings, neighborhoods]);

  return (
    <>
      {/* Search pill — self-explanatory, no marketing copy above it */}
      <HomeSearchSection />

      {/* City rows — one per city that has listings. Airbnb's layout. */}
      {cityRows.length > 0 ? (
        <main className="bg-bg">
          <div className="max-w-[var(--content-max)] mx-auto px-[var(--gutter-mobile)] sm:px-[var(--gutter-tablet)] lg:px-[var(--gutter-desktop)]">
            <div className="py-8 sm:py-10 lg:py-12 space-y-10 sm:space-y-12 lg:space-y-14">
              {cityRows.map(({ city, listings: rowListings, totalCount }) => (
                <CityRow
                  key={city.value}
                  city={city}
                  listings={rowListings}
                  totalCount={totalCount}
                />
              ))}
            </div>
          </div>
        </main>
      ) : (
        /* Empty state — nothing to show yet. Only users on a fresh install
         * with zero approved listings ever hit this. */
        <main className="bg-bg">
          <div className="max-w-[var(--content-max)] mx-auto px-[var(--gutter-mobile)] sm:px-[var(--gutter-tablet)] lg:px-[var(--gutter-desktop)]">
            <div className="py-16 sm:py-24 text-center">
              <p className="text-lg font-extrabold text-fg">
                No stays available yet.
              </p>
              <p className="text-sm text-muted mt-2">
                Check back soon — new verified listings are added weekly.
              </p>
            </div>
          </div>
        </main>
      )}
    </>
  );
}