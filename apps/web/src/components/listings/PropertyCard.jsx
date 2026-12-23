// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — PropertyCard
//  * Path: apps/web/src/components/listings/PropertyCard.jsx
//  *
//  * Purpose:
//  *   Airbnb-style property card. Heart state is driven by FavoritesContext,
//  *   so it stays in sync across home, /stays, /saved, search results, and
//  *   anywhere else this card renders.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// 'use client';

// import Link from 'next/link';
// import Image from 'next/image';
// import { Heart } from 'lucide-react';
// import { useI18n } from '@/hooks/useI18n.js';
// import { useFavorites } from '@/hooks/useFavorites.js';
// import { cn } from '@/lib/utils.js';

// export default function PropertyCard({ listing }) {
//   const { lang, t } = useI18n();
//   const { isFavorite, isPending, toggleFavorite } = useFavorites();

//   const saved = isFavorite(listing.id);
//   const busy = isPending(listing.id);

//   const title =
//     lang === 'am' && listing.title_am ? listing.title_am : listing.title_en;
//   const image = listing.images?.[0]?.url || '';

//   const handleSave = async (e) => {
//     e.preventDefault();
//     e.stopPropagation();
//     if (busy) return;
//     await toggleFavorite(listing.id);
//   };

//   return (
//     <Link
//       href={`/stays/${listing.id}`}
//       className="group flex flex-col cursor-pointer animate-fade-in"
//     >
//       {/* Image wrapper */}
//       <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-800 mb-3">
//         {image ? (
//           <Image
//             src={image}
//             alt={title}
//             fill
//             sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
//             className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
//           />
//         ) : (
//           <div className="w-full h-full flex items-center justify-center text-muted text-xs">
//             No image
//           </div>
//         )}

//         {/* Hybrid badge */}
//         <div className="absolute top-3 left-3">
//           <span className="bg-white/90 dark:bg-neutral-900/90 text-fg text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm backdrop-blur-sm">
//             {t('listings.card.hybridBadge')}
//           </span>
//         </div>

//         {/* Heart */}
//         <button
//           type="button"
//           onClick={handleSave}
//           disabled={busy}
//           aria-label={saved ? 'Remove from saved' : 'Save stay'}
//           aria-pressed={saved}
//           className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center hover:scale-110 transition-transform disabled:opacity-70"
//         >
//           <Heart
//             className={cn(
//               'w-5 h-5 drop-shadow-md transition-colors',
//               saved
//                 ? 'fill-favorite text-favorite'
//                 : 'fill-black/20 text-white hover:fill-black/40'
//             )}
//           />
//         </button>
//       </div>

//       {/* Card body */}
//       <div className="flex flex-col space-y-1">
//         <div className="flex items-center justify-between text-xs">
//           <span className="font-bold text-fg line-clamp-1">{listing.city}</span>
//         </div>

//         <p className="text-xs text-muted line-clamp-1">{title}</p>

//         <div className="pt-1 text-xs">
//           <span className="font-bold text-fg">
//             {Number(listing.short_rate).toLocaleString()} ETB
//           </span>
//           <span className="text-muted"> / {t('common.unit.night')}</span>
//           <span className="text-neutral-300 dark:text-neutral-700 mx-1">•</span>
//           <span className="font-semibold">
//             {Number(listing.long_rate).toLocaleString()} ETB
//           </span>
//           <span className="text-muted"> / {t('common.unit.month')}</span>
//         </div>
//       </div>
//     </Link>
//   );
// }



















