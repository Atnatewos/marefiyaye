/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Branding Configuration (Single Source of Truth)
 * Path: apps/web/src/config/branding.js
 *
 * Purpose:
 *   The ONLY file that defines brand identity: names, logo assets, favicon,
 *   social image, and legal strings. Every brand surface (Header, Footer,
 *   AuthLayout, root metadata) imports from here — never hardcodes.
 *
 * How to rebrand:
 *   1. Replace the asset files under `apps/web/public/branding/`
 *      (keep the same filenames, or update the paths below).
 *   2. Edit the values in this file.
 *   3. Redeploy. No database, no admin panel, no runtime fetch.
 *
 * Asset contract:
 *   - horizontal : wide lockup (icon + wordmark side by side).
 *                  Used in Header and compact surfaces.
 *   - stacked    : vertical lockup (icon above wordmark).
 *                  Used in Footer and the auth brand panel.
 *   - Each variant has a `light` asset (for light backgrounds) and a
 *     `dark` asset (for dark backgrounds). Point both at the same file
 *     until a dedicated dark-mode export exists.
 *   - width/height are the asset's intrinsic pixel dimensions — required
 *     by next/image to reserve layout space and prevent shift (CLS).
 *
 * Rules:
 *   - Paths are root-relative (served from /public). No external URLs.
 *   - This module is imported by BOTH Server and Client Components —
 *     keep it pure data, no hooks, no side effects.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ── Identity ────────────────────────────────────────────────────────────── */

const identity = Object.freeze({
  /** Latin wordmark — used in metadata, alt text, legal lines. */
  name: 'Marefiyaye',
  /** Amharic wordmark — honored equally, never secondary. */
  nameAm: 'ማረፊያዬ',
  /** Short marketing descriptor appended to the document title. */
  titleSuffix: 'Hybrid Rental Platform',
  /** Default meta description (pages may override per-route). */
  description:
    "Ethiopia's hybrid home rental marketplace for short daily stays and long monthly leases.",
  /** Legal entity shown in copyright lines. */
  legalName: 'Marefiyaye',
});

/* ── Logo Assets ─────────────────────────────────────────────────────────── */

const logos = Object.freeze({
  /**
   * Horizontal lockup — Header, mobile auth bar.
   * Intrinsic size of logo-horizontal.png (2000 × 418).
   */
  horizontal: Object.freeze({
    light: '/branding/logo-horizontal.png',
    dark: '/branding/logo-horizontal.png',
    width: 2000,
    height: 418,
  }),

  /**
   * Stacked lockup — Footer, auth brand panel.
   * Intrinsic size of logo-stacked.png (1000 × 795).
   */
  stacked: Object.freeze({
    light: '/branding/logo-stacked.png',
    dark: '/branding/logo-stacked.png',
    width: 1000,
    height: 795,
  }),
});

/* ── Browser / Social Assets ─────────────────────────────────────────────── */

const icons = Object.freeze({
  /** Browser tab icon. Replace with a branded export when ready. */
  favicon: '/favicon.ico',
  /** Open Graph share image (1200 × 630 recommended). */
  ogImage: '/branding/logo-stacked.png',
});

/* ── Display Sizes (Tailwind classes per surface) ────────────────────────── */

/**
 * Centralized sizing so every surface stays visually consistent.
 * Height-driven for horizontal logos; width-driven for stacked logos.
 */
const sizes = Object.freeze({
  header: 'h-8 sm:h-10 w-auto',
  footer: 'w-40 sm:w-48 h-auto',
  authPanel: 'w-56 xl:w-64 h-auto',
  authMobile: 'h-9 w-auto',
});

/* ── Public Export ───────────────────────────────────────────────────────── */

export const branding = Object.freeze({
  identity,
  logos,
  icons,
  sizes,
});

export default branding;