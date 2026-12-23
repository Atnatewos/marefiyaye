/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — useMediaQuery Hook
 * Path: apps/web/src/hooks/useMediaQuery.js
 *
 * Purpose:
 *   Reactive media-query boolean. Uses `window.matchMedia` and re-renders
 *   when the media query result flips — e.g. when the viewport crosses the
 *   `lg` (1024px) breakpoint.
 *
 * SSR-safe:
 *   - On the server (or before the first client effect), returns the
 *     `defaultValue` argument (defaults to `false`).
 *   - After mount, reads the real matchMedia result.
 *   - This prevents hydration mismatches — the first client paint matches
 *     the server output, then a single re-render applies the real value if
 *     it differs.
 *
 * Usage:
 *   const isDesktop = useMediaQuery('(min-width: 1024px)');
 *   const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
 *
 * Exports:
 *   - Named:   `import { useMediaQuery } from '@/hooks/useMediaQuery.js'`
 *   - Default: `import useMediaQuery from '@/hooks/useMediaQuery.js'`
 *   Both resolve to the same function. The named export matches the
 *   convention used by the sibling hooks (useAuth, useConfig, useI18n,
 *   useToast), so consumers never hit the "is not a function" error when
 *   they copy an import line from one hook to another.
 *
 * Cleanup:
 *   Removes the change listener on unmount — no leaks.
 *
 * Fallback:
 *   If `window.matchMedia` is unavailable (very old browsers / test envs),
 *   the hook returns `defaultValue` and never subscribes.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect, useState } from 'react';

/**
 * Returns true if the given CSS media query currently matches the viewport.
 * SSR-safe (returns `defaultValue` until mounted) and updates reactively.
 *
 * @param {string} query       — a CSS media query string
 * @param {boolean} [defaultValue=false] — value to return before mount
 * @returns {boolean}
 */
export function useMediaQuery(query, defaultValue = false) {
  const [matches, setMatches] = useState(defaultValue);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const mql = window.matchMedia(query);

    /* Sync on mount — window.matchMedia may already match the query */
    setMatches(mql.matches);

    const onChange = (event) => setMatches(event.matches);

    /* Newer API uses addEventListener, older Safari uses addListener */
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    }

    /* eslint-disable-next-line no-underscore-dangle */
    mql.addListener(onChange);
    /* eslint-disable-next-line no-underscore-dangle */
    return () => mql.removeListener(onChange);
  }, [query]);

  return matches;
}

export default useMediaQuery;