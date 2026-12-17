/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Location Context
 * Path: apps/web/src/contexts/LocationContext.jsx
 *
 * Purpose:
 *   Fetches the full Ethiopian location hierarchy ONCE per session and caches
 *   it in memory. The tree is small (~250 rows) so a single request is cheaper
 *   than N+1 queries across the cascade.
 *
 *   Provides:
 *     - tree:     the raw array of location nodes
 *     - byCode:   Map for O(1) lookup
 *     - children: Map parent_code → child[]
 *     - loading:  true until first fetch completes
 *     - error:    error message if fetch failed
 *     - refresh:  force re-fetch
 *
 *   The tree is fetched on first mount of any consumer — no eager load on app
 *   boot. That keeps initial page load fast; the fetch happens when the
 *   cascade opens.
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
import api from '../lib/api.js';

const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  const [tree, setTree] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fetched, setFetched] = useState(false);

  const fetchTree = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/locations');
      setTree(data?.locations || []);
      setFetched(true);
    } catch (err) {
      setError(err.message || 'errors.network');
    } finally {
      setLoading(false);
    }
  }, [loading]);

  /* Eager fetch on first mount — the tree is tiny and the cascade needs it */
  useEffect(() => {
    if (!fetched && !loading && !error) {
      fetchTree();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Derived maps ── */
  const { byCode, childrenOf, roots } = useMemo(() => {
    const byCode = new Map();
    const children = new Map();
    const rootsList = [];

    for (const node of tree) {
      byCode.set(node.code, node);
      if (node.parent_id === null) {
        rootsList.push(node);
      } else {
        const key = node.parent_id;
        if (!children.has(key)) children.set(key, []);
        children.get(key).push(node);
      }
    }

    /* childrenOf(parentCode) → child[] */
    const childrenOf = (parentCode) => {
      if (!parentCode) return rootsList;
      const parent = byCode.get(parentCode);
      if (!parent) return [];
      return children.get(parent.id) || [];
    };

    return { byCode, childrenOf, roots: rootsList };
  }, [tree]);

  const value = useMemo(
    () => ({
      tree,
      byCode,
      childrenOf,
      roots,
      loading,
      error,
      refresh: fetchTree,
    }),
    [tree, byCode, childrenOf, roots, loading, error, fetchTree]
  );

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error('useLocationContext must be used within <LocationProvider>');
  }
  return ctx;
}

export default LocationContext;