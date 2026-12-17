/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Sort Dropdown
 * Path: apps/web/src/components/search/SortDropdown.jsx
 *
 * Purpose:
 *   Sort selector above the results grid. Options come from `useSearchConfig`
 *   so the admin can reorder / relabel / disable sort modes.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowUpDown, Check } from 'lucide-react';
import { useI18n } from '../../hooks/useI18n.js';
import { useSearchConfig } from '../../hooks/useSearchConfig.js';
import Dropdown from '../ui/Dropdown.jsx';
import { cn } from '../../lib/utils.js';

export default function SortDropdown() {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { sortOptions } = useSearchConfig();
  const current = searchParams.get('sort') || 'newest';

  const choose = (key) => {
    const params = new URLSearchParams(searchParams);
    if (key === 'newest') params.delete('sort');
    else params.set('sort', key);
    params.delete('page');
    router.push(`/stays${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <Dropdown
      align="right"
      width="w-56"
      trigger={
        <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-border bg-bg text-xs font-bold text-fg hover:border-fg transition-colors">
          <ArrowUpDown className="w-3.5 h-3.5" />
          {t('home.filter.sort')}
        </span>
      }
    >
      {sortOptions.map((opt) => {
        const active = current === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => choose(opt.value)}
            role="menuitem"
            className={cn(
              'w-full flex items-center justify-between gap-2 px-3 py-2 text-sm text-left transition-colors',
              'text-fg hover:bg-neutral-100 dark:hover:bg-neutral-800',
              active && 'font-bold'
            )}
          >
            <span>{opt.label}</span>
            {active && <Check className="w-4 h-4 text-brand-500" />}
          </button>
        );
      })}
    </Dropdown>
  );
}