/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — StayTypeTabs
 * Path: apps/web/src/components/search/StayTypeTabs.jsx
 *
 * Purpose:
 *   Row of stay-type tabs below the search pill: All / Short-term / Long-term
 *   / Hybrid. URL param `mode` is used for backward compatibility:
 *     - 'all'  → no `mode` param
 *     - 'short' → mode=short (short-term)
 *     - 'long'  → mode=long (long-term)
 *     - 'hybrid' → mode=hybrid (hybrid stays)
 *
 *   Labels come from `useSearchConfig().stayTypes` — config-driven.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useI18n } from '../../hooks/useI18n.js';
import { useSearchConfig } from '../../hooks/useSearchConfig.js';
import { cn } from '../../lib/utils.js';

const MODE_TO_VALUE = {
  short: 'short_term',
  long: 'long_term',
  hybrid: 'hybrid',
};

const VALUE_TO_MODE = {
  short_term: 'short',
  long_term: 'long',
  hybrid: 'hybrid',
};

export default function StayTypeTabs() {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { stayTypes } = useSearchConfig();

  const current = searchParams.get('mode') || 'all';

  const setMode = (mode) => {
    const params = new URLSearchParams(searchParams);
    if (mode === 'all') params.delete('mode');
    else params.set('mode', mode);
    params.delete('page');
    router.push(`/stays${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const options = [
    { value: 'all', label: t('common.mode.all'), icon: null },
    ...stayTypes.map((st) => ({
      value: VALUE_TO_MODE[st.value] || st.value,
      label: st.label,
      icon: null,
    })),
  ];

  return (
    <div
      role="tablist"
      className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1"
    >
      {options.map((m) => {
        const isActive = current === m.value;
        return (
          <button
            key={m.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => setMode(m.value)}
            className={cn(
              'px-4 py-2 rounded-full text-xs font-bold border transition-colors shrink-0',
              isActive
                ? 'bg-fg text-bg border-fg'
                : 'border-border text-muted hover:border-fg hover:text-fg'
            )}
          >
            {m.label}
          </button>
        );
      })}
    </div>
  );
}