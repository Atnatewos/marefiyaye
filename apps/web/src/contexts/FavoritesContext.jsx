/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Favorites Context
 * Path: apps/web/src/contexts/FavoritesContext.jsx
 *
 * Purpose:
 *   Centralized state for the user's saved listings. Every PropertyCard reads
 *   from this context to decide whether to show the "saved" heart, and every
 *   click flows through `toggleFavorite` — meaning the state is consistent
 *   across the entire app (home, /stays, /saved, search results, etc.).
 *
 *   Behavior:
 *     - Optimistic updates: the heart flips instantly, then the API call
 *       runs in the background.
 *     - Failure rollback: if the API fails, the heart reverts.
 *     - Guest handling: if the user is not logged in, the caller is
 *       responsible for redirecting to /login (the toggle is a no-op here).
 *
 *   Provider is mounted at the root (inside AuthProvider) so every page
 *   shares the same instance.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuth } from '@/hooks/useAuth.js';
import { useToast } from '@/hooks/useToast.js';
import api from '@/lib/api.js';

const FavoritesContext = createContext(null);

/**
 * @param {object} props
 * @param {string[]} [props.initialIds] - server-preloaded favorite IDs
 * @param {React.ReactNode} props.children
 */
export function FavoritesProvider({ initialIds = [], children }) {
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  /* Set of favorited listing IDs. Using a Set for O(1) lookups. */
  const [ids, setIds] = useState(() => new Set(initialIds));

  /* Track in-flight toggle requests per listing to prevent double-clicks. */
  const [pending, setPending] = useState(() => new Set());

  /**
   * When the user logs out, clear local favorites so the next login starts
   * fresh from the server payload (the server component re-fetches on
   * navigation).
   */
  useEffect(() => {
    if (!isAuthenticated) {
      setIds(new Set());
    }
  }, [isAuthenticated]);

  /**
   * Re-sync with the server. Called by pages that need a fresh snapshot
   * (e.g., after login).
   */
  const refresh = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const { data } = await api.get('/me/favorites/ids');
      setIds(new Set(data?.ids || []));
    } catch {
      /* Silent — the next navigation will re-fetch from the server. */
    }
  }, [isAuthenticated]);

  /**
   * Toggles a listing's favorite state with optimistic UI.
   *
   * @param {string} listingId
   * @returns {Promise<boolean>} - the resulting saved state
   */
  const toggleFavorite = useCallback(
    async (listingId) => {
      if (!isAuthenticated) {
        toast.info('Log in to save stays');
        return false;
      }
      if (pending.has(listingId)) return ids.has(listingId);

      const wasSaved = ids.has(listingId);
      const next = !wasSaved;

      /* Optimistic update */
      setIds((prev) => {
        const nextSet = new Set(prev);
        if (next) nextSet.add(listingId);
        else nextSet.delete(listingId);
        return nextSet;
      });
      setPending((prev) => new Set(prev).add(listingId));

      try {
        if (next) await api.post(`/me/favorites/${listingId}`);
        else await api.delete(`/me/favorites/${listingId}`);
        return next;
      } catch (err) {
        /* Rollback on failure */
        setIds((prev) => {
          const nextSet = new Set(prev);
          if (wasSaved) nextSet.add(listingId);
          else nextSet.delete(listingId);
          return nextSet;
        });
        toast.error(err?.message || 'Could not update favorites');
        return wasSaved;
      } finally {
        setPending((prev) => {
          const nextSet = new Set(prev);
          nextSet.delete(listingId);
          return nextSet;
        });
      }
    },
    [ids, pending, isAuthenticated, toast]
  );

  /**
   * Removes a listing from favorites locally without an API call.
   * Used by /saved page to prune the list after an unsave happens
   * elsewhere (e.g., user unsaves on home, then navigates to /saved).
   */
  const removeLocal = useCallback((listingId) => {
    setIds((prev) => {
      const nextSet = new Set(prev);
      nextSet.delete(listingId);
      return nextSet;
    });
  }, []);

  const value = useMemo(
    () => ({
      ids,
      isFavorite: (listingId) => ids.has(listingId),
      isPending: (listingId) => pending.has(listingId),
      toggleFavorite,
      removeLocal,
      refresh,
      count: ids.size,
    }),
    [ids, pending, toggleFavorite, removeLocal, refresh]
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

/**
 * Access the favorites context. Throws if called outside the provider.
 *
 * @returns {{
 *   ids: Set<string>,
 *   isFavorite: (id: string) => boolean,
 *   isPending: (id: string) => boolean,
 *   toggleFavorite: (id: string) => Promise<boolean>,
 *   removeLocal: (id: string) => void,
 *   refresh: () => Promise<void>,
 *   count: number,
 * }}
 */
export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used within <FavoritesProvider>');
  return ctx;
}

export default FavoritesContext;