// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — PropertyGrid
//  * Path: apps/web/src/components/listings/PropertyGrid.jsx
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// 'use client';

// import PropertyCard from './PropertyCard.jsx';

// export default function PropertyGrid({ listings = [] }) {
//   if (!listings.length) return null;
//   return (
//     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
//       {listings.map((listing) => (
//         <PropertyCard key={listing.id} listing={listing} />
//       ))}
//     </div>
//   );
// }


















/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — PropertyGrid
 * Path: apps/web/src/components/listings/PropertyGrid.jsx
 *
 * Purpose:
 *   Renders the responsive listing grid. Accepts optional `loading`,
 *   `empty`, and `error` props so pages can compose state without touching
 *   the grid internals.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import PropertyCard from './PropertyCard.jsx';

export default function PropertyGrid({
  listings = [],
  loading = false,
  empty = null,
  error = null,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-[4/3] rounded-lg bg-neutral-200 dark:bg-neutral-800 mb-3" />
            <div className="h-4 w-2/3 rounded-sm bg-neutral-200 dark:bg-neutral-800 mb-2" />
            <div className="h-3 w-1/2 rounded-sm bg-neutral-200 dark:bg-neutral-800" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-sm text-red-600">
        {error}
      </div>
    );
  }

  if (!listings.length) {
    return empty ?? null;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
      {listings.map((listing) => (
        <PropertyCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}