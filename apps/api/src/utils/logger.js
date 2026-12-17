/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Structured Logger
 * Path: apps/api/src/utils/logger.js
 *
 * Purpose:
 *   Minimal, dependency-free structured logger with level filtering.
 *   Emits JSON lines in production (parsable by Vercel log drains) and
 *   human-friendly lines in development.
 *
 *   Level comes from `config.logging.level` (env: LOG_LEVEL).
 *
 * Exports:
 *   - logger         — the singleton with debug/info/warn/error methods
 *   - serializeError — helper that unwraps an Error into log-friendly fields
 *   - default        — the same object as `logger` (convenience default export)
 *
 * Error serialization:
 *   `Error` objects don't enumerate their properties in `JSON.stringify`,
 *   so `{ error: err }` logs as `{}` unless we unwrap it. Every logger
 *   method automatically calls `serializeError` on `meta.error` before
 *   emitting — that's what makes error logs actually readable.
 *
 * Why two `serializeError` call sites:
 *   One is used internally by `emit` — `logger.error('[x]', { error: err })`
 *   works without the caller needing to remember to unwrap.
 *   The other is exported so callers can serialize an error for the message
 *   itself — `logger.error('[x] failed', serializeError(err))` — which is
 *   what `seed.js` uses for the abort path.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import config from '../config/env.js';

/* ── Level table ─────────────────────────────────────────────────────────── */

const LEVELS = Object.freeze({ debug: 10, info: 20, warn: 30, error: 40 });

/**
 * Minimum level that will actually be emitted.
 * Config value is validated by env.js to be one of the four level names, so
 * the fallback to `info` is purely defensive.
 */
const MIN_LEVEL = LEVELS[config.logging.level] || LEVELS.info;

/* ── Error serializer ────────────────────────────────────────────────────── */

/**
 * Unwraps an `Error` (or arbitrary thrown value) into a plain object that
 * `JSON.stringify` will faithfully emit.
 *
 * Postgres errors carry `code`, `detail`, `constraint`, `table`, `column`,
 * `where`, and `hint` — all of which are essential to diagnosing a failed
 * query. A generic `err.message` alone is often not enough.
 *
 * The stack trace is truncated to the first 8 frames — enough context for
 * triage, short enough to keep log lines readable.
 *
 * @param {unknown} err
 * @returns {object}
 */
export function serializeError(err) {
  if (!err) return { message: 'unknown error' };
  if (typeof err === 'string') return { message: err };

  return {
    name: err.name,
    message: err.message,
    code: err.code,
    detail: err.detail,
    constraint: err.constraint,
    table: err.table,
    column: err.column,
    where: err.where,
    hint: err.hint,
    stack: err.stack ? err.stack.split('\n').slice(0, 8).join('\n') : undefined,
  };
}

/* ── Emit ────────────────────────────────────────────────────────────────── */

/**
 * Emits a structured log line if the level passes the filter.
 *
 * @param {'debug'|'info'|'warn'|'error'} level
 * @param {string} message
 * @param {object} [meta]
 */
function emit(level, message, meta = {}) {
  if (LEVELS[level] < MIN_LEVEL) return;

  const timestamp = new Date().toISOString();

  /* Serialize any error attached to the metadata — the common case is
   * `logger.error('[scope] failed', { error: err })`. Unwrap once here so
   * the caller doesn't have to remember. */
  const safeMeta = { ...meta };
  if (safeMeta.error) {
    safeMeta.error = serializeError(safeMeta.error);
  }

  const payload = { level, timestamp, message, ...safeMeta };

  if (config.app.isProd) {
    /* Production — JSON line, parseable by Vercel log drains. */
    process.stdout.write(`${JSON.stringify(payload)}\n`);
  } else {
    /* Development — human-friendly line. Meta is printed as JSON so the
     * shape matches production exactly; only the leading prefix changes. */
    const levelTag = `[${level.toUpperCase()}]`.padEnd(8);
    const metaStr =
      Object.keys(safeMeta).length > 0 ? ` ${JSON.stringify(safeMeta)}` : '';
    process.stdout.write(`${levelTag} ${timestamp} ${message}${metaStr}\n`);
  }
}

/* ── Public API ──────────────────────────────────────────────────────────── */

export const logger = Object.freeze({
  debug: (message, meta) => emit('debug', message, meta),
  info: (message, meta) => emit('info', message, meta),
  warn: (message, meta) => emit('warn', message, meta),
  error: (message, meta) => emit('error', message, meta),
});

export default logger;