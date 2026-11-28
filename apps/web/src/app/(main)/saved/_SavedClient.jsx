// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — Saved Client
//  * Path: apps/web/src/app/(main)/saved/_SavedClient.jsx
//  *
//  * Purpose:
//  *   Saved stays grid with empty state. Uses PropertyGrid which already
//  *   handles the heart-remove flow.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// /**
//  * MAREFIYAYE WEB — Saved Client
//  * Path: apps/web/src/app/(main)/saved/_SavedClient.jsx
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// 'use client';

// import { Heart } from 'lucide-react';
// import { useI18n } from '@/hooks/useI18n.js';
// import Container from '@/components/layout/Container.jsx';
// import Stack from '@/components/layout/Stack.jsx';
// import Breadcrumb from '@/components/layout/Breadcrumb.jsx';
// import PropertyGrid from '@/components/listings/PropertyGrid.jsx';
// import { Button } from '@/components/ui';

// export default function SavedClient({ listings = [] }) {
//   const { t } = useI18n();

//   return (
//     <>
//       <Breadcrumb items={[{ label: t('common.nav.saved') }]} />

//       <Container>
//         <Stack size="lg" className="py-6 sm:py-8 lg:py-10">
//           <div>
//             <h1 className="text-2xl sm:text-3xl font-extrabold text-fg">
//               {t('common.nav.saved')}
//             </h1>
//             <p className="text-sm text-muted mt-1">
//               {listings.length} {listings.length === 1 ? 'stay' : 'stays'}
//             </p>
//           </div>

//           {listings.length === 0 ? (
//             <div className="text-center py-16">
//               <Heart className="w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-3" />
//               <h3 className="text-base font-bold text-fg">
//                 {t('saved.empty.title')}
//               </h3>
//               <p className="text-xs text-muted mt-1 max-w-sm mx-auto">
//                 {t('saved.empty.subtitle')}
//               </p>
//               <Button variant="primary" size="md" href="/stays" className="mt-6">
//                 {t('saved.empty.cta')}
//               </Button>
//             </div>
//           ) : (
//             <PropertyGrid listings={listings} />
//           )}
//         </Stack>
//       </Container>
//     </>
//   );
// }











/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Saved Client
 * Path: apps/web/src/app/(main)/saved/_SavedClient.jsx
 *
 * Purpose:
 *   Saved stays grid. Reads from FavoritesContext and reacts instantly
 *   when a card is unsaved elsewhere (e.g., user unsaves, then the card
 *   should disappear from this page too).
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect, useMemo, useState } from 'react';
import { Heart } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { useFavorites } from '@/hooks/useFavorites.js';
import Container from '@/components/layout/Container.jsx';
import Stack from '@/components/layout/Stack.jsx';
import Breadcrumb from '@/components/layout/Breadcrumb.jsx';
import PropertyGrid from '@/components/listings/PropertyGrid.jsx';
import { Button } from '@/components/ui';

export default function SavedClient({ listings = [] }) {
  const { t } = useI18n();
  const { ids } = useFavorites();

  /**
   * Track dismissed listings (unsaved in this session) separately so that
   * navigating back here doesn't show already-removed cards.
   *
   * The source of truth is `ids` from context. `dismissed` is a local
   * overlay used purely for optimistic removal from this view.
   */
  const [dismissed, setDismissed] = useState(() => new Set());

  useEffect(() => {
    if (ids.size === 0) {
      setDismissed(new Set(listings.map((l) => l.id)));
    }
  }, [ids, listings]);

  const visibleListings = useMemo(
    () => listings.filter((l) => ids.has(l.id) && !dismissed.has(l.id)),
    [listings, ids, dismissed]
  );

  return (
    <>
      <Breadcrumb items={[{ label: t('common.nav.saved') }]} />

      <Container>
        <Stack size="lg" className="py-6 sm:py-8 lg:py-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-fg">
              {t('common.nav.saved')}
            </h1>
            <p className="text-sm text-muted mt-1">
              {visibleListings.length}{' '}
              {visibleListings.length === 1 ? 'stay' : 'stays'}
            </p>
          </div>

          {visibleListings.length === 0 ? (
            <div className="text-center py-16">
              <Heart className="w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-3" />
              <h3 className="text-base font-bold text-fg">
                {t('saved.empty.title')}
              </h3>
              <p className="text-xs text-muted mt-1 max-w-sm mx-auto">
                {t('saved.empty.subtitle')}
              </p>
              <Button variant="primary" size="md" href="/stays" className="mt-6">
                {t('saved.empty.cta')}
              </Button>
            </div>
          ) : (
            <PropertyGrid listings={visibleListings} />
          )}
        </Stack>
      </Container>
    </>
  );
}