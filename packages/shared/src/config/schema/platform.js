/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE — Platform Core Configuration (Single Source of Truth)
 * Path: packages/shared/src/config/schema/platform.js
 *
 * Purpose:
 *   The ROOT of all platform identity. Every display-time brand value —
 *   names, taglines, support contacts, logo assets, icons, sizing, social
 *   links, and service labels — originates here. Downstream consumers:
 *
 *     schema/general.js   → derives God Panel setting DEFAULTS from identity
 *                           (DB seed + runtime admin overrides layer on top)
 *     apps/web/lib/env.js → appName/appNameAm delegate to identity
 *     page metadata       → title suffixes/descriptions read identity
 *     apps/api/app.js     → service name/labels read identity + service
 *     BrandLogo shim      → logos/sizes/icons via @marefiyaye/shared/branding
 *
 * Relationship to sibling schema files:
 *   general.js / theme.js / booking.js etc. export SETTINGS ARRAYS that
 *   config/index.js aggregates into the runtime-editable SETTINGS_SCHEMA
 *   (the God Panel). This file exports a NAMED CONFIG OBJECT — deploy-time
 *   identity that is NOT part of SETTINGS_SCHEMA itself. general.js imports
 *   it to derive defaults; the registry never aggregates it directly.
 *
 * Scope boundary (deliberate):
 *   Display configuration only. Server secrets and runtime infrastructure
 *   (DATABASE_URL, JWT_*, Cloudinary keys, ports) live in
 *   apps/api/src/config/env.js where they are Zod-validated at boot.
 *
 * Environment overrides:
 *   Every value can be overridden via NEXT_PUBLIC_BRAND_* variables.
 *   Only NEXT_PUBLIC_* vars are read — Next.js inlines exactly those into
 *   the client bundle, so this module is safe to import from both Server
 *   and Client Components (and plain Node on the API). Empty-string env
 *   values are treated as unset and fall back to the defaults below.
 *
 * How to rebrand:
 *   1. Edit the defaults below OR set NEXT_PUBLIC_BRAND_* in the app env.
 *   2. Drop asset files into apps/web/public/images/.
 *   3. Redeploy. Fresh databases seed from these values automatically;
 *      existing databases keep any God Panel customizations.
 *
 * Theme behavior:
 *   Each logo variant carries `light` (for light backgrounds) and `dark`
 *   (for dark backgrounds). <BrandLogo> renders both and toggles via
 *   Tailwind `dark:` utilities against the `.dark` class on <html> —
 *   pure CSS, instant on toggle, correct on server-rendered first paint.
 *
 * Fallback contract (guaranteed by <BrandLogo>):
 *   - `null` asset path → the surface renders its original text brand.
 *   - Image load failure → same text fallback, automatically.
 *   - `dark: null` with `light` set → light asset serves both themes.
 *
 * Sizing contract (prevents layout inflation):
 *   `aspectRatio` = asset intrinsic width ÷ height. Each surface declares
 *   a display HEIGHT; <BrandLogo> derives exact display-box dimensions and
 *   passes them to next/image WITHOUT a `sizes` prop — no srcset, so the
 *   browser can never resolve an inflated intrinsic width in flex rows.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ── Env Helpers (browser-safe, NEXT_PUBLIC_* only) ────────────────────────── */

/**
 * Reads a string environment override. Empty/whitespace values are treated
 * as unset so .env templates with blank placeholders never wipe defaults.
 *
 * @param {string} name — NEXT_PUBLIC_* variable name
 * @param {string|null} fallback — default when unset
 * @returns {string|null}
 */
function envString(name, fallback) {
  const raw = process.env[name];
  if (typeof raw === 'string' && raw.trim().length > 0) return raw.trim();
  return fallback;
}

/**
 * Reads a numeric environment override with a safe default.
 *
 * @param {string} name — NEXT_PUBLIC_* variable name
 * @param {number} fallback — default when unset or invalid
 * @returns {number}
 */
