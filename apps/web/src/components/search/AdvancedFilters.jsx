/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Advanced Filters popover
 * Path: apps/web/src/components/search/AdvancedFilters.jsx
 *
 * Purpose:
 *   Airbnb-style advanced filter panel: price range, stay type, amenities.
 *   Every option is config-driven through `useSearchConfig`.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useI18n } from '../../hooks/useI18n.js';
import { useSearchConfig } from '../../hooks/useSearchConfig.js';
import { Modal, Button, Input } from '../ui';

export default function AdvancedFilters({ open, onClose, current }) {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { stayTypes, amenities: amenityOptions } = useSearchConfig();

  const [minPrice, setMinPrice] = useState(current.min_price || '');
  const [maxPrice, setMaxPrice] = useState(current.max_price || '');
  const [stayType, setStayType] = useState(current.stay_type || '');
  const [amenities, setAmenities] = useState(current.amenities || []);

  useEffect(() => {
    if (!open) return;
    setMinPrice(current.min_price || '');
    setMaxPrice(current.max_price || '');
    setStayType(current.stay_type || '');
    setAmenities(current.amenities || []);
  }, [open, current]);

  const toggleAmenity = (a) => {
    setAmenities((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
    );
  };

  const apply = () => {
    const params = new URLSearchParams(searchParams);
    if (minPrice) params.set('min_price', minPrice); else params.delete('min_price');
    if (maxPrice) params.set('max_price', maxPrice); else params.delete('max_price');
    if (stayType) params.set('stay_type', stayType); else params.delete('stay_type');
    if (amenities.length) params.set('amenities', amenities.join(',')); else params.delete('amenities');
    params.delete('page');
    router.push(`/stays${params.toString() ? `?${params.toString()}` : ''}`);
    onClose();
  };

  const clearAll = () => {
    setMinPrice('');
    setMaxPrice('');
    setStayType('');
    setAmenities([]);
  };

  return (
    <Modal open={open} onClose={onClose} title={t('home.filter.filters')} size="md">
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-bold text-fg mb-2">{t('home.filter.price')}</h3>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label={t('home.filter.priceMin')}
              type="number"
              inputMode="numeric"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
            />
            <Input
              label={t('home.filter.priceMax')}
              type="number"
              inputMode="numeric"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Any"
            />
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-fg mb-2">{t('home.filter.stayType')}</h3>
          <div className="flex flex-wrap gap-2">
            {stayTypes.map((st) => (
              <button
                key={st.value}
                type="button"
                onClick={() => setStayType(stayType === st.value ? '' : st.value)}
                className={[
                  'px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors',
                  stayType === st.value
                    ? 'border-fg bg-neutral-100 dark:bg-neutral-800'
                    : 'border-border text-muted hover:border-fg hover:text-fg',
                ].join(' ')}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-fg mb-2">{t('home.filter.amenities')}</h3>
          <div className="flex flex-wrap gap-2">
            {amenityOptions.map((a) => {
              const active = amenities.includes(a.value);
              return (
                <button
                  key={a.value}
                  type="button"
                  onClick={() => toggleAmenity(a.value)}
                  className={[
                    'px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors',
                    active
                      ? 'border-fg bg-neutral-100 dark:bg-neutral-800'
                      : 'border-border text-muted hover:border-fg hover:text-fg',
                  ].join(' ')}
                >
                  {a.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-6 mt-6 border-t border-border">
        <Button variant="ghost" size="md" onClick={clearAll}>
          {t('home.filter.clear')}
        </Button>
        <Button variant="primary" size="md" onClick={apply}>
          {t('home.filter.apply')}
        </Button>
      </div>
    </Modal>
  );
}