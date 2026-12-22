/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE — Settings Schema Registry
 * Path: packages/shared/src/config/index.js
 *
 * Purpose:
 *   Aggregates every category schema into one typed list, provides
 *   validation helpers, and derives the default values map that the seed
 *   script writes into the `settings` table.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import generalSchema from './schema/general.js';
import commissionSchema from './schema/commission.js';
import paymentSchema from './schema/payment.js';
import featuresSchema from './schema/features.js';
import themeSchema from './schema/theme.js';
import bookingSchema from './schema/booking.js';
import seoSchema from './schema/seo.js';
import searchSchema from './schema/search.js';
import notificationsSchema from './schema/notifications.js';

/* ── Combined Schema ─────────────────────────────────────────────────────── */

export const SETTINGS_SCHEMA = Object.freeze([
  ...generalSchema,
  ...commissionSchema,
  ...paymentSchema,
  ...featuresSchema,
  ...themeSchema,
  ...bookingSchema,
  ...seoSchema,
  ...searchSchema,
  ...notificationsSchema,
]);

/* ── Indexes & Derived Structures ────────────────────────────────────────── */

export const SETTINGS_SCHEMA_BY_KEY = Object.freeze(
  SETTINGS_SCHEMA.reduce((acc, entry) => {
    acc[entry.key] = entry;
    return acc;
  }, {})
);

export const SETTINGS_BY_CATEGORY = Object.freeze(
  SETTINGS_SCHEMA.reduce((acc, entry) => {
    if (!acc[entry.category]) acc[entry.category] = [];
    acc[entry.category].push(entry);
    return acc;
  }, {})
);

export const PUBLIC_SETTINGS_KEYS = Object.freeze(
  SETTINGS_SCHEMA.filter((entry) => entry.is_public === true).map((entry) => entry.key)
);

export const DEFAULT_SETTINGS = Object.freeze(
  SETTINGS_SCHEMA.reduce((acc, entry) => {
    acc[entry.key] = entry.default;
    return acc;
  }, {})
);

/* ── Public Helpers ──────────────────────────────────────────────────────── */

export function getSettingDefinition(key) {
  return SETTINGS_SCHEMA_BY_KEY[key] || null;
}

export function validateSettingValue(key, value) {
  const def = getSettingDefinition(key);
  if (!def) {
    return { valid: false, error: `Unknown setting key: ${key}` };
  }

  const typeError = checkType(def.type, value);
  if (typeError) return { valid: false, error: typeError };

  if (typeof def.validator === 'function') {
    try {
      const passed = def.validator(value);
      if (!passed) {
        return { valid: false, error: `Value rejected by validator for "${key}"` };
      }
    } catch (err) {
      return { valid: false, error: `Validator threw for "${key}": ${err.message}` };
    }
  }

  return { valid: true, error: null };
}

function checkType(type, value) {
  switch (type) {
    case 'string':
      return typeof value === 'string' ? null : `Expected string, got ${typeof value}`;
    case 'number':
      return typeof value === 'number' && Number.isFinite(value)
        ? null
        : `Expected finite number, got ${typeof value}`;
    case 'bool':
      return typeof value === 'boolean' ? null : `Expected boolean, got ${typeof value}`;
    case 'array':
      return Array.isArray(value) ? null : `Expected array, got ${typeof value}`;
    case 'json':
      return value !== undefined && value !== null ? null : 'Expected JSON-serializable value';
    default:
      return `Unknown schema type: ${type}`;
  }
}

export function buildDefaultSettingRows() {
  return SETTINGS_SCHEMA.map((entry) => ({
    key: entry.key,
    value: entry.default,
    type: entry.type,
    category: entry.category,
    label_en: entry.label_en,
    label_am: entry.label_am,
    description: entry.description || null,
    is_public: entry.is_public === true,
  }));
}

export function isPublicSetting(key) {
  return PUBLIC_SETTINGS_KEYS.includes(key);
}