/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE — i18n Single Source of Truth
 * Path: packages/shared/src/i18n/index.js
 *
 * Supported languages: en, am, om, ti
 * Adding a language: add LANGUAGES entry + case block + create folder.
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
  om: {
    code: 'om',
    label: 'Oromo',
    nativeLabel: 'Afaan Oromoo',
    dir: 'ltr',
    font: 'Plus Jakarta Sans',
    flag: '🇪🇹',
  },
  ti: {
    code: 'ti',
    label: 'Tigrinya',
    nativeLabel: 'ትግርኛ',
    dir: 'ltr',
    font: 'Noto Sans Ethiopic',
    flag: '🇪🇷',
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
  'locations',
]);

/* ── Static Loaders ──────────────────────────────────────────────────────── */

/**
 * Resolves a language's namespace map by importing its per-language
 * index.js. Each index.js is a static import chain — webpack bundles
 * every namespace file inside it automatically.
 *
 * IMPORTANT: Each `case` MUST have its own `return` and no fall-through.
 * A missing `return` in one case will silently load the next case's
 * dictionary — a classic JavaScript switch-statement bug.
 *
 * @param {string} lang
 * @returns {Promise<Record<string, object> | null>}
 */
async function loadLangStatic(lang) {
  switch (lang) {
    case 'en':
      return (await import('./locales/en/index.js')).default;
    case 'am':
      return (await import('./locales/am/index.js')).default;
    case 'om':
      return (await import('./locales/om/index.js')).default;
    case 'ti':
      return (await import('./locales/ti/index.js')).default;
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