/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE — i18n Single Source of Truth
 * Path: packages/shared/src/i18n/index.js
 *
 * Purpose:
 *   Central registry for every translatable string in the platform.
 *   Provides synchronous and asynchronous translation utilities consumed by:
 *     - apps/api  (renders notifications in the user's preferred language)
 *     - apps/web  (builds the I18nContext for the entire UI)
 *
 * Architecture:
 *   - LANGUAGES : the ONLY registry of supported languages.
 *   - NAMESPACES : the ONLY registry of namespace files.
 *   - loadLangStatic() : explicit static imports (webpack-compatible).
 *   - flattenObject() : recursive flattener (supports flat + nested files).
 *
 * How to add a language (2 steps):
 *   1. Add an entry to LANGUAGES.
 *   2. Add a `case '<code>'` block in loadLangStatic() loading the same
 *      list of namespace files as other languages.
 *   Then create `locales/<code>/<namespace>.js` files — one per namespace.
 *
 * How to add a namespace (2 steps):
 *   1. Add the namespace string to NAMESPACES.
 *   2. Add one `namespace: (await import(...)).default` line to every
 *      `case` block in loadLangStatic().
 *   Then create the file in every `locales/<lang>/` folder.
 *
 * Guarantees:
 *   - Missing keys return the raw key (debuggable, never throws).
 *   - Overrides (admin-edited strings) always win over bundled defaults.
 *   - Dictionary is built once per language per process and cached.
 *   - Supports both flat ('admin.title') and nested ({ admin: { title } })
 *     locale file formats — flattened recursively at load time.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ── Supported Languages ─────────────────────────────────────────────────── */

export const LANGUAGES = Object.freeze({
  en: {
    code: 'en',
    label: 'English',
    nativeLabel: 'English',
    dir: 'ltr',
    font: 'Plus Jakarta Sans',
    flag: '🇬🇧',
  },
  am: {
    code: 'am',
    label: 'Amharic',
    nativeLabel: 'አማርኛ',
    dir: 'ltr',
    font: 'Noto Sans Ethiopic',
    flag: '🇪🇹',
  },
});

export const SUPPORTED_LANGUAGES = Object.freeze(Object.keys(LANGUAGES));
export const DEFAULT_LANGUAGE = 'en';

/* ── Namespaces ──────────────────────────────────────────────────────────── */

export const NAMESPACES = Object.freeze([
  'common',
  'home',
  'listings',
  'booking',
  'bookings',
  'auth',
  'admin',
  'errors',
  'notifications',
  'validation',
]);

/* ── Static Loaders (Webpack-Compatible) ─────────────────────────────────── */

/**
 * Resolves the namespace files for a language by dynamic import.
 * Explicit static imports here are required for webpack/Next.js to bundle
 * the locale files. A dynamic template literal would fail at build time.
 *
 * @param {string} lang - language code ('en' | 'am')
 * @returns {Promise<Record<string, object> | null>}
 */
async function loadLangStatic(lang) {
  switch (lang) {
    case 'en':
      return {
        common: (await import('./locales/en/common.js')).default,
        home: (await import('./locales/en/home.js')).default,
        listings: (await import('./locales/en/listings.js')).default,
        booking: (await import('./locales/en/booking.js')).default,
        bookings: (await import('./locales/en/bookings.js')).default,
        auth: (await import('./locales/en/auth.js')).default,
        admin: (await import('./locales/en/admin.js')).default,
        errors: (await import('./locales/en/errors.js')).default,
        notifications: (await import('./locales/en/notifications.js')).default,
        validation: (await import('./locales/en/validation.js')).default,
      };

    case 'am':
      return {
        common: (await import('./locales/am/common.js')).default,
        home: (await import('./locales/am/home.js')).default,
        listings: (await import('./locales/am/listings.js')).default,
        booking: (await import('./locales/am/booking.js')).default,
        bookings: (await import('./locales/am/bookings.js')).default,
        auth: (await import('./locales/am/auth.js')).default,
        admin: (await import('./locales/am/admin.js')).default,
        errors: (await import('./locales/am/errors.js')).default,
        notifications: (await import('./locales/am/notifications.js')).default,
        validation: (await import('./locales/am/validation.js')).default,
      };

    default:
      return null;
  }
}

/* ── Caches ──────────────────────────────────────────────────────────────── */

const dictionaryCache = new Map();
const loadPromiseCache = new Map();

/* ── Internal helpers ────────────────────────────────────────────────────── */

function resolveCode(code) {
  return isSupportedLanguage(code) ? code : DEFAULT_LANGUAGE;
}

/**
 * Recursively flattens a nested object into dot-notation keys.
 * Compatible with both legacy flat files and clean nested files.
 */
function flattenObject(obj, prefix = '') {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;
    if (
      value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      !(value instanceof Date)
    ) {
      Object.assign(result, flattenObject(value, newKey));
    } else {
      result[newKey] = value;
    }
  }
  return result;
}

