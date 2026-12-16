// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE API — Environment Loader
//  * Path: apps/api/src/config/env.js
//  *
//  * Purpose:
//  *   Single source of truth for every environment variable in the API.
//  *   Loads `.env.local` (dev) or `.env` (production), validates every value
//  *   with Zod, and exports a frozen typed config object.
//  *
//  * Build-vs-runtime safety:
//  *   Next.js imports this module at BUILD time (via the API bridge in
//  *   `apps/web/src/app/api/v1/[...path]/route.js`) to analyze the dynamic
//  *   route. If we crash with `process.exit(1)` here, Vercel reports a
//  *   "Build failed" error even though the runtime env is fine.
//  *
//  *   Instead, we branch:
//  *     - NEXT_PHASE=phase-production-build → log warnings, use safe defaults
//  *     - Otherwise (serverless runtime)      → validate hard, crash loudly
//  *
//  *   This is the standard pattern for Next.js + Express monorepos on Vercel.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// import { fileURLToPath } from 'node:url';
// import path from 'node:path';
// import fs from 'node:fs';
// import dotenv from 'dotenv';
// import { z } from 'zod';

// /* ── Resolve app root regardless of CWD ──────────────────────────────────── */

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);
// const APP_ROOT = path.resolve(__dirname, '..', '..');

// /* ── Load .env.local (dev) or .env (prod) ────────────────────────────────── */

// const envLocalPath = path.join(APP_ROOT, '.env.local');
// const envPath = path.join(APP_ROOT, '.env');

// if (fs.existsSync(envLocalPath)) {
//   dotenv.config({ path: envLocalPath });
// } else if (fs.existsSync(envPath)) {
//   dotenv.config({ path: envPath });
// }

// /* ── Build-time detection ────────────────────────────────────────────────── */

// /**
//  * Next.js sets `NEXT_PHASE` during `next build`. We detect this so we can
//  * skip hard validation during build and only run it at function execution.
//  *
//  * @see https://nextjs.org/docs/app/api-reference/config/next-config-js#phase
//  */
// const IS_BUILD_PHASE =
//   process.env.NEXT_PHASE === 'phase-production-build' ||
//   process.env.NEXT_PHASE === 'phase-development-build';

// /* ── Schema ──────────────────────────────────────────────────────────────── */

// const booleanFromString = z
//   .union([z.boolean(), z.string()])
//   .transform((value) => {
//     if (typeof value === 'boolean') return value;
//     return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
//   });

// const envSchema = z.object({
//   /* ── Runtime ── */
//   NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),

//   /* ── API ── */
//   API_PORT: z.coerce.number().int().min(1).max(65535).default(5000),
//   API_ORIGIN: z.string().url().default('http://localhost:5000'),
//   WEB_ORIGIN: z.string().url().default('http://localhost:3000'),

//   /* ── Database ── */
//   DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
//   DATABASE_SSL: booleanFromString.default(true),
//   DATABASE_POOL_MIN: z.coerce.number().int().min(0).default(2),
//   DATABASE_POOL_MAX: z.coerce.number().int().min(1).default(10),
//   DATABASE_IDLE_TIMEOUT_MS: z.coerce.number().int().min(0).default(30_000),
//   DATABASE_CONNECTION_TIMEOUT_MS: z.coerce.number().int().min(0).default(5_000),

//   /* ── JWT ── */
//   JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be ≥ 32 chars'),
//   JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be ≥ 32 chars'),
//   JWT_ACCESS_EXPIRES: z.string().default('15m'),
//   JWT_REFRESH_EXPIRES: z.string().default('7d'),
//   JWT_ISSUER: z.string().default('marefiyaye'),

//   /* ── Cookies ── */
//   COOKIE_SECURE: booleanFromString.optional(),
//   COOKIE_SAME_SITE: z.enum(['strict', 'lax', 'none']).optional(),
//   COOKIE_DOMAIN: z.string().default(''),

//   /* ── Admin Bootstrap ── */
//   ADMIN_EMAIL: z.string().email('ADMIN_EMAIL must be a valid email'),
//   ADMIN_PASSWORD: z.string().min(8, 'ADMIN_PASSWORD must be ≥ 8 chars'),
//   ADMIN_FULL_NAME: z.string().min(2).default('Marefiyaye Admin'),
//   ADMIN_PHONE: z.string().default(''),

//   /* ── Rate Limiting ── */
//   RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(15 * 60 * 1000),
//   RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().min(1).default(100),

//   /* ── Cloudinary ── */
//   CLOUDINARY_CLOUD_NAME: z.string().min(1, 'CLOUDINARY_CLOUD_NAME is required'),
//   CLOUDINARY_API_KEY: z.string().min(1, 'CLOUDINARY_API_KEY is required'),
//   CLOUDINARY_API_SECRET: z.string().min(1, 'CLOUDINARY_API_SECRET is required'),
//   CLOUDINARY_FOLDER: z.string().default('marefiyaye'),
//   CLOUDINARY_UPLOAD_PRESET: z.string().default('unsigned'),

