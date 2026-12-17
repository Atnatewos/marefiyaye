/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — SearchBar (Wrapper)
 * Path: apps/web/src/components/search/SearchBar.jsx
 *
 * Purpose:
 *   Desktop (md+) → renders the full SearchPill.
 *   Mobile (< md) → renders a compact search stub that opens SearchPillMobileSheet.
 *
 *   The pill is responsive — its panels use responsive widths (sm/lg) so on
 *   tablets the panels scale down gracefully.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { useI18n } from '../../hooks/useI18n.js';
import SearchPill from './SearchPill.jsx';
import SearchPillMobileSheet from './SearchPillMobileSheet.jsx';
import { useSearchParams } from 'next/navigation';

export default function SearchBar() {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const anyActive =
    searchParams.get('region') ||
    searchParams.get('city_code') ||
    searchParams.get('location') ||
    searchParams.get('check_in') ||
    searchParams.get('guests');

  const mobileLabel = anyActive
    ? t('home.search.refine')
    : t('home.search.whereto');

  return (
    <>
      {/* Desktop + tablet pill */}
      <div className="hidden md:block">
        <SearchPill />
      </div>

      {/* Mobile stub */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="md:hidden w-full bg-bg border border-border rounded-full shadow-search px-4 py-3 flex items-center gap-3 text-left"
        style={{ backgroundColor: 'rgb(var(--color-bg))' }}
      >
        <Search className="w-4 h-4 text-muted shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-fg truncate">{mobileLabel}</p>
          <p className="text-xs text-muted truncate mt-0.5">
            {t('home.search.anywhere')} · {t('home.search.anyweek')} · {t('home.search.addguests')}
          </p>
        </div>
      </button>

      <SearchPillMobileSheet
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
    </>
  );
}