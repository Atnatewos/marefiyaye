/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — LocationCascade
 * Path: apps/web/src/components/location/LocationCascade.jsx
 *
 * Purpose:
 *   Airbnb-style "Where" panel:
 *     - Default: flat list of suggested destinations with icon tiles + subtitles
 *     - Typing: filtered flat list of matching canonical locations
 *     - If no canonical match and query is non-empty: a "Search anywhere for 'X'"
 *       row that emits a free-text selection (`{ location: X }`)
 *     - Picking a suggestion with children: drill in — shows its children
 *     - Back button returns one level
 *
 *   NEW — external typeahead:
 *     `externalQuery` — the pill's Where input holds the query; the cascade
 *     reads it and filters results. `hideTypeahead` suppresses the internal
 *     input. This matches Airbnb: the input is in the pill, the panel is
 *     just results.
 *
 *   When `hideTypeahead` is false (default — used by ListingForm), the
 *   cascade renders its own input and manages local query state.
 *
 *   Props:
 *     value          — { region?, zone?, city?, subcity?, woreda?, location? }
 *     onChange       — (nextValue) => void
 *     levels         — which levels to expose
 *     allowStop      — whether an "Any in X" row appears at each level
 *     inline         — if true, render without panel shadow (used in forms)
 *     onClose        — called after selection
 *     externalQuery  — string, query typed in an external input (pill's Where)
 *     hideTypeahead  — bool, suppress the internal typeahead
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MapPin, ChevronLeft, ChevronRight, Compass, Building2,
  Mountain, Waves, Wheat, Landmark, Map as MapIcon, Search as SearchIcon,
} from 'lucide-react';
import { useI18n } from '../../hooks/useI18n.js';
import { useLocationHierarchy } from '../../hooks/useLocationHierarchy.js';
import { useSearchConfig } from '../../hooks/useSearchConfig.js';
import { cn } from '../../lib/utils.js';

const DEFAULT_LEVELS = ['region', 'zone', 'city', 'subcity', 'woreda'];

const ICON_MAP = {
  compass: Compass,
  building: Building2,
  mountain: Mountain,
  waves: Waves,
  wheat: Wheat,
  landmark: Landmark,
  map: MapIcon,
};

const TINT_CLASSES = {
  brand:    'bg-brand-100 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300',
  blue:     'bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300',
  emerald:  'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300',
  amber:    'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300',
  purple:   'bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300',
  neutral:  'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300',
};

function SuggestionRow({ label, subtitle, icon, tint, onClick, onDrill }) {
  const Icon = ICON_MAP[icon] || MapPin;
  const tintClass = TINT_CLASSES[tint] || TINT_CLASSES.neutral;

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
    >
      <span
        className={cn(
          'w-11 h-11 rounded-lg flex items-center justify-center shrink-0',
          tintClass
        )}
      >
        <Icon className="w-5 h-5" />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-bold text-fg truncate">{label}</span>
        {subtitle && (
          <span className="block text-xs text-muted truncate mt-0.5">{subtitle}</span>
        )}
      </span>
      {onDrill && <ChevronRight className="w-4 h-4 text-muted shrink-0" />}
    </button>
  );
}