//   /* ── Uploads ── */
//   UPLOAD_MAX_FILE_SIZE_MB: z.coerce.number().int().min(1).max(50).default(5),

//   /* ── Logging ── */
//   LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
// });

// /* ── Validate ────────────────────────────────────────────────────────────── */

// /**
//  * Build-time fallback values used ONLY when NEXT_PHASE=phase-*-build
//  * and a required var is missing. These are never used at runtime.
//  *
//  * Why this is safe:
//  *   - The Next.js build process imports this module to analyze routes.
//  *   - No actual API request is served during build.
//  *   - The runtime (serverless function) re-imports this module with the
//  *     full env set by Vercel, so real validation runs there.
//  */
// const BUILD_TIME_FALLBACKS = {
//   DATABASE_URL: 'postgresql://build-time-placeholder/build',
//   JWT_ACCESS_SECRET: 'build-time-placeholder-min-32-characters-here',
//   JWT_REFRESH_SECRET: 'build-time-placeholder-min-32-characters-here',
//   ADMIN_EMAIL: 'build@marefiyaye.com',
//   ADMIN_PASSWORD: 'build-time-placeholder-password',
//   CLOUDINARY_CLOUD_NAME: 'build-time-placeholder',
//   CLOUDINARY_API_KEY: 'build-time-placeholder',
//   CLOUDINARY_API_SECRET: 'build-time-placeholder',
// };

// /**
//  * Merge fallbacks into process.env only when:
//  *   1. We're in a build phase
//  *   2. The required var is missing
//  *
//  * This guarantees the schema validates without polluting the runtime env.
//  */
// if (IS_BUILD_PHASE) {
//   for (const [key, fallback] of Object.entries(BUILD_TIME_FALLBACKS)) {
//     if (!process.env[key] || process.env[key].trim() === '') {
//       process.env[key] = fallback;
//     }
//   }
// }

// const parseResult = envSchema.safeParse(process.env);

// if (!parseResult.success) {
//   const issues = parseResult.error.issues
//     .map((issue) => `  • ${issue.path.join('.')}: ${issue.message}`)
//     .join('\n');

//   console.error('\n[config/env] ❌ Invalid environment configuration:\n');
//   console.error(issues);
//   console.error('\n[config/env] Check apps/api/.env.example for the full contract.\n');

//   /* Fail hard at runtime; log a warning during build so the deploy proceeds */
//   if (IS_BUILD_PHASE) {
//     console.warn(
//       '[config/env] ⚠️  Build phase detected — continuing with fallbacks. ' +
//         'Runtime will validate for real.'
//     );
//   } else {
//     process.exit(1);
//   }
// }

// const raw = parseResult.success ? parseResult.data : {};

// /* ── Derived / frozen config export ──────────────────────────────────────── */

// export const config = Object.freeze({
//   app: {
//     env: raw.NODE_ENV || 'production',
//     isDev: raw.NODE_ENV === 'development',
//     isProd: raw.NODE_ENV === 'production',
//     isTest: raw.NODE_ENV === 'test',
//   },
//   api: {
//     port: raw.API_PORT || 5000,
//     origin: raw.API_ORIGIN || 'https://marefiyaye.vercel.app',
//     webOrigin: raw.WEB_ORIGIN || 'https://marefiyaye.vercel.app',
//   },
//   db: {
//     url: raw.DATABASE_URL,
//     ssl: raw.DATABASE_SSL !== false,
//     poolMin: raw.DATABASE_POOL_MIN || 2,
//     poolMax: raw.DATABASE_POOL_MAX || 10,
//     idleTimeoutMs: raw.DATABASE_IDLE_TIMEOUT_MS || 30_000,
//     connectionTimeoutMs: raw.DATABASE_CONNECTION_TIMEOUT_MS || 5_000,
//   },
//   jwt: {
//     accessSecret: raw.JWT_ACCESS_SECRET,
//     refreshSecret: raw.JWT_REFRESH_SECRET,
//     accessExpires: raw.JWT_ACCESS_EXPIRES || '15m',
//     refreshExpires: raw.JWT_REFRESH_EXPIRES || '7d',
//     issuer: raw.JWT_ISSUER || 'marefiyaye',
//   },
//   cookie: {
//     secure:
//       raw.COOKIE_SECURE !== undefined
//         ? raw.COOKIE_SECURE
//         : raw.NODE_ENV === 'production',
//     sameSite:
//       raw.COOKIE_SAME_SITE || (raw.NODE_ENV === 'production' ? 'none' : 'lax'),
//     domain: raw.COOKIE_DOMAIN || undefined,
//   },
//   admin: {
//     email: raw.ADMIN_EMAIL,
//     password: raw.ADMIN_PASSWORD,
//     fullName: raw.ADMIN_FULL_NAME || 'Marefiyaye Admin',
//     phone: raw.ADMIN_PHONE || null,
//   },
//   rateLimit: {
//     windowMs: raw.RATE_LIMIT_WINDOW_MS || 900_000,
//     max: raw.RATE_LIMIT_MAX_REQUESTS || 100,
//   },
//   cloudinary: {
//     cloudName: raw.CLOUDINARY_CLOUD_NAME,
//     apiKey: raw.CLOUDINARY_API_KEY,
//     apiSecret: raw.CLOUDINARY_API_SECRET,
//     folder: raw.CLOUDINARY_FOLDER || 'marefiyaye',
//     uploadPreset: raw.CLOUDINARY_UPLOAD_PRESET || 'unsigned',
//   },
//   uploads: {
//     maxFileSizeMb: raw.UPLOAD_MAX_FILE_SIZE_MB || 5,
//     maxFileSizeBytes: (raw.UPLOAD_MAX_FILE_SIZE_MB || 5) * 1024 * 1024,
//   },
//   logging: {
//     level: raw.LOG_LEVEL || 'info',
//   },
// });

