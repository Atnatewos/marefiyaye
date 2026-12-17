/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — SearchPillWhere
 * Path: apps/web/src/components/search/SearchPillWhere.jsx
 *
 * Purpose:
 *   The "Where" segment panel — Airbnb-style results list.
 *
 *   Since the search input now lives IN the pill's Where segment (SearchPill),
 *   this component receives `query` as a prop and renders only the results:
 *     - query empty → suggested destinations (flat list)
 *     - query non-empty → matching canonical locations
 *     - no match → "Search anywhere for 'X'" free-text row
 *
 *   No typeahead input inside this panel — the pill's input IS the typeahead.
 *
 *   No "Apply" button — the pick is instant. Clicking anywhere in the panel
 *   triggers onChange + onClose.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import LocationCascade from '../location/LocationCascade.jsx';

export default function SearchPillWhere({
  value,
  onChange,
  query = '',
  onQueryConsumed,
  onClose,
}) {
  /* Adapt draft field names → cascade field names */
  const cascadeValue = {
    region: value.region,
    zone: value.zone,
    city: value.city,
    subcity: value.subcity,
    woreda: value.woreda,
    location: value.location,
  };

  const handleChange = (next) => {
    const hasCanonical = Boolean(
      next.region || next.zone || next.city || next.subcity || next.woreda
    );

    onChange({
      ...value,
      region: hasCanonical ? next.region || '' : '',
      zone: hasCanonical ? next.zone || '' : '',
      city: hasCanonical ? next.city || '' : '',
      subcity: hasCanonical ? next.subcity || '' : '',
      woreda: hasCanonical ? next.woreda || '' : '',
      location: hasCanonical ? '' : (next.location || ''),
    });
    onQueryConsumed?.();
    onClose?.();
  };

  return (
    <div className="p-2">
      <LocationCascade
        value={cascadeValue}
        onChange={handleChange}
        onClose={onClose}
        externalQuery={query}
        allowStop
        levels={['region', 'zone', 'city', 'subcity', 'woreda']}
        hideTypeahead
      />
    </div>
  );
}