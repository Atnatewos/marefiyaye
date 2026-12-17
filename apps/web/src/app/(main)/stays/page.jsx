// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — /stays Page (Server)
//  * Path: apps/web/src/app/(main)/stays/page.jsx
//  *
//  * Purpose:
//  *   Reads URL filters, calls the API, renders StaysClient with data + meta.
//  *
//  *   Supported query params:
//  *     ?mode=all|short|long
//  *     ?location=city name
//  *     ?type=Property type
//  *     ?budget=number
//  *     ?min_price=number
//  *     ?max_price=number
//  *     ?amenities=wifi,parking
//  *     ?stay_type=short_term|long_term|hybrid
//  *     ?verified=true
//  *     ?furnished=true
//  *     ?wifi=true
//  *     ?sort=newest|price_asc|price_desc|rating_desc
//  *     ?page=number
//  *     ?limit=number
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// import StaysClient from './_StaysClient.jsx';
// import { env } from '@/lib/env.js';
// import { platformConfig } from '@marefiyaye/shared/platform';

// /* ── Fetch listings ──────────────────────────────────────────────────────── */

// /**
//  * Fetches listings for the current filter set.
//  *
//  * @param {URLSearchParams} searchParams
//  * @returns {Promise<{ listings: object[], meta: object }>}
//  */
// async function fetchListings(searchParams) {
//   const qs = searchParams.toString();
//   const url = `${env.apiBaseUrl}/listings${qs ? `?${qs}` : ''}`;

//   try {
//     const res = await fetch(url, { cache: 'no-store' });
//     if (!res.ok) return { listings: [], meta: {} };
//     const parsed = await res.json();
//     return {
//       listings: parsed?.data?.listings || [],
//       meta: parsed?.meta || {},
//     };
//   } catch {
//     return { listings: [], meta: {} };
//   }
// }

// /* ── Metadata ───────────────────────────────────────────────────────────── */

// export async function generateMetadata({ searchParams }) {
//   const params = await searchParams;
//   const city = params.location ? ` in ${params.location}` : '';
//   const mode =
//     params.mode === 'short'
//       ? ' (Short Stay)'
//       : params.mode === 'long'
//         ? ' (Long Term)'
//         : '';
//   return {
//     title: `Explore stays${city}${mode} — ${platformConfig.identity.name}`,
//     description:
//       'Browse verified homes for short daily stays or long monthly leases across Ethiopia.',
//   };
// }

// /* ── Page ───────────────────────────────────────────────────────────────── */

// const PASSTHROUGH_KEYS = [
//   'mode',
//   'location',
//   'type',
//   'budget',
//   'min_price',
//   'max_price',
//   'amenities',
//   'stay_type',
//   'verified',
//   'furnished',
//   'wifi',
//   'sort',
//   'page',
//   'limit',
// ];

// export default async function StaysPage({ searchParams }) {
//   const params = await searchParams;

//   /* Normalize incoming params to a URLSearchParams-compatible set. */
//   const cleanParams = new URLSearchParams();
//   for (const key of PASSTHROUGH_KEYS) {
//     if (params[key] !== undefined && params[key] !== '') {
//       cleanParams.set(key, String(params[key]));
//     }
//   }

//   const { listings, meta } = await fetchListings(cleanParams);

//   return <StaysClient listings={listings} meta={meta} searchSummary={params} />;
// }






















/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — /stays Page (Server)
 * Path: apps/web/src/app/(main)/stays/page.jsx
 *
 * Purpose:
 *   Reads URL filters, calls the API, renders StaysClient with data + meta.
 *
 *   Forwarded params (all optional):
 *     region, zone, city_code, subcity, woreda
 *     check_in, check_out, months, guests
 *     mode, amenities, verified, furnished, wifi
 *     min_price, max_price, stay_type, sort, page, limit
 * ─────────────────────────────────────────────────────────────────────────────
 */

import StaysClient from './_StaysClient.jsx';
import { env } from '@/lib/env.js';
import { platformConfig } from '@marefiyaye/shared/platform';

/* ── Fetch listings ──────────────────────────────────────────────────────── */

async function fetchListings(searchParams) {
  const qs = searchParams.toString();
  const url = `${env.apiBaseUrl}/listings${qs ? `?${qs}` : ''}`;

  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return { listings: [], meta: {} };
    const parsed = await res.json();
    return {
      listings: parsed?.data?.listings || [],
      meta: parsed?.meta || {},
    };
  } catch {
    return { listings: [], meta: {} };
  }
}

/* ── Metadata ───────────────────────────────────────────────────────────── */

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const city = params.location ? ` in ${params.location}` : '';
  const mode =
    params.mode === 'short'
      ? ' (Short Stay)'
      : params.mode === 'long'
        ? ' (Long Term)'
        : '';
  return {
    title: `Explore stays${city}${mode} — ${platformConfig.identity.name}`,
    description:
      'Browse verified homes for short daily stays or long monthly leases across Ethiopia.',
  };
}

/* ── Page ───────────────────────────────────────────────────────────────── */

/**
 * The list of query params forwarded to the API.
 * Note: `check_in` / `check_out` / `months` / `guests` are forwarded for URL
 * fidelity — the API does not yet filter availability by dates. This is
 * planned for a future round.
 */
const FORWARDED_PARAMS = [
  'region', 'zone', 'city_code', 'subcity', 'woreda',
  'check_in', 'check_out', 'months', 'guests',
  'mode', 'amenities', 'verified', 'furnished', 'wifi',
  'min_price', 'max_price', 'stay_type', 'sort',
  'page', 'limit',
  'location', 'type', 'budget', // legacy text params
];

export default async function StaysPage({ searchParams }) {
  const params = await searchParams;

  const cleanParams = new URLSearchParams();
  for (const key of FORWARDED_PARAMS) {
    if (params[key] !== undefined && params[key] !== '') {
      cleanParams.set(key, String(params[key]));
    }
  }

  const { listings, meta } = await fetchListings(cleanParams);

  return <StaysClient listings={listings} meta={meta} searchSummary={params} />;
}