/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — useLocationHierarchy Hook
 * Path: apps/web/src/hooks/useLocationHierarchy.js
 *
 * Purpose:
 *   Walks the location tree from LocationContext, produces localized labels,
 *   and exposes walking helpers the cascade needs. Also returns the raw tree
 *   for global search.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useMemo } from 'react';
import { useLocationContext } from '../contexts/LocationContext.jsx';
import { useI18n } from './useI18n.js';

function resolveLabel(node, t) {
  if (!node) return '';
  const short = node.code.split(':').pop();
  const key = `locations.${node.level}.${short}`;
  const v = t(key);
  if (typeof v === 'string' && v !== key && v.length > 0) return v;
  return node.name_en || node.code;
}

function localizeNode(node, t) {
  if (!node) return null;
  return {
    ...node,
    shortCode: node.code.split(':').pop(),
    label: resolveLabel(node, t),
  };
}

export function useLocationHierarchy() {
  const { byCode, childrenOf: rawChildrenOf, roots, loading, error, tree } =
    useLocationContext();
  const { t, lang } = useI18n();

  return useMemo(() => {
    const localize = (node) => localizeNode(node, t);

    const findByCode = (code) => {
      if (!code) return null;
      const node = byCode.get(code);
      return node ? localize(node) : null;
    };

    const childrenOf = (code) => {
      if (!code) return roots.map(localize);
      const parent = byCode.get(code);
      if (!parent) return [];
      return rawChildrenOf(code).map(localize);
    };

    const findPath = (code) => {
      const node = byCode.get(code);
      if (!node) return [];
      const path = [node];
      let cursor = node;
      while (cursor.parent_id) {
        const parent = byCode.get(cursor.parent_id);
        if (!parent) break;
        path.unshift(parent);
        cursor = parent;
      }
      return path.map(localize);
    };

    const regions = roots.map(localize);

    return {
      loading,
      error,
      lang,
      regions,
      tree,           /* raw node list — used by LocationCascade for global search */
      findByCode,
      childrenOf,
      findPath,
      label: (node) => resolveLabel(node, t),
      localize,
    };
  }, [byCode, rawChildrenOf, roots, loading, error, tree, t, lang]);
}

export default useLocationHierarchy;