/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — useSearchConfig Hook
 * Path: apps/web/src/hooks/useSearchConfig.js
 *
 * Purpose:
 *   Single hook that resolves every search filter option from the God Panel
 *   config. All labels are localized.
 *
 *   Now also exposes `neighborhoods` — the "Suggested destinations" list used
 *   by the Airbnb-style Where panel. Each entry carries `label`, `subtitle`,
 *   `icon`, `tint`, `location_code`.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useMemo } from 'react';
import { useConfig } from './useConfig.js';
import { useI18n } from './useI18n.js';

/**
 * Localizes a single option — respects per-locale label fields.
 * @param {object} item
 * @param {'en'|'am'|'om'|'ti'} lang
 */
function localize(item, lang) {
  const localeLabel = item[`label_${lang}`];
  const label = (typeof localeLabel === 'string' && localeLabel.trim())
    ? localeLabel
    : item.label_en;
  const localeSub = item[`subtitle_${lang}`];
  const subtitle = (typeof localeSub === 'string' && localeSub.trim())
    ? localeSub
    : (item.subtitle_en || '');
  return {
    value: item.value,
    label,
    subtitle,
    icon: item.icon || null,
    tint: item.tint || 'neutral',
    location_code: item.location_code || null,
  };
}

/**
 * Resolves a list — returns localized items, preserving `icon` + `tint`.
 */
function localizeList(list, fallback, lang) {
  const source = Array.isArray(list) && list.length > 0 ? list : fallback;
  return source.map((item) => localize(item, lang));
}

export function useSearchConfig() {
  const { get } = useConfig();
  const { lang } = useI18n();

  return useMemo(() => {
    const fallbackRegions = [
      { value: 'Bole', label_en: 'Bole', label_am: 'ቦሌ' },
      { value: 'Kazanchis', label_en: 'Kazanchis', label_am: 'ካዛንቺስ' },
      { value: 'Old Airport', label_en: 'Old Airport', label_am: 'የቀድሞ አየር ማረፊያ' },
      { value: 'CMC', label_en: 'CMC', label_am: 'ሲኤምሲ' },
      { value: 'Hawassa', label_en: 'Hawassa', label_am: 'ሀዋሳ' },
      { value: 'Bishoftu', label_en: 'Bishoftu', label_am: 'ቢሾፍቱ' },
      { value: 'Fitche', label_en: 'Fitche', label_am: 'ፍቼ' },
    ];
    const fallbackPropertyTypes = [
      { value: 'Apartment', label_en: 'Apartment', label_am: 'አፓርታማ' },
      { value: 'Villa', label_en: 'Villa', label_am: 'ቪላ' },
      { value: 'Guest House', label_en: 'Guest House', label_am: 'እንግዳ ማረፊያ' },
      { value: 'Condo', label_en: 'Condo', label_am: 'ኮንዶሚኒየም' },
      { value: 'Studio', label_en: 'Studio', label_am: 'ስቱዲዮ' },
      { value: 'Townhouse', label_en: 'Townhouse', label_am: 'ታውንሃውስ' },
    ];
    const fallbackStayTypes = [
      { value: 'short_term', label_en: 'Short term', label_am: 'አጭር ጊዜ' },
      { value: 'long_term', label_en: 'Long term', label_am: 'ረጅም ጊዜ' },
      { value: 'hybrid', label_en: 'Hybrid', label_am: 'ሁለቱም' },
    ];
    const fallbackSortOptions = [
      { value: 'newest', label_en: 'Newest first', label_am: 'አዲስ በመጀመሪያ' },
      { value: 'price_asc', label_en: 'Price: low to high', label_am: 'ዋጋ፡ ከዝቅተኛ ወደ ከፍተኛ' },
      { value: 'price_desc', label_en: 'Price: high to low', label_am: 'ዋጋ፡ ከከፍተኛ ወደ ዝቅተኛ' },
      { value: 'rating_desc', label_en: 'Top rated', label_am: 'ከፍተኛ ደረጃ' },
    ];
    const fallbackAmenities = [
      { value: 'wifi', label_en: 'Wi-Fi', label_am: 'ዋይፋይ' },
      { value: 'parking', label_en: 'Parking', label_am: 'መኪና ማቆሚያ' },
      { value: 'generator', label_en: 'Generator', label_am: 'ጀነሬተር' },
      { value: 'security', label_en: '24/7 Security', label_am: '24/7 ጥበቃ' },
      { value: 'kitchen', label_en: 'Kitchen', label_am: 'ኩሽና' },
      { value: 'tv', label_en: 'Smart TV', label_am: 'ስማርት ቲቪ' },
      { value: 'balcony', label_en: 'Balcony', label_am: 'በረንዳ' },
      { value: 'pool', label_en: 'Swimming Pool', label_am: 'የመዋኛ ገና' },
      { value: 'elevator', label_en: 'Elevator', label_am: 'አሳንሰር' },
    ];
    const fallbackNeighborhoods = [];

    return {
      regions: localizeList(get('search.regions', null), fallbackRegions, lang),
      neighborhoods: localizeList(
        get('search.neighborhoods', null),
        fallbackNeighborhoods,
        lang
      ),
      propertyTypes: localizeList(
        get('features.property_types_list', null),
        fallbackPropertyTypes,
        lang
      ),
      stayTypes: localizeList(get('search.stay_types', null), fallbackStayTypes, lang),
      sortOptions: localizeList(get('search.sort_options', null), fallbackSortOptions, lang),
      amenities: localizeList(
        get('features.amenities_list', null),
        fallbackAmenities,
        lang
      ),
      maxPrice: get('search.max_price', 500000),
      defaultLimit: get('search.default_limit', 12),
      showVerifiedChip: get('search.show_verified_chip', true),
      showFurnishedChip: get('search.show_furnished_chip', true),
      showWifiChip: get('search.show_wifi_chip', true),
    };
  }, [get, lang]);
}

export default useSearchConfig;