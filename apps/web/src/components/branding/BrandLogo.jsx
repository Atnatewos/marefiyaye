/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — BrandLogo
 * Path: apps/web/src/components/branding/BrandLogo.jsx
 *
 * Purpose:
 *   Renders the brand for any surface from the shared branding config.
 *   The consuming surface passes its ORIGINAL text-based brand markup as
 *   `fallback` — this component guarantees that markup renders whenever:
 *     - no image is configured for the active theme,
 *     - the requested variant/surface is unknown to the config, or
 *     - a configured image fails to load (network error, missing file).
 *
 * Layout contract (critical):
 *   1. Image mode ALWAYS returns exactly ONE wrapper element, isolating
 *      the theme-switching slots from the parent's flex/gap styling.
 *   2. next/image receives SMALL display-box dimensions derived from the
 *      configured aspect ratio — never the file's intrinsic pixels — and
 *      NO `sizes` prop. This suppresses srcset generation so the browser
 *      can never resolve an inflated intrinsic width inside flex rows.
 *   3. Every image is `block` display with `max-w-full` so it can neither
 *      introduce baseline gaps nor overflow its container.
 *   Text fallback is returned verbatim so the original multi-child
 *   styling applies unchanged.
 *
 * Theme handling:
 *   Light/dark assets toggle via Tailwind `dark:` utilities against the
 *   `.dark` class on <html> (set server-side by the root layout) — pure
 *   CSS: instant on toggle, correct on first paint, no hydration mismatch.
 *   Resolution rules per theme:
 *     light theme → logos[variant].light
 *     dark theme  → logos[variant].dark ?? logos[variant].light
 *   A theme with no resolved asset renders the text fallback for that
 *   theme only (CSS-scoped, SSR-safe).
 *
 * Error handling:
 *   next/image onError flips a state flag → the full text fallback
 *   replaces the image immediately. No broken-image icon ever shows.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useState } from 'react';
import Image from 'next/image';
import { branding } from '@marefiyaye/shared/branding';

/** Maps variant keys to asset definitions in the shared branding config. */
const VARIANT_ASSETS = {
  horizontal: branding.logos.horizontal,
  authPanel: branding.logos.authPanel,
  footer: branding.logos.footer,
  stacked: branding.logos.stacked,
};

/** Maps surface keys to configured display sizing. */
const SURFACE_SIZES = {
  header: branding.sizes.header,
  footer: branding.sizes.footer,
  authPanel: branding.sizes.authPanel,
  authMobile: branding.sizes.authMobile,
};

/**
 * Derives the exact display-box pixel dimensions for a surface.
 * Rounded to integers — next/image requires whole numbers, and the
 * sub-pixel difference is invisible at logo scale.
 *
 * @param {number} aspectRatio — asset intrinsic width ÷ height
 * @param {number} heightPx    — configured display height
 * @returns {{ width: number, height: number }}
 */
function displayDimensions(aspectRatio, heightPx) {
  return {
    width: Math.round(heightPx * aspectRatio),
    height: heightPx,
  };
}

/**
 * Brand renderer with guaranteed text fallback.
 *
 * @param {object} props
 * @param {'header'|'footer'|'authPanel'|'authMobile'} props.surface
 *        Selects the configured display size.
 * @param {'horizontal'|'authPanel'|'footer'|'stacked'} [props.variant='horizontal']
 *        Which lockup to render.
 * @param {import('react').ReactNode} props.fallback
 *        The surface's original text-based brand markup. Rendered when no
 *        image is configured or the image fails to load.
 * @param {boolean} [props.priority=false]
 *        Preload for above-the-fold logos (Header).
 * @returns {JSX.Element}
 */
export default function BrandLogo({
  surface,
  variant = 'horizontal',
  fallback,
  priority = false,
}) {
  const [failed, setFailed] = useState(false);

  const asset = VARIANT_ASSETS[variant];
  const size = SURFACE_SIZES[surface];

  /* Unknown variant/surface or malformed config → original text brand. */
  if (!asset || !size || typeof size.heightPx !== 'number') {
    return fallback;
  }

  const lightSrc = asset.light || null;
  const darkSrc = asset.dark || asset.light || null;

  /* No image anywhere, or a load failure → original text brand verbatim. */
  if (failed || (!lightSrc && !darkSrc)) {
    return fallback;
  }

  const alt = branding.identity.name;
  const ratio =
    typeof asset.aspectRatio === 'number' && asset.aspectRatio > 0
      ? asset.aspectRatio
      : 1;
  const { width, height } = displayDimensions(ratio, size.heightPx);

  /* Same asset for both themes → one wrapper, one <img>. */
  if (lightSrc && lightSrc === darkSrc) {
    return (
      <span className="inline-flex items-center shrink-0 leading-none max-w-full">
        <Image
          src={lightSrc}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          onError={() => setFailed(true)}
          className={`block object-contain object-left ${size.className}`}
        />
      </span>
    );
  }

  /* Dual-theme mode → one wrapper containing both CSS-switched slots. */
  return (
    <span className="inline-flex items-center shrink-0 leading-none max-w-full">
      {/* Light theme slot */}
      {lightSrc ? (
        <Image
          src={lightSrc}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          onError={() => setFailed(true)}
          className={`block object-contain object-left dark:hidden ${size.className}`}
        />
      ) : (
        <span className="inline-flex items-center dark:hidden">{fallback}</span>
      )}

      {/* Dark theme slot */}
      {darkSrc ? (
        <Image
          src={darkSrc}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          onError={() => setFailed(true)}
          className={`hidden object-contain object-left dark:block ${size.className}`}
        />
      ) : (
        <span className="hidden items-center dark:inline-flex">{fallback}</span>
      )}
    </span>
  );
}