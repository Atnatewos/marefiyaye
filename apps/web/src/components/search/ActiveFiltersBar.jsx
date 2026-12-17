/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — ActiveFiltersBar
 * Path: apps/web/src/components/search/ActiveFiltersBar.jsx
 *
 * Purpose:
 *   Shows the count of active filters and a "Clear all" button. Only renders
 *   when at least one filter is active.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { X } from 'lucide-react';
import { useI18n } from '../../hooks/useI18n.js';

/* Params that count as "filters" when active */
const FILTER_PARAMS = [
  'region', 'zone', 'city_code', 'subcity', 'woreda',
  'check_in', 'check_out', 'months', 'guests',
  'mode', 'amenities', 'verified', 'furnished', 'wifi',
  'min_price', 'max_price', 'stay_type',
];

export default function ActiveFiltersBar() {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCount = FILTER_PARAMS.reduce(
    (acc, key) => acc + (searchParams.get(key) ? 1 : 0),
    0
  );

  if (activeCount === 0) return null;

  const clearAll = () => {
    const params = new URLSearchParams();
    const sort = searchParams.get('sort');
    if (sort) params.set('sort', sort);
    router.push(`/stays${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div className="flex items-center justify-between gap-3 pt-2 pb-1">
      <span className="text-xs font-bold text-muted">
        {activeCount === 1
          ? t('home.results.filtersAppliedOne', { count: activeCount })
          : t('home.results.filtersApplied', { count: activeCount })}
      </span>
      <button
        type="button"
        onClick={clearAll}
        className="text-xs font-bold text-brand-500 hover:underline flex items-center gap-1"
      >
        <X className="w-3 h-3" />
        {t('home.results.clearAll')}
      </button>
    </div>
  );
}