export default function LocationCascade({
  value = {},
  onChange,
  levels = DEFAULT_LEVELS,
  allowStop = true,
  inline = false,
  className = '',
  onClose = null,
  externalQuery = '',
  hideTypeahead = false,
}) {
  const { t } = useI18n();
  const { regions, childrenOf, findByCode, findPath, tree } = useLocationHierarchy();
  const { neighborhoods } = useSearchConfig();

  const [activeCode, setActiveCode] = useState(null);
  const [internalQuery, setInternalQuery] = useState('');
  const inputRef = useRef(null);

  /* Query — external takes precedence when hideTypeahead is true */
  const query = hideTypeahead ? externalQuery : internalQuery;

  useEffect(() => {
    const deepest = pickDeepestValue(value, levels);
    if (deepest) {
      const node = findByCode(deepest);
      if (node?.parent_id) {
        const parent = findByCode(node.parent_id);
        if (parent) setActiveCode(parent.code);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hideTypeahead && activeCode) {
      const timer = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [activeCode, hideTypeahead]);

  const path = activeCode ? findPath(activeCode) : [];
  const activeNode = activeCode ? findByCode(activeCode) : null;
  const currentLevel = activeNode ? nextLevelFromNode(activeNode, levels) : levels[0];
  const rawChildren = activeCode ? childrenOf(activeCode) : regions;

  const filteredChildren = useMemo(() => {
    if (!query.trim()) return rawChildren;
    const q = query.toLowerCase().trim();
    return rawChildren.filter((c) => c.label.toLowerCase().includes(q));
  }, [rawChildren, query]);

  const globalSearchResults = useMemo(() => {
    if (activeCode || !query.trim()) return [];
    const q = query.toLowerCase().trim();
    return tree
      .filter((n) => n.name_en.toLowerCase().includes(q))
      .slice(0, 30)
      .map((n) => findByCode(n.code))
      .filter(Boolean);
  }, [activeCode, query, tree, findByCode]);

  const showFreeTextRow =
    Boolean(query.trim()) && !activeCode && globalSearchResults.length === 0;

  const selectNode = (node) => {
    const chain = findPath(node.code);
    const next = { ...value, location: '' };
    for (const lvl of levels) {
      if (!chain.some((n) => n.level === lvl)) delete next[lvl];
    }
    for (const n of chain) next[n.level] = n.code;
    onChange?.(next);
    onClose?.();
  };

  const selectAny = () => {
    if (!activeCode) {
      onChange?.({ location: '' });
      onClose?.();
      return;
    }
    const chain = findPath(activeCode);
    const next = { ...value, location: '' };
    for (const lvl of levels) {
      if (!chain.some((n) => n.level === lvl)) delete next[lvl];
    }
    for (const n of chain) next[n.level] = n.code;
    onChange?.(next);
    onClose?.();
  };

  const selectFreeText = () => {
    const term = query.trim();
    if (!term) return;
    onChange?.({ location: term });
    onClose?.();
  };

  const drillInto = (node) => {
    const kids = childrenOf(node.code);
    if (kids.length > 0) {
      setActiveCode(node.code);
      setInternalQuery('');
    } else {
      selectNode(node);
    }
  };

  const goBack = () => {
    if (!activeCode) return;
    const node = findByCode(activeCode);
    if (!node) return;
    if (!node.parent_id) setActiveCode(null);
    else {
      const parent = findByCode(node.parent_id);
      setActiveCode(parent?.code || null);
    }
    setInternalQuery('');
  };

  const goToSegment = (code) => {
    setActiveCode(code);
    setInternalQuery('');
  };

  const wrapClass = cn(
    'w-full',
    !inline && 'bg-bg border border-border rounded-lg shadow-modal',
    className
  );

  /* Internal typeahead — only rendered when NOT hidden */
  const TypeaheadBar = !hideTypeahead ? (
    <div className="px-4 py-3 border-b border-border">
      <div className="relative">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={internalQuery}
          onChange={(e) => setInternalQuery(e.target.value)}
          placeholder={levelPlaceholder(currentLevel, t)}
          className="w-full h-10 pl-9 pr-3 rounded-md border border-border bg-bg text-fg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>
    </div>
  ) : null;

  /* Root view (no active code) */
  if (!activeCode) {
    return (
      <div
        className={wrapClass}
        style={!inline ? { backgroundColor: 'rgb(var(--color-bg))' } : undefined}
      >
        {TypeaheadBar}

        {showFreeTextRow && (
          <div className="py-1">
            <SuggestionRow
              label={t('searchCascade.searchAnywhereFor', { query: query.trim() })}
              subtitle={t('searchCascade.searchAnywhereSubtitle')}
              icon="map"
              tint="brand"
              onClick={selectFreeText}
            />
          </div>
        )}

        {!query.trim() && (
          <>
            <div className="px-4 pt-3 pb-1">
              <p className="text-xs font-extrabold text-fg uppercase tracking-wider">
                {t('searchCascade.suggestedDestinations')}
              </p>
            </div>

            <div className="max-h-[340px] overflow-y-auto scrollbar-thin py-1">
              <SuggestionRow
                label={t('searchCascade.nearby')}
                subtitle={t('searchCascade.nearbySubtitle')}
                icon="compass"
                tint="blue"
                onClick={() => selectAny()}
              />

              {neighborhoods.map((n) => (
                <SuggestionRow
                  key={n.value}
                  label={n.label}
                  subtitle={n.subtitle || ''}
                  icon={n.icon || 'building'}
                  tint={n.tint || 'brand'}
                  onClick={() =>
                    handleNeighborhoodClick(n, { findByCode, onChange, onClose })
                  }
                />
              ))}

              {regions.map((r) => {
                const covered = neighborhoods.some(
                  (n) => n.location_code === r.code
                );
                if (covered) return null;
                return (
                  <SuggestionRow
                    key={r.code}
                    label={r.label}
                    subtitle={t('searchCascade.regionSubtitle')}
                    icon="wheat"
                    tint="amber"
                    onClick={() => drillInto(r)}
                    onDrill
                  />
                );
              })}
            </div>
          </>
        )}

        {query.trim() && globalSearchResults.length > 0 && (
          <div className="max-h-[340px] overflow-y-auto scrollbar-thin py-1">
            {globalSearchResults.map((node) => (
              <SuggestionRow
                key={node.code}
                label={node.label}
                subtitle={locationSubtitle(node, { findByCode })}
                icon={levelIcon(node.level)}
                tint={levelTint(node.level)}
                onClick={() => selectNode(node)}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  /* Drilled-in view */
  return (
    <div
      className={wrapClass}
      style={!inline ? { backgroundColor: 'rgb(var(--color-bg))' } : undefined}
    >
      <div className="flex items-center gap-2 px-4 pt-3 pb-2 border-b border-border">
        <button
          type="button"
          onClick={goBack}
          aria-label={t('common.button.back')}
          className="w-7 h-7 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center transition-colors shrink-0"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-1 text-xs font-bold text-fg truncate">
          {path.map((seg, i) => (
            <span key={seg.code} className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => goToSegment(seg.code)}
                className="hover:underline truncate"
              >
                {seg.label}
              </button>
              {i < path.length - 1 && (
                <ChevronRight className="w-3 h-3 text-muted shrink-0" />
              )}
            </span>
          ))}
        </div>
      </div>

      {TypeaheadBar}

      <div className="max-h-[300px] overflow-y-auto scrollbar-thin py-1">
        {allowStop && (
          <SuggestionRow
            label={t('searchCascade.anyAt', { level: activeNode?.label || '' })}
            subtitle=""
            icon="map"
            tint="neutral"
            onClick={selectAny}
          />
        )}

        {filteredChildren.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted">
            {t('searchCascade.noResults')}
          </p>
        ) : (
          filteredChildren.map((child) => (
            <SuggestionRow
              key={child.code}
              label={child.label}
              subtitle={locationSubtitle(child, { findByCode })}
              icon={levelIcon(child.level)}
              tint={levelTint(child.level)}
              onClick={() => drillInto(child)}
              onDrill={childrenOf(child.code).length > 0}
            />
          ))
        )}
      </div>
    </div>
  );
}

function pickDeepestValue(value, levels) {
  for (let i = levels.length - 1; i >= 0; i -= 1) {
    const lvl = levels[i];
    if (value[lvl]) return value[lvl];
  }
  return null;
}

function nextLevelFromNode(node, levels) {
  const idx = levels.indexOf(node.level);
  if (idx >= 0 && idx < levels.length - 1) return levels[idx + 1];
  return levels[0];
}

function levelPlaceholder(level, t) {
  switch (level) {
    case 'region':  return t('searchCascade.searchRegions');
    case 'zone':    return t('searchCascade.searchZones');
    case 'city':    return t('searchCascade.searchCities');
    case 'subcity': return t('searchCascade.searchSubcities');
    case 'woreda':  return t('searchCascade.searchWoredas');
    default:        return t('searchCascade.search');
  }
}

function levelIcon(level) {
  switch (level) {
    case 'region':  return 'wheat';
    case 'zone':    return 'mountain';
    case 'city':    return 'building';
    case 'subcity': return 'building';
    case 'woreda':  return 'map';
    default:        return 'map';
  }
}

function levelTint(level) {
  switch (level) {
    case 'region':  return 'amber';
    case 'zone':    return 'emerald';
    case 'city':    return 'brand';
    case 'subcity': return 'blue';
    case 'woreda':  return 'purple';
    default:        return 'neutral';
  }
}

function locationSubtitle(node, { findByCode }) {
  if (!node?.parent_id) return '';
  const parent = findByCode(node.parent_id);
  if (!parent) return '';
  return `${parent.label} · ${node.level}`;
}

function handleNeighborhoodClick(n, { findByCode, onChange, onClose }) {
  if (n.location_code) {
    const node = findByCode(n.location_code);
    if (node) {
      const chain = [];
      let cursor = node;
      while (cursor) {
        chain.unshift(cursor);
        cursor = cursor.parent_id ? findByCode(cursor.parent_id) : null;
      }
      const next = { location: '' };
      for (const seg of chain) next[seg.level] = seg.code;
      onChange?.(next);
      onClose?.();
      return;
    }
  }
  onChange?.({ location: '' });
  onClose?.();
}