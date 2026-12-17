/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — SearchPill
 * Path: apps/web/src/components/search/SearchPill.jsx
 *
 * Purpose:
 *   The Airbnb-style unified search bar. Three segments (Where / When / Who)
 *   plus a Search button.
 *
 *   BEHAVIOR:
 *     - Each segment opens its own panel below the pill (one at a time)
 *     - Picking a value updates a LOCAL DRAFT — nothing navigates
 *     - The draft persists across segment switches and panel closes
 *     - Search button commits the draft to URL → navigates → closes panel
 *     - Esc / click-outside closes the panel — draft is kept (not discarded)
 *       until the user actually clicks Search
 *     - No "Apply" / "Done" buttons inside panels — the pick is instant
 *
 *   Panel anchoring:
 *     Each panel is absolutely positioned relative to the *pill container*:
 *       - Where panel:  left-0                 (hugs the pill's left edge)
 *       - When panel:   left-1/2 -translate-x-1/2  (centered under the pill's
 *                        midpoint — the When segment sits there)
 *       - Who panel:    right-0                (hugs the pill's right edge)
 *
 *   Animation — CRITICAL: transform-safe scale-in
 *     The outer <Panel> carries the positioning transform (`left-1/2
 *     -translate-x-1/2` for the When panel). If we animate `transform: scale()`
 *     directly on that element, the animation overrides the translate — the
 *     panel visibly snaps from the pill's midpoint to its centered final
 *     position. To avoid the collision:
 *       - The OUTER <Panel> has NO animation class — it only positions
 *       - The INNER <PanelContent> has `animate-scale-in` — the animation
 *         affects a nested element, not the positioned ancestor
 *     The `key={openSegment}` on <PanelContent> forces a fresh mount on each
 *     segment switch → animation plays every time.
 *
 *   Responsive:
 *     On mobile (< md), the pill is hidden and SearchBar renders the mobile
 *     sheet stub. Panel widths use `sm:`/`lg:` variants so tablet viewports
 *     scale the panels down.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, MapPin, Calendar, Users } from 'lucide-react';
import { useI18n } from '../../hooks/useI18n.js';
import SearchPillWhere from './SearchPillWhere.jsx';
import SearchPillWhen from './SearchPillWhen.jsx';
import SearchPillWho from './SearchPillWho.jsx';
import { cn } from '../../lib/utils.js';

/* ── URL parse helpers ───────────────────────────────────────────────────── */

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

/* ── The pill ───────────────────────────────────────────────────────────── */

export default function SearchPill() {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [openSegment, setOpenSegment] = useState(null);
  const [draft, setDraft] = useState(() => draftFromUrl(searchParams));
  const [whereQuery, setWhereQuery] = useState('');
  const containerRef = useRef(null);
  const whereInputRef = useRef(null);

  useEffect(() => {
    setDraft(draftFromUrl(searchParams));
  }, [searchParams]);

  useEffect(() => {
    if (openSegment === 'where') {
      const timer = setTimeout(() => whereInputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [openSegment]);

  useEffect(() => {
    if (!openSegment) return;
    const onClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpenSegment(null);
        setWhereQuery('');
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [openSegment]);

  useEffect(() => {
    if (!openSegment) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpenSegment(null);
        setWhereQuery('');
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [openSegment]);

  const commit = useCallback(() => {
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
    setOpenSegment(null);
    setWhereQuery('');
  }, [draft, router, searchParams]);

  const whereSummary = getWhereSummary(draft);
  const whenSummary = getWhenSummary(draft, t);
  const whoSummary = getWhoSummary(draft.guests, t);

  return (
    <div ref={containerRef} className="relative w-full max-w-4xl mx-auto">
      {/* Pill */}
      <div
        className={cn(
          'relative flex items-stretch bg-bg border border-border rounded-full shadow-search transition-shadow',
          openSegment && 'shadow-modal'
        )}
        style={{ backgroundColor: 'rgb(var(--color-bg))' }}
      >
        {/* Where segment — becomes an input when active */}
        <div
          className={cn(
            'relative flex-1 min-w-0 rounded-full transition-colors',
            openSegment === 'where' && 'bg-neutral-100 dark:bg-neutral-800'
          )}
        >
          <button
            type="button"
            onClick={() => {
              if (openSegment === 'where') {
                setOpenSegment(null);
                setWhereQuery('');
              } else {
                setOpenSegment('where');
              }
            }}
            className="w-full px-4 py-3 text-left"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-fg uppercase tracking-wider">
              <MapPin className="w-3 h-3" />
              <span>{t('home.search.where')}</span>
            </div>
            {openSegment === 'where' ? (
              <input
                ref={whereInputRef}
                type="text"
                value={whereQuery}
                onChange={(e) => setWhereQuery(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                placeholder={whereSummary || t('home.search.whereto')}
                className="w-full bg-transparent text-sm font-semibold text-fg placeholder:text-muted focus:outline-none focus:ring-0 border-0 mt-0.5"
              />
            ) : (
              <div className="text-sm font-semibold text-fg truncate mt-0.5">
                {whereSummary || t('home.search.anywhere')}
              </div>
            )}
          </button>
        </div>

        <Divider />

        {/* When segment */}
        <Segment
          segment="when"
          openSegment={openSegment}
          setOpenSegment={setOpenSegment}
          icon={Calendar}
          label={t('home.search.when')}
          value={whenSummary || t('home.search.anyweek')}
        />

        <Divider />

        {/* Who segment */}
        <Segment
          segment="who"
          openSegment={openSegment}
          setOpenSegment={setOpenSegment}
          icon={Users}
          label={t('home.search.who')}
          value={whoSummary || t('home.search.addguests')}
        />

        {/* Search button */}
        <div className="p-1.5 flex items-center shrink-0">
          <button
            type="button"
            onClick={commit}
            aria-label={t('common.button.search')}
            className="h-11 px-5 sm:px-6 rounded-full bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold flex items-center gap-2 transition-colors self-center"
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">{t('common.button.search')}</span>
          </button>
        </div>
      </div>

      {/* Panels — absolutely positioned relative to the pill container.
       * Animation lives on the INNER <PanelContent> so the positioning
       * transform (`left-1/2 -translate-x-1/2`) is never touched by the
       * scale/opacity animation. That's what keeps the When panel centered
       * from frame one instead of snapping at animation end. */}
      {openSegment === 'where' && (
        <Panel anchor="left-0" width="w-full sm:w-[420px]">
          <PanelContent key="where">
            <SearchPillWhere
              value={draft}
              onChange={setDraft}
              query={whereQuery}
              onQueryConsumed={() => setWhereQuery('')}
              onClose={() => {
                setOpenSegment(null);
                setWhereQuery('');
              }}
            />
          </PanelContent>
        </Panel>
      )}

      {openSegment === 'when' && (
        <Panel
          anchor="left-1/2 -translate-x-1/2"
          width="w-full sm:w-[680px] lg:w-[720px]"
        >
          <PanelContent key="when">
            <SearchPillWhen
              value={draft}
              onChange={setDraft}
              onClose={() => setOpenSegment(null)}
            />
          </PanelContent>
        </Panel>
      )}

      {openSegment === 'who' && (
        <Panel anchor="right-0" width="w-full sm:w-[360px]">
          <PanelContent key="who">
            <SearchPillWho
              value={draft}
              onChange={setDraft}
              onClose={() => setOpenSegment(null)}
            />
          </PanelContent>
        </Panel>
      )}
    </div>
  );
}

/* ── Sub-components ── */

function Segment({ segment, openSegment, setOpenSegment, icon: Icon, label, value }) {
  const active = openSegment === segment;
  return (
    <button
      type="button"
      onClick={() => setOpenSegment((cur) => (cur === segment ? null : segment))}
      className={cn(
        'flex-1 min-w-0 px-4 py-3 text-left rounded-full transition-colors',
        active && 'bg-neutral-100 dark:bg-neutral-800'
      )}
    >
      <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-fg uppercase tracking-wider">
        <Icon className="w-3 h-3" />
        <span>{label}</span>
      </div>
      <div className="text-sm font-semibold text-fg truncate mt-0.5">{value}</div>
    </button>
  );
}

function Divider() {
  return <div className="w-px my-2 bg-border shrink-0" aria-hidden="true" />;
}

/**
 * Positioning layer for the panel.
 *
 * NO animation classes here — the anchor transform (e.g. `-translate-x-1/2`)
 * lives on this element and must not be overridden by a scale animation. The
 * animation is applied to the inner <PanelContent>.
 */
function Panel({ children, anchor = 'left-0', width = 'w-full sm:w-[420px]' }) {
  return (
    <div
      className={cn(
        'absolute top-full mt-2 z-[60]',
        anchor,
        width
      )}
    >
      {children}
    </div>
  );
}

/**
 * Visual surface of the panel — gets the entry animation.
 * The `bg-bg border border-border rounded-lg shadow-modal` classes live
 * here, along with `animate-scale-in`. Because this element is inside
 * <Panel>, its `transform` never collides with the outer anchor transform.
 *
 * `key={segment}` on this component (set by the parent) means a fresh mount
 * on every segment switch → the animation plays every time the user clicks
 * a different segment.
 */
function PanelContent({ children }) {
  return (
    <div
      className="w-full bg-bg border border-border rounded-lg shadow-modal animate-scale-in"
      style={{ backgroundColor: 'rgb(var(--color-bg))' }}
    >
      {children}
    </div>
  );
}

/* ── Summary helpers ── */

function getWhereSummary(draft) {
  const deepest = draft.woreda || draft.subcity || draft.city || draft.zone || draft.region;
  if (deepest) return deepest.split(':').pop().replace(/_/g, ' ');
  if (draft.location) return draft.location;
  return '';
}

function getWhenSummary(draft, t) {
  if (draft.months) {
    return `${draft.months} ${draft.months === '1' ? t('common.unit.month') : t('common.unit.months')}`;
  }
  if (draft.check_in && draft.check_out) {
    return `${draft.check_in} → ${draft.check_out}`;
  }
  if (draft.check_in) return draft.check_in;
  return '';
}

function getWhoSummary(g, t) {
  const total = (g.adults || 0) + (g.children || 0);
  const infants = g.infants || 0;
  if (total === 0 && infants === 0) return '';
  if (total === 1 && infants === 0) return `1 ${t('common.unit.guest')}`;
  const parts = [];
  if (total > 0) parts.push(`${total} ${t('common.unit.guests')}`);
  if (infants > 0) parts.push(`${infants} ${t('common.unit.infants') || 'infants'}`);
  return parts.join(', ');
}