// export default config;





















/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Environment Loader
 * Path: apps/api/src/config/env.js
 *
 * Purpose:
 *   Single source of truth for every environment variable in the API.
 *   Loads `.env.local` (dev) or `.env` (production), validates every value
 *   with Zod, and exports a frozen typed config object.
 *
 *   NODE_ENV is required — no default. Production deployments must set
 *   NODE_ENV=production explicitly so the runtime does not silently fall
 *   back to development defaults.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import dotenv from 'dotenv';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_ROOT = path.resolve(__dirname, '..', '..');

const envLocalPath = path.join(APP_ROOT, '.env.local');
const envPath = path.join(APP_ROOT, '.env');

if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
} else if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

const IS_BUILD_PHASE =
  process.env.NEXT_PHASE === 'phase-production-build' ||
  process.env.NEXT_PHASE === 'phase-development-build';

const booleanFromString = z
  .union([z.boolean(), z.string()])
  .transform((value) => {
    if (typeof value === 'boolean') return value;
    return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
  });

const envSchema = z.object({
  /* ── Runtime ── */
  NODE_ENV: z.enum(['development', 'test', 'production']),

  /* ── API ── */
  API_PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  API_ORIGIN: z.string().url().default('http://localhost:5000'),
  WEB_ORIGIN: z.string().url().default('http://localhost:3000'),

  /* ── Database ── */
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  DATABASE_SSL: booleanFromString.default(true),
  DATABASE_POOL_MIN: z.coerce.number().int().min(0).default(0),
  DATABASE_POOL_MAX: z.coerce.number().int().min(1).default(5),
  DATABASE_IDLE_TIMEOUT_MS: z.coerce.number().int().min(0).default(10_000),
  DATABASE_CONNECTION_TIMEOUT_MS: z.coerce.number().int().min(0).default(8_000),

  /* ── JWT ── */
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be ≥ 32 chars'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be ≥ 32 chars'),
  JWT_ACCESS_EXPIRES: z.string().default('15m'),
  JWT_REFRESH_EXPIRES: z.string().default('7d'),
  JWT_ISSUER: z.string().default('marefiyaye'),

  /* ── Cookies ── */
  COOKIE_SECURE: booleanFromString.optional(),
  COOKIE_SAME_SITE: z.enum(['strict', 'lax', 'none']).optional(),
  COOKIE_DOMAIN: z.string().default(''),

  /* ── Admin Bootstrap ── */
  ADMIN_EMAIL: z.string().email('ADMIN_EMAIL must be a valid email'),
  ADMIN_PASSWORD: z.string().min(8, 'ADMIN_PASSWORD must be ≥ 8 chars'),
  ADMIN_FULL_NAME: z.string().min(2).default('Marefiyaye Admin'),
  ADMIN_PHONE: z.string().default(''),

  /* ── Rate Limiting ── */
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(15 * 60 * 1000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().min(1).default(100),

  /* ── Cloudinary ── */
  CLOUDINARY_CLOUD_NAME: z.string().min(1, 'CLOUDINARY_CLOUD_NAME is required'),
  CLOUDINARY_API_KEY: z.string().min(1, 'CLOUDINARY_API_KEY is required'),
  CLOUDINARY_API_SECRET: z.string().min(1, 'CLOUDINARY_API_SECRET is required'),
  CLOUDINARY_FOLDER: z.string().default('marefiyaye'),
  CLOUDINARY_UPLOAD_PRESET: z.string().default('unsigned'),

  /* ── Uploads ── */
  UPLOAD_MAX_FILE_SIZE_MB: z.coerce.number().int().min(1).max(50).default(5),

  /* ── Logging ── */
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

const BUILD_TIME_FALLBACKS = {
  NODE_ENV: 'production',
  DATABASE_URL: 'postgresql://build-time-placeholder/build',
  JWT_ACCESS_SECRET: 'build-time-placeholder-min-32-characters-here',
  JWT_REFRESH_SECRET: 'build-time-placeholder-min-32-characters-here',
  ADMIN_EMAIL: 'build@marefiyaye.com',
  ADMIN_PASSWORD: 'build-time-placeholder-password',
  CLOUDINARY_CLOUD_NAME: 'build-time-placeholder',
  CLOUDINARY_API_KEY: 'build-time-placeholder',
  CLOUDINARY_API_SECRET: 'build-time-placeholder',
};

if (IS_BUILD_PHASE) {
  for (const [key, fallback] of Object.entries(BUILD_TIME_FALLBACKS)) {
    if (!process.env[key] || process.env[key].trim() === '') {
      process.env[key] = fallback;
    }
  }
}

const parseResult = envSchema.safeParse(process.env);

if (!parseResult.success) {
  const issues = parseResult.error.issues
    .map((issue) => `  • ${issue.path.join('.')}: ${issue.message}`)
    .join('\n');

  console.error('\n[config/env] ❌ Invalid environment configuration:\n');
  console.error(issues);
  console.error('\n[config/env] Check apps/api/.env.example for the full contract.\n');

  if (IS_BUILD_PHASE) {
    console.warn(
      '[config/env] ⚠️  Build phase detected — continuing with fallbacks. ' +
        'Runtime will validate for real.'
    );
  } else {
    process.exit(1);
  }
}

const raw = parseResult.success ? parseResult.data : {};

export const config = Object.freeze({
  app: {
    env: raw.NODE_ENV || 'production',
    isDev: raw.NODE_ENV === 'development',
    isProd: raw.NODE_ENV === 'production',
    isTest: raw.NODE_ENV === 'test',
  },
  api: {
    port: raw.API_PORT || 5000,
    origin: raw.API_ORIGIN || 'https://marefiyaye-api.vercel.app',
    webOrigin: raw.WEB_ORIGIN || 'https://marefiyaye.vercel.app',
  },
  db: {
    url: raw.DATABASE_URL,
    ssl: raw.DATABASE_SSL !== false,
    poolMin: raw.DATABASE_POOL_MIN || 0,
    poolMax: raw.DATABASE_POOL_MAX || 5,
    idleTimeoutMs: raw.DATABASE_IDLE_TIMEOUT_MS || 10_000,
    connectionTimeoutMs: raw.DATABASE_CONNECTION_TIMEOUT_MS || 8_000,
  },
  jwt: {
    accessSecret: raw.JWT_ACCESS_SECRET,
    refreshSecret: raw.JWT_REFRESH_SECRET,
    accessExpires: raw.JWT_ACCESS_EXPIRES || '15m',
    refreshExpires: raw.JWT_REFRESH_EXPIRES || '7d',
    issuer: raw.JWT_ISSUER || 'marefiyaye',
  },
  cookie: {
    secure:
      raw.COOKIE_SECURE !== undefined
        ? raw.COOKIE_SECURE
        : raw.NODE_ENV === 'production',
    sameSite:
      raw.COOKIE_SAME_SITE || (raw.NODE_ENV === 'production' ? 'none' : 'lax'),
    domain: raw.COOKIE_DOMAIN || undefined,
  },
  admin: {
    email: raw.ADMIN_EMAIL,
    password: raw.ADMIN_PASSWORD,
    fullName: raw.ADMIN_FULL_NAME || 'Marefiyaye Admin',
    phone: raw.ADMIN_PHONE || null,
  },
  rateLimit: {
    windowMs: raw.RATE_LIMIT_WINDOW_MS || 900_000,
    max: raw.RATE_LIMIT_MAX_REQUESTS || 100,
  },
  cloudinary: {
    cloudName: raw.CLOUDINARY_CLOUD_NAME,
    apiKey: raw.CLOUDINARY_API_KEY,
    apiSecret: raw.CLOUDINARY_API_SECRET,
    folder: raw.CLOUDINARY_FOLDER || 'marefiyaye',
    uploadPreset: raw.CLOUDINARY_UPLOAD_PRESET || 'unsigned',
  },
  uploads: {
    maxFileSizeMb: raw.UPLOAD_MAX_FILE_SIZE_MB || 5,
    maxFileSizeBytes: (raw.UPLOAD_MAX_FILE_SIZE_MB || 5) * 1024 * 1024,
  },
  logging: {
    level: raw.LOG_LEVEL || 'info',
  },
});

export default config;