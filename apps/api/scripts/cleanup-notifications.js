/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Notifications Cleanup
 * Path: apps/api/scripts/cleanup-notifications.js
 *
 * Purpose:
 *   Deletes read notifications older than the configured retention window
 *   (from `notifications.retention_days`). Intended to be run daily via
 *   Vercel cron or an external scheduler.
 *
 * Usage:
 *   node apps/api/scripts/cleanup-notifications.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_ROOT = path.resolve(__dirname, '..', '..', '..');

dotenv.config({ path: path.join(APP_ROOT, 'apps', 'api', '.env.local') });
dotenv.config({ path: path.join(APP_ROOT, 'apps', 'api', '.env') });

const { default: notificationService } = await import(
  '../src/services/notification.service.js'
);
const { closePool } = await import('../src/db/pool.js');
const { logger } = await import('../src/utils/logger.js');

try {
  const deleted = await notificationService.cleanupOldNotifications();
  logger.info(`[cleanup-notifications] deleted ${deleted} old read notifications`);
} catch (err) {
  logger.error('[cleanup-notifications] failed', { error: err });
  process.exitCode = 1;
} finally {
  await closePool();
  process.exit(process.exitCode || 0);
}