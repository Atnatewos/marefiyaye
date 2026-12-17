/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — SearchPillMobileSheet
 * Path: apps/web/src/components/search/SearchPillMobileSheet.jsx
 *
 * Purpose:
 *   Mobile (< 768px) full-screen search experience. Tapping the stub opens
 *   this sheet — three fields stacked, calendar/cascade/guests on demand,
 *   Search button pinned at bottom.
 *
 *   The draft mirrors the desktop pill — including the free-text `location`
 *   field. Free-text search works on mobile the same way.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronRight, Search, X } from 'lucide-react';
import { useI18n } from '../../hooks/useI18n.js';
import { Button } from '../ui';
import SearchPillWhere from './SearchPillWhere.jsx';
import SearchPillWhen from './SearchPillWhen.jsx';
import SearchPillWho from './SearchPillWho.jsx';
import StayTypeTabs from './StayTypeTabs.jsx';

function parseGuests(str) {
  const out = { adults: 0, children: 0, infants: 0 };
  if (!str) return out;
  for (const part of str.split(',')) {
    const [key, val] = part.split(':');
    if (key in out) out[key] = Math.max(0, Number(val) || 0);
  }
  return out;
}

function serializeGuests(g) {
  return `adults:${g.adults},children:${g.children},infants:${g.infants}`;
}

function draftFromUrl(searchParams) {
  return {
    region: searchParams.get('region') || '',
    zone: searchParams.get('zone') || '',
    city: searchParams.get('city_code') || '',
    subcity: searchParams.get('subcity') || '',
    woreda: searchParams.get('woreda') || '',
    location: searchParams.get('location') || '',
    check_in: searchParams.get('check_in') || '',
    check_out: searchParams.get('check_out') || '',
    months: searchParams.get('months') || '',
    guests: parseGuests(searchParams.get('guests')),
  };
}

export default function SearchPillMobileSheet({ open, onClose }) {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [panel, setPanel] = useState(null); // 'where' | 'when' | 'who' | null
  const [draft, setDraft] = useState(() => draftFromUrl(searchParams));

  if (!open) return null;

  /* Commit draft → URL + navigate */
  const commit = () => {
    const params = new URLSearchParams(searchParams);
    for (const k of [
      'region', 'zone', 'city_code', 'subcity', 'woreda', 'location',
      'check_in', 'check_out', 'months', 'guests',
    ]) {
      params.delete(k);
    }

    if (draft.region) params.set('region', draft.region);
    if (draft.zone) params.set('zone', draft.zone);
    if (draft.city) params.set('city_code', draft.city);
    if (draft.subcity) params.set('subcity', draft.subcity);
    if (draft.woreda) params.set('woreda', draft.woreda);
    if (
      !draft.region && !draft.zone && !draft.city && !draft.subcity && !draft.woreda &&
      draft.location
    ) {
      params.set('location', draft.location);
    }

    if (draft.check_in) params.set('check_in', draft.check_in);
    if (draft.check_out) params.set('check_out', draft.check_out);
    if (draft.months) params.set('months', draft.months);

    const g = draft.guests;
    const anyGuests = g.adults > 0 || g.children > 0 || g.infants > 0;
    if (anyGuests) params.set('guests', serializeGuests(g));

    params.delete('page');

    const qs = params.toString();
    router.push(`/stays${qs ? `?${qs}` : ''}`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[95] bg-bg flex flex-col"
      style={{ backgroundColor: 'rgb(var(--color-bg))' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label={t('common.button.close')}
          className="w-9 h-9 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center"
        >
          <X className="w-5 h-5" />
        </button>
        <p className="text-sm font-bold text-fg">{t('common.button.search')}</p>
        <div className="w-9" />
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {panel === null && (
          <div className="p-4 space-y-3">
            <MobileRow
              label={t('home.search.where')}
              value={getWhereLabel(draft) || t('home.search.anywhere')}
              onClick={() => setPanel('where')}
            />
            <MobileRow
              label={t('home.search.when')}
              value={getWhenLabel(draft, t) || t('home.search.anyweek')}
              onClick={() => setPanel('when')}
            />
            <MobileRow
              label={t('home.search.who')}
              value={getWhoLabel(draft.guests, t) || t('home.search.addguests')}
              onClick={() => setPanel('who')}
            />

            <div className="pt-4">
              <p className="text-xs font-extrabold text-fg uppercase tracking-wider mb-2">
                {t('home.filter.stayType')}
              </p>
              <StayTypeTabs />
            </div>
          </div>
        )}

        {panel === 'where' && (
          <SearchPillWhere
            value={draft}
            onChange={setDraft}
            onClose={() => setPanel(null)}
          />
        )}

        {panel === 'when' && (
          <SearchPillWhen
            value={draft}
            onChange={setDraft}
            onClose={() => setPanel(null)}
          />
        )}

        {panel === 'who' && (
          <SearchPillWho
            value={draft}
            onChange={setDraft}
            onClose={() => setPanel(null)}
          />
        )}
      </div>

      {/* Footer — Search button pinned */}
      {panel === null && (
        <div className="p-4 border-t border-border shrink-0">
          <Button variant="primary" size="lg" fullWidth leftIcon={Search} onClick={commit}>
            {t('common.button.search')}
          </Button>
        </div>
      )}
    </div>
  );
}

function MobileRow({ label, value, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full p-4 rounded-md border border-border text-left hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors flex items-center justify-between"
    >
      <div className="min-w-0">
        <p className="text-xs font-extrabold text-fg uppercase tracking-wider">{label}</p>
        <p className="text-sm font-semibold text-fg truncate mt-0.5">{value}</p>
      </div>
      <ChevronRight className="w-5 h-5 text-muted shrink-0" />
    </button>
  );
}

function getWhereLabel(draft) {
  const deepest = draft.woreda || draft.subcity || draft.city || draft.zone || draft.region;
  if (deepest) return deepest.split(':').pop().replace(/_/g, ' ');
  if (draft.location) return draft.location;
  return '';
}

function getWhenLabel(draft, t) {
  if (draft.months) return `${draft.months} ${t('common.unit.months')}`;
  if (draft.check_in && draft.check_out) return `${draft.check_in} → ${draft.check_out}`;
  if (draft.check_in) return draft.check_in;
  return '';
}

function getWhoLabel(g, t) {
  const total = (g.adults || 0) + (g.children || 0) + (g.infants || 0);
  if (total === 0) return '';
  return `${total} ${total === 1 ? t('common.unit.guest') : t('common.unit.guests')}`;
}