/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE — Branding Re-Export Shim
 * Path: packages/shared/src/config/branding.js
 *
 * Purpose:
 *   Back-compat entry point for `@marefiyaye/shared/branding`. The single
 *   source of truth lives in schema/platform.js — this module only
 *   re-exports its branding view so existing consumers never change their
 *   import paths.
 *
 *   New code should prefer:
 *     import { platformConfig } from '@marefiyaye/shared/platform';
 *   Existing code keeps working with:
 *     import { branding } from '@marefiyaye/shared/branding';
 * ─────────────────────────────────────────────────────────────────────────────
 */

export { branding } from './schema/platform.js';
export { branding as default } from './schema/platform.js';