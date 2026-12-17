/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE — English Locale Index
 * Path: packages/shared/src/i18n/locales/en/index.js
 *
 * Purpose:
 *   Single file per language that assembles every namespace. This is the
 *   per-language "source of truth" — adding a namespace means editing this
 *   file, not the master loader.
 *
 * How to add a namespace:
 *   1. Create `locales/en/<namespace>.js` (e.g. `locales/en/reviews.js`).
 *   2. Import it here and add it to the exported object.
 *   3. Do the same in every other `locales/<lang>/index.js`.
 *
 * Note on bundling:
 *   These are static imports — webpack will include every namespace file
 *   in the language chunk, exactly as before. No behavior change.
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