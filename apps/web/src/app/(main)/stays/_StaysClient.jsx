// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — /stays Client Shell
//  * Path: apps/web/src/app/(main)/stays/_StaysClient.jsx
//  *
//  * Purpose:
//  *   Browse page UI. Airbnb-style layout:
//  *     - Sticky search bar (SearchBar)
//  *     - Filter chips row (FilterPills) + sort dropdown
//  *     - Results count
//  *     - Grid (PropertyGrid)
//  *     - Pagination (Pagination)
//  *     - Empty state with reset link
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// 'use client';

// import { useI18n } from '@/hooks/useI18n.js';
// import Container from '@/components/layout/Container.jsx';
// import Stack from '@/components/layout/Stack.jsx';
// import Breadcrumb from '@/components/layout/Breadcrumb.jsx';
// import SearchBar from '@/components/search/SearchBar.jsx';
// import ModeSwitcher from '@/components/search/ModeSwitcher.jsx';
// import FilterPills from '@/components/search/FilterPills.jsx';
// import SortDropdown from '@/components/search/SortDropdown.jsx';
// import PropertyGrid from '@/components/listings/PropertyGrid.jsx';
// import Pagination from '@/components/listings/Pagination.jsx';
// import { Link } from 'lucide-react';

// export default function StaysClient({ listings = [], meta = {}, searchSummary = {} }) {
//   const { t } = useI18n();
//   const total = meta.total ?? 0;
//   const page = meta.page ?? 1;
//   const totalPages = meta.totalPages ?? 0;
//   const isEmpty = listings.length === 0;

//   return (
//     <>
//       <Breadcrumb items={[{ label: t('common.nav.explore') }]} />

//       {/* Search section */}
//       <section className="py-6 sm:py-8 border-b border-border">
//         <Container>
//           <Stack size="md">
//             <div className="flex items-center justify-between gap-3 flex-wrap">
//               <h1 className="text-section-title font-extrabold text-fg">
//                 {t('common.nav.explore')}
//               </h1>
//               <ModeSwitcher />
//             </div>
//             <SearchBar />
//           </Stack>
//         </Container>
//       </section>

//       {/* Filters + results */}
//       <main>
//         <Container>
//           <Stack size="lg" className="py-6 sm:py-8">
//             {/* Filter row + sort + count */}
//             <div className="flex items-center justify-between gap-3 flex-wrap">
//               <FilterPills />
//               <div className="flex items-center gap-3 shrink-0">
//                 <SortDropdown />
//                 <span className="text-xs font-bold text-muted">
//                   {total === 1
//                     ? t('home.results.countOne', { count: total })
//                     : t('home.results.count', { count: total })}
//                 </span>
//               </div>
//             </div>

//             {/* Results or empty state */}
//             {isEmpty ? (
//               <div className="text-center py-16">
//                 <h2 className="text-lg font-extrabold text-fg mb-2">
//                   {t('home.results.empty')}
//                 </h2>
//                 <p className="text-sm text-muted mb-6">
//                   {t('home.results.emptyHint')}
//                 </p>
//                 <Link
//                   href="/stays"
//                   className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold transition-colors"
//                 >
//                   {t('home.results.reset')}
//                 </Link>
//               </div>
//             ) : (
//               <PropertyGrid listings={listings} />
//             )}

//             {/* Pagination */}
//             {totalPages > 1 && <Pagination page={page} totalPages={totalPages} />}
//           </Stack>
//         </Container>
//       </main>
//     </>
//   );
// }


















/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — /stays Client Shell
 * Path: apps/web/src/app/(main)/stays/_StaysClient.jsx
 *
 * Purpose:
 *   Airbnb-style browse page. Layout:
 *     - Breadcrumb
 *     - SearchPill (in a hero-ish bar)
 *     - Stay type tabs
 *     - Category rail (amenity chips)
 *     - Active filters count + clear all
 *     - Sort dropdown + results count
 *     - Property grid
 *     - Pagination
 *     - Empty state
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import Link from 'next/link';
import { useI18n } from '@/hooks/useI18n.js';
import Container from '@/components/layout/Container.jsx';
import Stack from '@/components/layout/Stack.jsx';
import Breadcrumb from '@/components/layout/Breadcrumb.jsx';
import SearchBar from '@/components/search/SearchBar.jsx';
import StayTypeTabs from '@/components/search/StayTypeTabs.jsx';
import CategoryRail from '@/components/search/CategoryRail.jsx';
import ActiveFiltersBar from '@/components/search/ActiveFiltersBar.jsx';
import SortDropdown from '@/components/search/SortDropdown.jsx';
import PropertyGrid from '@/components/listings/PropertyGrid.jsx';
import Pagination from '@/components/listings/Pagination.jsx';
import { RotateCcw } from 'lucide-react';

export default function StaysClient({ listings = [], meta = {} }) {
  const { t } = useI18n();
  const total = meta.total ?? 0;
  const page = meta.page ?? 1;
  const totalPages = meta.totalPages ?? 0;
  const isEmpty = listings.length === 0;

  return (
    <>
      <Breadcrumb items={[{ label: t('common.nav.explore') }]} />

      {/* Hero-ish search section */}
      <section className="py-6 sm:py-8 border-b border-border">
        <Container>
          <Stack size="md">
            <h1 className="text-section-title font-extrabold text-fg">
              {t('common.nav.explore')}
            </h1>
            <SearchBar />
          </Stack>
        </Container>
      </section>

      {/* Filters + results */}
      <main>
        <Container>
          <Stack size="lg" className="py-6 sm:py-8">
            {/* Stay type tabs */}
            <StayTypeTabs />

            {/* Category rail (amenities) */}
            <CategoryRail />

            {/* Active filters summary */}
            <ActiveFiltersBar />

            {/* Sort + count */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="text-xs font-bold text-muted">
                {total === 1
                  ? t('home.results.countOne', { count: total })
                  : t('home.results.count', { count: total })}
              </span>
              <SortDropdown />
            </div>

            {/* Results */}
            {isEmpty ? (
              <div className="text-center py-16">
                <h2 className="text-lg font-extrabold text-fg mb-2">
                  {t('home.results.empty')}
                </h2>
                <p className="text-sm text-muted mb-6">{t('home.results.emptyHint')}</p>
                <Link
                  href="/stays"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t('home.results.reset')}
                </Link>
              </div>
            ) : (
              <PropertyGrid listings={listings} />
            )}

            {/* Pagination */}
            {totalPages > 1 && <Pagination page={page} totalPages={totalPages} />}
          </Stack>
        </Container>
      </main>
    </>
  );
}