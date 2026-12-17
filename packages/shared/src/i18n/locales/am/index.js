/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE — Amharic Locale Index
 * Path: packages/shared/src/i18n/locales/am/index.js
 *
 * Purpose:
 *   Single file per language that assembles every namespace. Kept in sync
 *   with `locales/en/index.js` — same namespaces, same order.
 *
 * Adding a namespace:
 *   1. Create `locales/am/<namespace>.js`.
 *   2. Import it here and add it to the exported object.
 *   3. Mirror the change in `locales/en/index.js`.
 */

import common from './common.js';
import home from './home.js';
import listings from './listings.js';
import locations from './locations.js';
import booking from './booking.js';
import bookings from './bookings.js';
import auth from './auth.js';
import admin from './admin.js';
import errors from './errors.js';
import notifications from './notifications.js';
import validation from './validation.js';

export default {
  common,
  home,
  listings,
  locations,
  booking,
  bookings,
  auth,
  admin,
  errors,
  notifications,
  validation,
};