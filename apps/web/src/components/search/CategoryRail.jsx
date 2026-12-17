/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — CategoryRail
 * Path: apps/web/src/components/search/CategoryRail.jsx
 *
 * Purpose:
 *   Horizontal scrollable amenity chips. Toggles amenities in URL param
 *   `amenities=wifi,pool`. Config-driven from `features.amenities_list`.
 *
 *   Airbnb pattern — the "category" row below the pill.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useI18n } from '../../hooks/useI18n.js';
import { useSearchConfig } from '../../hooks/useSearchConfig.js';
import { cn } from '../../lib/utils.js';

export default function CategoryRail() {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { amenities } = useSearchConfig();

  const selected = new Set(
    (searchParams.get('amenities') || '').split(',').filter(Boolean)
  );

  const toggle = (value) => {
    const params = new URLSearchParams(searchParams);
    const next = new Set(selected);
    if (next.has(value)) next.delete(value);
    else next.add(value);

    if (next.size === 0) params.delete('amenities');
    else params.set('amenities', Array.from(next).join(','));

    params.delete('page');
    router.push(`/stays${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
      {amenities.map((a) => {
        const active = selected.has(a.value);
        return (
          <button
            key={a.value}
            type="button"
            onClick={() => toggle(a.value)}
            aria-pressed={active}
            className={cn(
              'px-4 py-2 rounded-full text-xs font-bold border transition-colors shrink-0',
              active
                ? 'bg-brand-500 border-brand-500 text-white'
                : 'border-border text-muted hover:border-fg hover:text-fg'
            )}
          >
            {a.label}
          </button>
        );
      })}
    </div>
  );
}