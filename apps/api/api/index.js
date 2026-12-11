/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Vercel Serverless Entry Point
 * Path: apps/api/api/index.js
 *
 * Purpose:
 *   Vercel's Node.js builder calls this module as the serverless function
 *   handler. It wraps the Express app with `serverless-http`, which
 *   translates Vercel's Node-style req/res into a full Express request.
 *
 *   Running Express directly inside a Vercel function (instead of inside
 *   a Next.js API route) guarantees that HTTP headers like `Set-Cookie`
 *   are passed to the browser exactly as Express generated them, without
 *   any Next.js middleware stripping or modifying them.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import serverless from 'serverless-http';
import app from '../src/app.js';

export default serverless(app, {
  binary: false,
});