/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — PropertyCard
 * Path: apps/web/src/components/listings/PropertyCard.jsx
 *
 * Purpose:
 *   Airbnb-style property card. Heart state is driven by FavoritesContext,
 *   so it stays in sync across home, /stays, /saved, search results, and
 *   anywhere else this card renders.
 *
 * Property type pill:
 *   Shows the property type inline next to the city. `Apartment` is skipped
 *   (the common type — no signal added). Multi-unit types (Hotel, Guest
 *   House, etc.) additionally show "· N rooms" once the units model is
 *   active; for now they show just the type name.
 *
 *   Label is pulled from the config (`features.property_types_list`) using
 *   the current language — so an admin-added type renders without code
 *   changes. Falls back to `listings.type.<value>` i18n key if the config
 *   isn't loaded yet.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Heart } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { useFavorites } from '@/hooks/useFavorites.js';
import { useConfig } from '@/hooks/useConfig.js';
import { BOOKING_MODELS } from '@marefiyaye/shared/constants';
import { cn } from '@/lib/utils.js';

/* Types whose pill we skip — the common type adds noise without signal. */
const SKIP_PILL_TYPES = new Set(['Apartment']);

export default function PropertyCard({ listing }) {
  const { lang, t } = useI18n();
  const { get } = useConfig();
  const { isFavorite, isPending, toggleFavorite } = useFavorites();

  const saved = isFavorite(listing.id);
  const busy = isPending(listing.id);

  const title =
    lang === 'am' && listing.title_am ? listing.title_am : listing.title_en;
  const image = listing.images?.[0]?.url || '';

  /* Resolve the property type label from config (falls back to i18n key) */
  const propertyTypes = get('features.property_types_list', []) || [];
  const matchedType = propertyTypes.find((pt) => pt.value === listing.property_type);
  const typeLabel = matchedType
    ? lang === 'am'
      ? matchedType.label_am
      : matchedType.label_en
    : listing.property_type;

  const showTypePill =
    listing.property_type && !SKIP_PILL_TYPES.has(listing.property_type);

  const isPerUnit = listing.booking_model === BOOKING_MODELS.PER_UNIT;

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    await toggleFavorite(listing.id);
  };

  return (
    <Link
      href={`/stays/${listing.id}`}
      className="group flex flex-col cursor-pointer animate-fade-in"
    >
      {/* Image wrapper */}
      <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-800 mb-3">
        {image ? (
          <Image
            src={image}
            alt={title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted text-xs">
            No image
          </div>
        )}

        {/* Hybrid badge */}
        <div className="absolute top-3 left-3">
          <span className="bg-white/90 dark:bg-neutral-900/90 text-fg text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm backdrop-blur-sm">
            {t('listings.card.hybridBadge')}
          </span>
        </div>

        {/* Heart */}
        <button
          type="button"
          onClick={handleSave}
          disabled={busy}
          aria-label={saved ? 'Remove from saved' : 'Save stay'}
          aria-pressed={saved}
          className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center hover:scale-110 transition-transform disabled:opacity-70"
        >
          <Heart
            className={cn(
              'w-5 h-5 drop-shadow-md transition-colors',
              saved
                ? 'fill-favorite text-favorite'
                : 'fill-black/20 text-white hover:fill-black/40'
            )}
          />
        </button>
      </div>

      {/* Card body */}
      <div className="flex flex-col space-y-1">
        <div className="flex items-center justify-between text-xs gap-2">
          <span className="font-bold text-fg line-clamp-1">{listing.city}</span>
          {showTypePill && (
            <span
              className={cn(
                'shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap',
                isPerUnit
                  ? 'bg-info-bg text-info-fg'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
              )}
            >
              {typeLabel}
            </span>
          )}
        </div>

        <p className="text-xs text-muted line-clamp-1">{title}</p>

        <div className="pt-1 text-xs">
          <span className="font-bold text-fg">
            {Number(listing.short_rate).toLocaleString()} ETB
          </span>
          <span className="text-muted"> / {t('common.unit.night')}</span>
          <span className="text-neutral-300 dark:text-neutral-700 mx-1">•</span>
          <span className="font-semibold">
            {Number(listing.long_rate).toLocaleString()} ETB
          </span>
          <span className="text-muted"> / {t('common.unit.month')}</span>
        </div>
      </div>
    </Link>
  );
}