function envNumber(name, fallback) {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

/* ── Brand Identity ────────────────────────────────────────────────────────── */

/**
 * The complete display identity. general.js derives its God Panel setting
 * defaults from these fields — change a value here and fresh seeds, page
 * metadata, env fallbacks, and API labels all follow on next deploy.
 */
const identity = Object.freeze({
  /** Latin wordmark — header/footer fallback, metadata, alt text, legal. */
  name: envString('NEXT_PUBLIC_BRAND_NAME', 'MAREFIYAYE'),
  /** Amharic wordmark — honored equally, never secondary. */
  nameAm: envString('NEXT_PUBLIC_BRAND_NAME_AM', 'ማረፊያዬ'),
  /** Short descriptor appended to the document title. */
  titleSuffix: envString('NEXT_PUBLIC_BRAND_TITLE_SUFFIX', 'Hybrid Rental Platform'),
  /** Default meta description (pages may override per-route). */
  description: envString(
    'NEXT_PUBLIC_BRAND_DESCRIPTION',
    "Ethiopia's hybrid home rental marketplace for short daily stays and long monthly leases."
  ),
  /** Legal entity shown in copyright lines. */
  legalName: envString('NEXT_PUBLIC_BRAND_LEGAL_NAME', 'Marefiyaye'),
  /** Parent company attribution line (footer). */
  poweredBy: envString('NEXT_PUBLIC_BRAND_POWERED_BY', 'SoDar'),
  /** Marketing tagline (English) — seeds general.tagline_en. */
  taglineEn: envString(
    'NEXT_PUBLIC_BRAND_TAGLINE_EN',
    "Ethiopia's hybrid home rental marketplace"
  ),
  /** Marketing tagline (Amharic) — seeds general.tagline_am. */
  taglineAm: envString(
    'NEXT_PUBLIC_BRAND_TAGLINE_AM',
    'የኢትዮጵያ የተቀናጀ የቤት ኪራይ መድረክ'
  ),
  /** Support email — seeds general.support_email. */
  supportEmail: envString('NEXT_PUBLIC_BRAND_SUPPORT_EMAIL', 'support@marefiyaye.com'),
  /** Support phone — seeds general.support_phone. */
  supportPhone: envString('NEXT_PUBLIC_BRAND_SUPPORT_PHONE', '+251 900 000 000'),
});

/* ── Service Labels (API / health surfaces) ────────────────────────────────── */

const service = Object.freeze({
  /** Machine-friendly service identifier for health checks. */
  id: envString('NEXT_PUBLIC_BRAND_SERVICE_ID', 'marefiyaye-api'),
  /** Human-readable API name for the root ping response. */
  apiName: envString('NEXT_PUBLIC_BRAND_API_NAME', 'MAREFIYAYE API'),
  /** Current API version prefix. */
  apiVersion: envString('NEXT_PUBLIC_BRAND_API_VERSION', 'v1'),
});

/* ── Logo Assets ───────────────────────────────────────────────────────────── */

/**
 * Paths must match filenames on disk EXACTLY (served verbatim from
 * apps/web/public). `aspectRatio` = intrinsic width ÷ height; update it
 * when swapping in an asset with different proportions.
 *
 * Variant map:
 *   horizontal → Header, auth mobile bar (theme-aware backgrounds)
 *   authPanel  → auth left aside (ALWAYS brand-colored background — needs
 *                color-matched assets, independent of app theme)
 *   footer     → Footer brand block (dedicated lockup)
 *   stacked    → optional vertical variant for surfaces that opt in
 */
const logos = Object.freeze({
  horizontal: Object.freeze({
    light: envString('NEXT_PUBLIC_BRAND_LOGO_LIGHT', '/images/horizintal-logo-light.png'),
    dark: envString('NEXT_PUBLIC_BRAND_LOGO_DARK', '/images/horizintal-logo-dark.png'),
    aspectRatio: envNumber('NEXT_PUBLIC_BRAND_LOGO_ASPECT', 2000 / 418),
  }),

  authPanel: Object.freeze({
    light: envString('NEXT_PUBLIC_BRAND_AUTH_LOGO_LIGHT', null),
    dark: envString('NEXT_PUBLIC_BRAND_AUTH_LOGO_DARK', null),
    aspectRatio: envNumber('NEXT_PUBLIC_BRAND_AUTH_LOGO_ASPECT', 2000 / 418),
  }),

  footer: Object.freeze({
    light: envString('NEXT_PUBLIC_BRAND_FOOTER_LOGO_LIGHT', null),
    dark: envString('NEXT_PUBLIC_BRAND_FOOTER_LOGO_DARK', null),
    aspectRatio: envNumber('NEXT_PUBLIC_BRAND_FOOTER_LOGO_ASPECT', 2000 / 418),
  }),

  stacked: Object.freeze({
    light: envString('NEXT_PUBLIC_BRAND_STACKED_LOGO_LIGHT', '/images/horizintal-logo-light.png'),
    dark: envString('NEXT_PUBLIC_BRAND_STACKED_LOGO_DARK', '/images/horizintal-logo-dark.png'),
    aspectRatio: envNumber('NEXT_PUBLIC_BRAND_STACKED_LOGO_ASPECT', 2000 / 418),
  }),
});

/* ── Browser / Social Assets ───────────────────────────────────────────────── */

const icons = Object.freeze({
  /** Browser tab icon (served from /public). */
  favicon: envString('NEXT_PUBLIC_BRAND_FAVICON', '/favicon.ico'),
  /** Open Graph share image — null disables the OG image tag. */
  ogImage: envString('NEXT_PUBLIC_BRAND_OG_IMAGE', '/images/horizintal-logo-light.png'),
});

/* ── Display Sizes (per surface) ───────────────────────────────────────────── */

/**
 * `heightPx` derives next/image dimensions (width = heightPx × aspectRatio).
 * `className` handles responsive scaling — keep its base height equal to
 * heightPx so the reserved layout box matches the rendered box exactly.
 */
const sizes = Object.freeze({
  header: Object.freeze({
    heightPx: envNumber('NEXT_PUBLIC_BRAND_HEADER_HEIGHT', 32),
    className: 'h-8 sm:h-10 w-auto max-w-full',
  }),
  footer: Object.freeze({
    heightPx: envNumber('NEXT_PUBLIC_BRAND_FOOTER_HEIGHT', 40),
    className: 'h-10 w-auto max-w-full',
  }),
  authPanel: Object.freeze({
    heightPx: envNumber('NEXT_PUBLIC_BRAND_AUTH_PANEL_HEIGHT', 48),
    className: 'h-12 w-auto max-w-full',
  }),
  authMobile: Object.freeze({
    heightPx: envNumber('NEXT_PUBLIC_BRAND_AUTH_MOBILE_HEIGHT', 32),
    className: 'h-8 w-auto max-w-full',
  }),
});

/* ── Social Links ──────────────────────────────────────────────────────────── */

/** Null entries are omitted by consuming surfaces — no dead links render. */
const social = Object.freeze({
  telegram: envString('NEXT_PUBLIC_BRAND_TELEGRAM', null),
  youtube: envString('NEXT_PUBLIC_BRAND_YOUTUBE', null),
  instagram: envString('NEXT_PUBLIC_BRAND_INSTAGRAM', null),
  tiktok: envString('NEXT_PUBLIC_BRAND_TIKTOK', null),
});

/* ── Assembled Config ──────────────────────────────────────────────────────── */

export const platformConfig = Object.freeze({
  identity,
  service,
  logos,
  icons,
  sizes,
  social,
});

/**
 * Branding view — the shape every existing consumer imports. Kept as a
 * named export so the `@marefiyaye/shared/branding` shim and all current
 * imports stay stable.
 */
export const branding = Object.freeze({
  identity,
  logos,
  icons,
  sizes,
});

export default platformConfig;