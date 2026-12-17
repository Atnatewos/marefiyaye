/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Homepage Server
 * Path: apps/web/src/app/(main)/page.jsx
 *
 * Purpose:
 *   Fetches approved listings server-side for the Airbnb-style landing.
 *   The listings are passed to HomeClient, which groups them by city and
 *   renders a horizontal row per city.
 *
 *   Why fetch here vs. client-side:
 *     - Fast first paint — listings are already in the HTML on server render.
 *     - SEO — the listing cards are crawlable.
 *     - No loading spinner — user sees content immediately.
 *
 *   The limit is 100 — enough for the platform at launch. If inventory
 *   exceeds 100 approved listings, we'll switch to a grouped endpoint.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import HomeClient from './_HomeClient.jsx';
import { env } from '@/lib/env.js';
import { platformConfig } from '@marefiyaye/shared/platform';

/**
 * Fetches approved listings from the API. On any error, returns an empty
 * array — the page renders the empty state instead of crashing.
 */
async function fetchListings() {
  try {
    const res = await fetch(`${env.apiBaseUrl}/listings?limit=100`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const parsed = await res.json();
    return parsed?.data?.listings || [];
  } catch {
    return [];
  }
}

export const metadata = {
  title: `${platformConfig.identity.name} (${platformConfig.identity.nameAm}) - Find homes in Ethiopia`,
  description:
    "Ethiopia's hybrid rental marketplace. Daily stays and monthly leases — verified hosts, manual payment, no broker fees.",
};

export default async function HomePage() {
  const listings = await fetchListings();
  return <HomeClient listings={listings} />;
}