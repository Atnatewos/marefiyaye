// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — FilterPills
//  * Path: apps/web/src/components/search/FilterPills.jsx
//  *
//  * Purpose:
//  *   Horizontal filter chips — Verified / Furnished / Wifi. URL-driven.
//  *   Multiple filters can be active. "Reset" clears all.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// 'use client';

// import { useRouter, useSearchParams } from 'next/navigation';
// import { SlidersHorizontal, ShieldCheck, Sofa, Wifi } from 'lucide-react';
// import { useI18n } from '../../hooks/useI18n.js';
// import { cn } from '../../lib/utils.js';

// const FILTERS = [
//   { key: 'verified',  i18n: 'home.filter.verified',  icon: ShieldCheck },
//   { key: 'furnished', i18n: 'home.filter.furnished', icon: Sofa },
//   { key: 'wifi',      i18n: 'home.filter.wifi',      icon: Wifi },
// ];

// export default function FilterPills() {
//   const { t } = useI18n();
//   const router = useRouter();
//   const searchParams = useSearchParams();

//   const toggle = (key) => {
//     const params = new URLSearchParams(searchParams);
//     if (params.get(key) === 'true') params.delete(key);
//     else params.set(key, 'true');
//     router.push(`/stays${params.toString() ? `?${params.toString()}` : ''}`);
//   };

//   const reset = () => router.push('/stays');

//   const anyActive = FILTERS.some((f) => searchParams.get(f.key) === 'true');

//   return (
//     <div className="flex items-center space-x-3 overflow-x-auto scrollbar-hide pb-2">
//       <button
//         type="button"
//         onClick={reset}
//         className={cn(
//           'px-4 py-2 rounded-full border text-xs font-bold transition-colors shrink-0',
//           !anyActive
//             ? 'border-fg bg-neutral-100 dark:bg-neutral-800'
//             : 'border-border hover:border-fg'
//         )}
//       >
//         <SlidersHorizontal className="w-3.5 h-3.5 inline mr-1.5" />
//         {t('home.filter.all')}
//       </button>

//       {FILTERS.map((f) => {
//         const Icon = f.icon;
//         const active = searchParams.get(f.key) === 'true';
//         return (
//           <button
//             key={f.key}
//             type="button"
//             onClick={() => toggle(f.key)}
//             aria-pressed={active}
//             className={cn(
//               'px-4 py-2 rounded-full border text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0',
//               active
//                 ? 'border-fg bg-neutral-100 dark:bg-neutral-800'
//                 : 'border-border text-muted hover:border-fg hover:text-fg'
//             )}
//           >
//             <Icon className="w-3.5 h-3.5" />
//             {t(f.i18n)}
//           </button>
//         );
//       })}
//     </div>
//   );
// }



















/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — FilterPills
 * Path: apps/web/src/components/search/FilterPills.jsx
 *
 * Purpose:
 *   Filter bar: "Filters" button (opens AdvancedFilters), "All" reset,
 *   quick toggles (Verified / Furnished / WiFi), plus removable chips for
 *   every active advanced filter. Quick chip visibility is config-driven.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, ShieldCheck, Sofa, Wifi, X } from 'lucide-react';
import { useI18n } from '../../hooks/useI18n.js';
import { useSearchConfig } from '../../hooks/useSearchConfig.js';
import { cn } from '../../lib/utils.js';
import AdvancedFilters from './AdvancedFilters.jsx';

