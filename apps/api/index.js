
/**
 * MAREFIYAYE API — Vercel Entry Point
 *
 * Exposes the existing Express application to Vercel.
 * All middleware, routes, authentication, and error handling
 * remain centralized in src/app.js.
 */

import express from 'express';
import app from './src/app.js';

// Vercel detects Express through this entrypoint and handles
// the server lifecycle. Do not call app.listen() here.
void express;

export default app;