/**
 * Merges every namespace dictionary into a single flat map.
 */
function flattenNamespaces(namespaceMap) {
  const merged = {};
  for (const namespace of NAMESPACES) {
    const dict = namespaceMap[namespace];
    if (!dict || typeof dict !== 'object') continue;
    Object.assign(merged, flattenObject(dict));
  }
  return merged;
}

async function loadLanguage(code) {
  const resolved = resolveCode(code);

  if (dictionaryCache.has(resolved)) {
    return dictionaryCache.get(resolved);
  }

  if (loadPromiseCache.has(resolved)) {
    return loadPromiseCache.get(resolved);
  }

  const promise = (async () => {
    const namespaceMap = (await loadLangStatic(resolved)) || {};
    const flat = Object.freeze(flattenNamespaces(namespaceMap));
    dictionaryCache.set(resolved, flat);
    return flat;
  })();

  loadPromiseCache.set(resolved, promise);
  try {
    return await promise;
  } finally {
    loadPromiseCache.delete(resolved);
  }
}

function interpolate(template, vars) {
  if (!vars || typeof template !== 'string') return template;
  return template.replace(/\{(\w+)\}/g, (match, name) => {
    return Object.prototype.hasOwnProperty.call(vars, name)
      ? String(vars[name])
      : match;
  });
}

function makeTranslator(dict, overrides) {
  const overrideDict =
    overrides && typeof overrides === 'object' ? overrides : null;

  return function translate(key, vars = null, fallback = null) {
    let resolved;

    if (overrideDict && Object.prototype.hasOwnProperty.call(overrideDict, key)) {
      resolved = overrideDict[key];
    } else if (Object.prototype.hasOwnProperty.call(dict, key)) {
      resolved = dict[key];
    } else {
      resolved = fallback != null ? fallback : key;
    }

    return interpolate(resolved, vars);
  };
}

/* ── Public API ──────────────────────────────────────────────────────────── */

export function isSupportedLanguage(code) {
  return typeof code === 'string' && SUPPORTED_LANGUAGES.includes(code);
}

export function getLanguageMeta(code) {
  return LANGUAGES[code] || LANGUAGES[DEFAULT_LANGUAGE];
}

export function listLanguages() {
  return SUPPORTED_LANGUAGES.map((code) => LANGUAGES[code]);
}

export function normalizeLanguageCode(raw) {
  if (!raw || typeof raw !== 'string') return DEFAULT_LANGUAGE;
  const short = raw.trim().toLowerCase().split(/[-_]/)[0];
  return isSupportedLanguage(short) ? short : DEFAULT_LANGUAGE;
}

export function detectLanguage({
  userPref = null,
  acceptLanguageHeader = null,
} = {}) {
  if (isSupportedLanguage(userPref)) return userPref;

  if (typeof acceptLanguageHeader === 'string' && acceptLanguageHeader.length > 0) {
    const candidates = acceptLanguageHeader
      .split(',')
      .map((part) => part.split(';')[0].trim().toLowerCase());

    for (const candidate of candidates) {
      const short = candidate.split(/[-_]/)[0];
      if (isSupportedLanguage(short)) return short;
    }
  }

  return DEFAULT_LANGUAGE;
}

export async function loadDictionary(lang) {
  return loadLanguage(lang);
}

export async function preloadDictionaries(langs = SUPPORTED_LANGUAGES) {
  await Promise.all(langs.map((lang) => loadLanguage(lang)));
}

export function getTranslator(lang, overrides = null) {
  const code = resolveCode(lang);
  if (!dictionaryCache.has(code)) {
    throw new Error(
      `[i18n] Dictionary for "${code}" is not loaded. ` +
        `Call \`await preloadDictionaries()\` at boot, or use \`await getTranslatorAsync("${code}")\`.`
    );
  }
  return makeTranslator(dictionaryCache.get(code), overrides);
}

export async function getTranslatorAsync(lang, overrides = null) {
  const code = resolveCode(lang);
  const dict = await loadLanguage(code);
  return makeTranslator(dict, overrides);
}

export async function translateAsync(lang, key, vars = null, fallback = null) {
  const t = await getTranslatorAsync(lang);
  return t(key, vars, fallback);
}