export default function FilterPills() {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showVerifiedChip, showFurnishedChip, showWifiChip } = useSearchConfig();
  const [openAdvanced, setOpenAdvanced] = useState(false);

  const QUICK_FILTERS = [
    showVerifiedChip && { key: 'verified', i18n: 'home.filter.verified', icon: ShieldCheck },
    showFurnishedChip && { key: 'furnished', i18n: 'home.filter.furnished', icon: Sofa },
    showWifiChip && { key: 'wifi', i18n: 'home.filter.wifi', icon: Wifi },
  ].filter(Boolean);

  const updateParams = (mutate) => {
    const params = new URLSearchParams(searchParams);
    mutate(params);
    params.delete('page');
    router.push(`/stays${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const toggleQuick = (key) => {
    updateParams((params) => {
      if (params.get(key) === 'true') params.delete(key);
      else params.set(key, 'true');
    });
  };

  const reset = () => router.push('/stays');

  const quickActive = QUICK_FILTERS.some((f) => searchParams.get(f.key) === 'true');
  const minPrice = searchParams.get('min_price');
  const maxPrice = searchParams.get('max_price');
  const stayType = searchParams.get('stay_type');
  const amenities = (searchParams.get('amenities') || '').split(',').filter(Boolean);
  const advancedActive = Boolean(minPrice || maxPrice || stayType || amenities.length > 0);
  const anyActive = quickActive || advancedActive;

  const clearParam = (key) => updateParams((params) => params.delete(key));

  const removeAmenity = (amenity) => {
    updateParams((params) => {
      const next = amenities.filter((a) => a !== amenity);
      if (next.length === 0) params.delete('amenities');
      else params.set('amenities', next.join(','));
    });
  };

  return (
    <div className="w-full">
      <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide pb-2">
        <button
          type="button"
          onClick={() => setOpenAdvanced(true)}
          className={cn(
            'px-4 py-2 rounded-full border text-xs font-bold transition-colors shrink-0 flex items-center gap-1.5',
            advancedActive
              ? 'border-fg bg-neutral-100 dark:bg-neutral-800'
              : 'border-border hover:border-fg'
          )}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {t('home.filter.filters')}
        </button>

        <button
          type="button"
          onClick={reset}
          className={cn(
            'px-4 py-2 rounded-full border text-xs font-bold transition-colors shrink-0',
            !anyActive
              ? 'border-fg bg-neutral-100 dark:bg-neutral-800'
              : 'border-border hover:border-fg'
          )}
        >
          {t('home.filter.all')}
        </button>

        {QUICK_FILTERS.map((f) => {
          const Icon = f.icon;
          const active = searchParams.get(f.key) === 'true';
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => toggleQuick(f.key)}
              aria-pressed={active}
              className={cn(
                'px-4 py-2 rounded-full border text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0',
                active
                  ? 'border-fg bg-neutral-100 dark:bg-neutral-800'
                  : 'border-border text-muted hover:border-fg hover:text-fg'
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {t(f.i18n)}
            </button>
          );
        })}
      </div>

      {advancedActive && (
        <div className="flex flex-wrap gap-2 pt-2">
          {minPrice && (
            <Chip onRemove={() => clearParam('min_price')}>
              {t('home.filter.priceMin')}: {minPrice}
            </Chip>
          )}
          {maxPrice && (
            <Chip onRemove={() => clearParam('max_price')}>
              {t('home.filter.priceMax')}: {maxPrice}
            </Chip>
          )}
          {stayType && (
            <Chip onRemove={() => clearParam('stay_type')}>
              {t('home.filter.stayType')}: {stayType}
            </Chip>
          )}
          {amenities.map((a) => (
            <Chip key={a} onRemove={() => removeAmenity(a)}>{a}</Chip>
          ))}
        </div>
      )}

      {openAdvanced && (
        <AdvancedFilters
          open={openAdvanced}
          onClose={() => setOpenAdvanced(false)}
          current={{
            min_price: minPrice || '',
            max_price: maxPrice || '',
            stay_type: stayType || '',
            amenities,
          }}
        />
      )}
    </div>
  );
}

function Chip({ children, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-border bg-neutral-50 dark:bg-neutral-800 text-xs font-semibold text-fg">
      {children}
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove filter"
        className="ml-0.5 hover:text-red-600 transition-colors"
      >
        <X className="w-3 h-3" />
      </button>
    </span>
  );
}