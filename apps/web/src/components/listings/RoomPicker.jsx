/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — RoomPicker
 * Path: apps/web/src/components/listing/RoomPicker.jsx
 *
 * Purpose:
 *   Inline room card list for per-unit listings (hotels, guest houses).
 *   Renders one card per active unit — photo, title, price, capacity,
 *   and a "Select" button. Emits the chosen unit's id to the parent so the
 *   BookingWidget can bind its quote/booking to it.
 *
 * Design:
 *   - Mobile: horizontal scroll — one card at a time visible
 *   - Desktop: 2-column grid
 *   - Active room gets brand ring + check mark
 *   - "Select this room" button also acts as a confirmation
 *
 * Data shape:
 *   `units` is the array from GET /listings/:id/units
 *   `value` is the currently selected unit id (or null)
 *   `onChange(unitId)` fires when the guest picks a room
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import Image from 'next/image';
import { Bed, Bath, Users, CheckCircle2 } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { cn } from '@/lib/utils.js';

export default function RoomPicker({ units = [], value, onChange }) {
  const { t, lang } = useI18n();

  if (!Array.isArray(units) || units.length === 0) {
    return null;
  }

  return (
    <div>
      <div className="mb-3">
        <h3 className="text-base font-bold text-fg">
          {t('listings.detail.chooseRoom')}
        </h3>
        <p className="text-xs text-muted mt-1">
          {t('listings.detail.chooseRoomHint', { count: units.length })}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {units.map((unit) => {
          const title =
            lang === 'am' && unit.title_am ? unit.title_am : unit.title_en;
          const image = unit.images?.[0]?.url || '';
          const active = value === unit.id;

          return (
            <button
              key={unit.id}
              type="button"
              onClick={() => onChange(unit.id)}
              className={cn(
                'text-left rounded-[var(--radius-md)] border bg-bg overflow-hidden transition-all',
                active
                  ? 'border-brand-500 ring-2 ring-brand-500/30'
                  : 'border-border hover:border-fg/40'
              )}
            >
              <div className="relative aspect-[16/10] bg-neutral-100 dark:bg-neutral-800">
                {image ? (
                  <Image
                    src={image}
                    alt={title}
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted text-xs">
                    {t('admin.listingDetail.noImages')}
                  </div>
                )}
                {active && (
                  <div className="absolute top-2 right-2 w-8 h-8 rounded-full bg-brand-500 text-white flex items-center justify-center shadow-modal">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                )}
              </div>

              <div className="p-3 space-y-2">
                <div>
                  <p className="font-bold text-fg truncate">{title}</p>
                  {unit.description_en && (
                    <p className="text-xs text-muted truncate mt-0.5">
                      {unit.description_en}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Bed className="w-3.5 h-3.5" />
                    {unit.bedrooms}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Bath className="w-3.5 h-3.5" />
                    {unit.bathrooms}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {unit.max_guests}
                  </span>
                </div>

                <div className="flex items-baseline justify-between pt-2 border-t border-border">
                  <div>
                    <span className="text-base font-extrabold text-fg">
                      {Number(unit.nightly_rate).toLocaleString()} ETB
                    </span>
                    <span className="text-xs text-muted">
                      {' '}/ {t('common.unit.night')}
                    </span>
                  </div>
                  <span
                    className={cn(
                      'text-xs font-bold',
                      active ? 'text-brand-500' : 'text-muted'
                    )}
                  >
                    {active ? t('listings.detail.roomSelected') : t('listings.detail.selectRoom')}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}