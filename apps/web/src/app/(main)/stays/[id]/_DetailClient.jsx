/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Detail Page Client
 * Path: apps/web/src/app/(main)/stays/[id]/_DetailClient.jsx
 *
 * Purpose:
 *   Airbnb-style detail page. Mobile-first:
 *     - Mobile: stacked sections
 *     - md+:    2-col layout (7/5 split)
 *
 * Per-unit listings:
 *   - RoomPicker appears between the header and the description when
 *     `booking_model === 'per_unit'` and there is at least one active unit.
 *   - The picked `unitId` is passed down to `BookingWidget` so its quote and
 *     booking endpoint calls target the selected room.
 *   - When no unit is picked yet, BookingWidget shows a hint and disables
 *     the CTA.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect, useState } from 'react';
import { Star, ShieldCheck, MapPin, Building2 } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { useConfig } from '@/hooks/useConfig.js';
import Container from '@/components/layout/Container.jsx';
import Stack from '@/components/layout/Stack.jsx';
import Breadcrumb from '@/components/layout/Breadcrumb.jsx';
import PropertyGallery from '@/components/listings/PropertyGallery.jsx';
import AmenitiesList from '@/components/listings/AmenitiesList.jsx';
import BookingWidget from '@/components/booking/BookingWidget.jsx';
import RoomPicker from '@/components/listing/RoomPicker.jsx';
import api from '@/lib/api.js';
import { BOOKING_MODELS } from '@marefiyaye/shared/constants';

export default function DetailClient({ listing }) {
  const { t, lang } = useI18n();
  const { get } = useConfig();

  const isPerUnit = listing.booking_model === BOOKING_MODELS.PER_UNIT;

  const [units, setUnits] = useState([]);
  const [unitsLoading, setUnitsLoading] = useState(isPerUnit);
  const [selectedUnitId, setSelectedUnitId] = useState(null);

  /* Fetch units for per-unit listings */
  useEffect(() => {
    if (!isPerUnit) return;
    let cancelled = false;
    (async () => {
      setUnitsLoading(true);
      try {
        const { data } = await api.get(`/listings/${listing.id}/units`);
        if (!cancelled) {
          const list = Array.isArray(data?.units) ? data.units : [];
          setUnits(list);
          if (list.length > 0 && !selectedUnitId) {
            setSelectedUnitId(list[0].id);
          }
        }
      } catch {
        if (!cancelled) setUnits([]);
      } finally {
        if (!cancelled) setUnitsLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listing.id, isPerUnit]);

  const title =
    lang === 'am' && listing.title_am ? listing.title_am : listing.title_en;
  const description =
    lang === 'am' && listing.description_am
      ? listing.description_am
      : listing.description_en;

  const propertyTypes = get('features.property_types_list', []) || [];
  const matchedType = propertyTypes.find((pt) => pt.value === listing.property_type);
  const typeLabel = matchedType
    ? lang === 'am'
      ? matchedType.label_am
      : matchedType.label_en
    : listing.property_type;

  return (
    <>
      <Breadcrumb
        items={[
          { label: t('common.nav.explore'), href: '/stays' },
          { label: title },
        ]}
      />

      <Container>
        <Stack size="lg" className="py-6 sm:py-8">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-fg">
              {title}
            </h1>
            <div className="flex items-center flex-wrap gap-3 text-xs text-muted mt-2">
              <span className="flex items-center gap-1 font-bold text-fg">
                <Star className="w-3.5 h-3.5 fill-fg" />
                4.9 (0 reviews)
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {listing.city}
                {listing.subcity ? `, ${listing.subcity}` : ''}
              </span>
              {listing.property_type && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-bold text-fg">
                    <Building2 className="w-3.5 h-3.5" />
                    {typeLabel}
                  </span>
                </>
              )}
              {listing.is_verified && (
                <>
                  <span>•</span>
                  <span className="text-emerald-600 font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {t('listings.detail.verifiedListing')}
                  </span>
                </>
              )}
            </div>
          </div>

          <PropertyGallery images={listing.images || []} title={title} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-2">
            <div className="lg:col-span-7 space-y-8">
              {/* Room picker for per-unit listings */}
              {isPerUnit && !unitsLoading && units.length > 0 && (
                <div className="pb-6 border-b border-border">
                  <RoomPicker
                    units={units}
                    value={selectedUnitId}
                    onChange={setSelectedUnitId}
                  />
                </div>
              )}

              <div className="pb-6 border-b border-border">
                <h2 className="text-lg font-bold text-fg">
                  {t('listings.detail.hostedBy', { type: typeLabel })}
                </h2>
                <p className="text-xs text-muted mt-1">
                  {listing.bedrooms} {t('common.unit.rooms')} • {listing.bathrooms}{' '}
                  {t('common.unit.baths')} •{' '}
                  {listing.is_furnished
                    ? t('listings.detail.furnished')
                    : t('listings.detail.unfurnished')}
                </p>
              </div>

              <div className="pb-6 border-b border-border">
                <h3 className="text-base font-bold text-fg mb-2">
                  {t('listings.detail.about')}
                </h3>
                <p className="text-sm text-muted leading-relaxed whitespace-pre-line">
                  {description}
                </p>
              </div>

              <div className="pb-6 border-b border-border">
                <h3 className="text-base font-bold text-fg mb-3">
                  {t('listings.detail.amenities')}
                </h3>
                <AmenitiesList amenities={listing.amenities || []} />
              </div>

              <div>
                <h3 className="text-base font-bold text-fg mb-3">
                  {t('listings.detail.houseRules')}
                </h3>
                <div className="grid sm:grid-cols-2 gap-3 text-xs text-muted">
                  <div className="p-3 rounded-md bg-neutral-50 dark:bg-neutral-800/50 border border-border">
                    <p className="font-bold text-fg mb-1">
                      {t('listings.detail.flexibleCancellation')}
                    </p>
                    <p>{t('listings.detail.flexibleCancellationDesc')}</p>
                  </div>
                  <div className="p-3 rounded-md bg-neutral-50 dark:bg-neutral-800/50 border border-border">
                    <p className="font-bold text-fg mb-1">
                      {t('listings.detail.bankGuarantee')}
                    </p>
                    <p>{t('listings.detail.bankGuaranteeDesc')}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <BookingWidget
                listing={listing}
                selectedUnitId={isPerUnit ? selectedUnitId : null}
                units={units}
              />
            </div>
          </div>
        </Stack>
      </Container>
    </>
  );
}