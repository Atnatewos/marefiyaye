// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — PostCSS Configuration
//  * Path: apps/web/postcss.config.js
//  *
//  * Purpose:
//  *   Standard Tailwind pipeline: Tailwind → Autoprefixer.
//  *   No other PostCSS plugins are needed — everything else is handled by
//  *   Next.js internally (nested CSS is already supported).
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// module.exports = {
//   plugins: {
//     tailwindcss: {},
//     autoprefixer: {},
//   },
// };





















/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — PostCSS Configuration
 * Path: apps/web/postcss.config.js
 *
 * Purpose:
 *   PostCSS pipeline for the Tailwind + custom CSS build:
 *     1. postcss-import  — inlines @import statements at build time so that
 *        tokens.css, responsive.css, and components.css become part of the
 *        single bundled CSS output. Without this plugin, @import remains as
 *        a raw CSS rule that the browser resolves relative to the served CSS
 *        URL (/_next/static/css/...) — which 404s for source-relative paths.
 *     2. tailwindcss     — processes @tailwind directives and scans content
 *        files for utility class usage.
 *     3. autoprefixer    — adds vendor prefixes for broader browser support.
 *
 *   Order matters: postcss-import MUST come first so that imported files are
 *   available before Tailwind scans for classes within them.
 * ─────────────────────────────────────────────────────────────────────────────
 */

module.exports = {
  plugins: {
    'postcss-import': {},
    tailwindcss: {},
    autoprefixer: {},
  },
};