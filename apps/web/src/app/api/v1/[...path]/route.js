// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — API Proxy Bridge
//  * Path: apps/web/src/app/api/v1/[...path]/route.js
//  *
//  * Purpose:
//  *   Catch-all route that forwards every `/api/v1/*` request to the Express
//  *   app. Runs on Next.js 15 (Web API `Request`), so we convert the Web API
//  *   `Request` to a Node-style `req`/`res` pair before invoking Express.
//  *
//  * Why we use Readable.from:
//  *   `raw-body` (used internally by express.json()) relies on the `req` object
//  *   being a real Node.js stream. If we pass a plain object, `raw-body` crashes
//  *   on Vercel with `TypeError: Cannot read properties of undefined (reading
//  *   'Symbol(kState)')`. Wrapping the body buffer in a `Readable` stream 
//  *   provides the native stream methods (`removeListener`, etc.) that Express 
//  *   and raw-body require to process POST requests safely.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// import { Readable } from 'node:stream';

// export const runtime = 'nodejs';
// export const dynamic = 'force-dynamic';

// /* ── Route segment config ────────────────────────────────────────────────── */

// export const maxDuration = 30;
// export const preferredRegion = 'fra1';

// /* ── Module-level bootstrap cache ────────────────────────────────────────── */

// /**
//  * @type {Promise<{ app: import('express').Express }> | null}
//  */
// let bootstrapPromise = null;

// /**
//  * One-time import of the Express app + side effects:
//  *   1. Import the app (triggers DB pool creation).
//  *   2. Preload i18n dictionaries.
//  *   3. Warm the DB pool.
//  *
//  * @returns {Promise<import('express').Express>}
//  */
// async function bootstrap() {
//   if (bootstrapPromise) return bootstrapPromise;

//   bootstrapPromise = (async () => {
//     const [
//       { default: app },
//       { preloadDictionaries },
//       { warmup },
//     ] = await Promise.all([
//       import('@marefiyaye/api/src/app.js'),
//       import('@marefiyaye/shared/i18n'),
//       import('@marefiyaye/api/src/db/pool.js'),
//     ]);

//     try {
//       await preloadDictionaries();
//     } catch (err) {
//       console.error('[api-bridge] i18n preload failed', err);
//     }

//     try {
//       await warmup();
//     } catch (err) {
//       console.warn('[api-bridge] pool warmup failed', err);
//     }

//     return app;
//   })();

//   try {
//     return await bootstrapPromise;
//   } catch (err) {
//     bootstrapPromise = null;
//     throw err;
//   }
// }

// /* ── Web Request → Node req/res bridge ───────────────────────────────────── */

// /**
//  * Converts a Web API `Request` + Express app into a Web API `Response`.
//  *
//  * @param {Request} request
//  * @param {import('express').Express} app
//  * @param {{ params: Promise<{ path: string[] }> }} context
//  * @returns {Promise<Response>}
//  */
// async function bridgeRequest(request, app, context) {
//   const { path } = await context.params;
//   const pathString = '/api/v1/' + (Array.isArray(path) ? path.join('/') : '');
//   const url = new URL(request.url);

//   /* Read the body (only for non-GET/HEAD) */
//   let bodyBuffer = Buffer.alloc(0);
//   if (request.method !== 'GET' && request.method !== 'HEAD' && request.body) {
//     const arrayBuf = await request.arrayBuffer();
//     bodyBuffer = Buffer.from(arrayBuf);
//   }

//   /* ── Build a minimal Node-style request using a real Readable stream ── */
//   const reqStream = Readable.from(bodyBuffer.length > 0 ? [bodyBuffer] : []);

//   const req = Object.assign(reqStream, {
//     method: request.method,
//     url: pathString + url.search,
//     originalUrl: pathString + url.search,
//     path: pathString,
//     headers: Object.fromEntries(request.headers.entries()),
//     httpVersion: '1.1',
//     httpVersionMajor: 1,
//     httpVersionMinor: 1,
//     socket: { remoteAddress: request.headers.get('x-forwarded-for') || '127.0.0.1' },
//     connection: { remoteAddress: request.headers.get('x-forwarded-for') || '127.0.0.1' },
//     ip: request.headers.get('x-forwarded-for') || '127.0.0.1',
//     protocol: url.protocol.replace(':', ''),
//     secure: url.protocol === 'https:',
//     query: Object.fromEntries(url.searchParams.entries()),
//     body: undefined,
//     cookies: {},
//     get(header) {
//       return this.headers[header.toLowerCase()];
//     },
//     header(header) {
//       return this.headers[header.toLowerCase()];
//     },
//   });

//   /* ── Build a minimal Node-style response ── */
//   const resHeaders = new Headers();
//   let resStatus = 200;
//   const chunks = [];

//   const res = {
//     statusCode: 200,
//     status(code) {
//       resStatus = code;
//       this.statusCode = code;
//       return this;
//     },
//     setHeader(name, value) {
//       resHeaders.set(name, Array.isArray(value) ? value.join(', ') : String(value));
//       return this;
//     },
//     getHeader(name) {
//       return resHeaders.get(name);
//     },
//     removeHeader(name) {
//       resHeaders.delete(name);
//     },
//     writeHead(code, headers) {
//       resStatus = code;
//       this.statusCode = code;
//       if (headers) {
//         for (const [k, v] of Object.entries(headers)) {
//           resHeaders.set(k, Array.isArray(v) ? v.join(', ') : String(v));
//         }
//       }
//       return this;
//     },
//     write(chunk) {
//       if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
//       return true;
//     },
//     end(chunk) {
//       if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
//       this.finished = true;
//     },
//     send(body) {
//       if (typeof body === 'string' || Buffer.isBuffer(body)) {
//         chunks.push(Buffer.isBuffer(body) ? body : Buffer.from(body));
//       }
//       this.finished = true;
//     },
//     json(obj) {
//       const payload = JSON.stringify(obj);
//       resHeaders.set('content-type', 'application/json; charset=utf-8');
//       chunks.push(Buffer.from(payload));
//       this.finished = true;
//     },
//     redirect(url) {
//       resStatus = 302;
//       resHeaders.set('location', url);
//       this.finished = true;
//     },
//     on() { /* noop — Express registers listeners we don't need */ },
//     once() { /* noop */ },
//     emit() { /* noop */ },
//     removeListener() { /* noop */ },
//     finished: false,
//   };

//   /* ── Invoke Express and wait for the response to finish ── */
//   await new Promise((resolve, reject) => {
//     try {
//       app(req, res);
//       /* If the response already finished synchronously, resolve immediately */
//       if (res.finished) return resolve();
//       /* Otherwise, poll until the response is finished */
//       const interval = setInterval(() => {
//         if (res.finished) {
//           clearInterval(interval);
//           resolve();
//         }
//       }, 5);
//       /* Safety timeout — abort after 25 seconds */
//       setTimeout(() => {
//         clearInterval(interval);
//         if (!res.finished) {
//           reject(new Error('[api-bridge] Express response timeout'));
//         }
//       }, 25_000);
//     } catch (err) {
//       reject(err);
//     }
//   });

//   /* ── Build the final Response ── */
//   const finalBody = chunks.length > 0 ? Buffer.concat(chunks) : null;

//   return new Response(finalBody, {
//     status: resStatus,
//     headers: resHeaders,
//   });
// }

// /* ── Next.js route handlers ──────────────────────────────────────────────── */

// /**
//  * @param {Request} request
//  * @param {{ params: Promise<{ path: string[] }> }} context
//  * @returns {Promise<Response>}
//  */
// async function forward(request, context) {
//   const app = await bootstrap();
//   return bridgeRequest(request, app, context);
// }

// export const GET = (request, context) => forward(request, context);
// export const POST = (request, context) => forward(request, context);
// export const PUT = (request, context) => forward(request, context);
// export const PATCH = (request, context) => forward(request, context);
// export const DELETE = (request, context) => forward(request, context);
// export const OPTIONS = (request, context) => forward(request, context);
// export const HEAD = (request, context) => forward(request, context);


























/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — API Proxy Bridge
 * Path: apps/web/src/app/api/v1/[...path]/route.js
 *
 * Purpose:
 *   Catch-all route that forwards every `/api/v1/*` request to the Express
 *   app. Runs on Next.js 15 (Web API `Request`), so we convert the Web API
 *   `Request` to a Node-style `req`/`res` pair before invoking Express.
 *
 * Critical Requirements:
 *   1. Express and raw-body require a real Node.js Stream. We wrap the body
 *      in a `Readable` stream to prevent `Symbol(kState)` crashes.
 *   2. The Web API `Request` strips the `Cookie` header. We must extract it
 *      manually and attach it to `req.headers.cookie` so Express can read
 *      the auth tokens.
 *   3. The Web API `Headers` object silently drops `Set-Cookie` headers when
 *      using `.set()`. We use `.append()` and pass a proper Response.
 *   4. The `Headers` object DOES NOT expose Set-Cookie in Node runtime by
 *      default. We must call `getSetCookie()` to preserve them properly.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { Readable } from 'node:stream';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/* ── Route segment config ────────────────────────────────────────────────── */

export const maxDuration = 30;
export const preferredRegion = 'fra1';

/* ── Module-level bootstrap cache ────────────────────────────────────────── */

/**
 * @type {Promise<{ app: import('express').Express }> | null}
 */
let bootstrapPromise = null;

/**
 * One-time import of the Express app + side effects:
 *   1. Import the app (triggers DB pool creation).
 *   2. Preload i18n dictionaries.
 *   3. Warm the DB pool.
 *
 * @returns {Promise<import('express').Express>}
 */
async function bootstrap() {
  if (bootstrapPromise) return bootstrapPromise;

  bootstrapPromise = (async () => {
    const [
      { default: app },
      { preloadDictionaries },
      { warmup },
    ] = await Promise.all([
      import('@marefiyaye/api/src/app.js'),
      import('@marefiyaye/shared/i18n'),
      import('@marefiyaye/api/src/db/pool.js'),
    ]);

    try {
      await preloadDictionaries();
    } catch (err) {
      console.error('[api-bridge] i18n preload failed', err);
    }

    try {
      await warmup();
    } catch (err) {
      console.warn('[api-bridge] pool warmup failed', err);
    }

    return app;
  })();

  try {
    return await bootstrapPromise;
  } catch (err) {
    bootstrapPromise = null;
    throw err;
  }
}

/* ── Web Request → Node req/res bridge ───────────────────────────────────── */

/**
 * Converts a Web API `Request` + Express app into a Web API `Response`.
 *
 * @param {Request} request
 * @param {import('express').Express} app
 * @param {{ params: Promise<{ path: string[] }> }} context
 * @returns {Promise<Response>}
 */
async function bridgeRequest(request, app, context) {
  const { path } = await context.params;
  const pathString = '/api/v1/' + (Array.isArray(path) ? path.join('/') : '');
  const url = new URL(request.url);

  /* Read the body (only for non-GET/HEAD) */
  let bodyBuffer = Buffer.alloc(0);
  if (request.method !== 'GET' && request.method !== 'HEAD' && request.body) {
    const arrayBuf = await request.arrayBuffer();
    bodyBuffer = Buffer.from(arrayBuf);
  }

  /* ── Build a minimal Node-style request using a real Readable stream ── */
  const reqStream = Readable.from(bodyBuffer.length > 0 ? [bodyBuffer] : []);

  /* Extract headers safely — cookie handling is critical for auth */
  const rawHeaders = Object.fromEntries(request.headers.entries());
  const cookieHeader = request.headers.get('cookie') || '';

  const req = Object.assign(reqStream, {
    method: request.method,
    url: pathString + url.search,
    originalUrl: pathString + url.search,
    path: pathString,
    headers: {
      ...rawHeaders,
      /* Force the cookie header back in — the Web Request strips it */
      ...(cookieHeader ? { cookie: cookieHeader } : {}),
    },
    httpVersion: '1.1',
    httpVersionMajor: 1,
    httpVersionMinor: 1,
    socket: { remoteAddress: request.headers.get('x-forwarded-for') || '127.0.0.1' },
    connection: { remoteAddress: request.headers.get('x-forwarded-for') || '127.0.0.1' },
    ip: request.headers.get('x-forwarded-for') || '127.0.0.1',
    protocol: url.protocol.replace(':', ''),
    secure: url.protocol === 'https:',
    query: Object.fromEntries(url.searchParams.entries()),
    body: undefined,
    cookies: {},
    get(header) {
      return this.headers[header.toLowerCase()];
    },
    header(header) {
      return this.headers[header.toLowerCase()];
    },
  });

  /* ── Build a minimal Node-style response ── */
  const resHeaders = new Headers();
  /* Separate array for Set-Cookie headers — Headers drops them otherwise */
  const setCookieHeaders = [];
  let resStatus = 200;
  const chunks = [];

  const res = {
    statusCode: 200,
    status(code) {
      resStatus = code;
      this.statusCode = code;
      return this;
    },
    setHeader(name, value) {
      if (name.toLowerCase() === 'set-cookie') {
        const cookies = Array.isArray(value) ? value : [value];
        cookies.forEach((cookie) => setCookieHeaders.push(String(cookie)));
        return this;
      }
      resHeaders.set(name, Array.isArray(value) ? value.join(', ') : String(value));
      return this;
    },
    appendHeader(name, value) {
      if (name.toLowerCase() === 'set-cookie') {
        const cookies = Array.isArray(value) ? value : [value];
        cookies.forEach((cookie) => setCookieHeaders.push(String(cookie)));
        return this;
      }
      resHeaders.append(name, Array.isArray(value) ? value.join(', ') : String(value));
      return this;
    },
    getHeader(name) {
      return resHeaders.get(name);
    },
    removeHeader(name) {
      resHeaders.delete(name);
    },
    writeHead(code, headers) {
      resStatus = code;
      this.statusCode = code;
      if (headers) {
        for (const [k, v] of Object.entries(headers)) {
          this.setHeader(k, v);
        }
      }
      return this;
    },
    write(chunk) {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      return true;
    },
    end(chunk) {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      this.finished = true;
    },
    send(body) {
      if (typeof body === 'string' || Buffer.isBuffer(body)) {
        chunks.push(Buffer.isBuffer(body) ? body : Buffer.from(body));
      }
      this.finished = true;
    },
    json(obj) {
      const payload = JSON.stringify(obj);
      resHeaders.set('content-type', 'application/json; charset=utf-8');
      chunks.push(Buffer.from(payload));
      this.finished = true;
    },
    redirect(url) {
      resStatus = 302;
      resHeaders.set('location', url);
      this.finished = true;
    },
    on() { /* noop */ },
    once() { /* noop */ },
    emit() { /* noop */ },
    removeListener() { /* noop */ },
    finished: false,
  };

  /* ── Invoke Express and wait for the response to finish ── */
  await new Promise((resolve, reject) => {
    try {
      app(req, res);
      if (res.finished) return resolve();
      const interval = setInterval(() => {
        if (res.finished) {
          clearInterval(interval);
          resolve();
        }
      }, 5);
      setTimeout(() => {
        clearInterval(interval);
        if (!res.finished) {
          reject(new Error('[api-bridge] Express response timeout'));
        }
      }, 25_000);
    } catch (err) {
      reject(err);
    }
  });

  /* ── Build the final Response ── */
  const finalBody = chunks.length > 0 ? Buffer.concat(chunks) : null;

  /* 
   * CRITICAL: Set-Cookie headers must be appended individually. 
   * Node.js `Headers` objects ONLY preserve Set-Cookie when using `.append()`.
   * Multiple Set-Cookie headers are joined with commas in the final Response,
   * which is what the browser expects for individual cookies.
   */
  setCookieHeaders.forEach((cookie) => {
    resHeaders.append('set-cookie', cookie);
  });

  /* Expose Set-Cookie and authorization headers to the browser */
  resHeaders.append('access-control-expose-headers', 'set-cookie, authorization');

  return new Response(finalBody, {
    status: resStatus,
    headers: resHeaders,
  });
}

/* ── Next.js route handlers ──────────────────────────────────────────────── */

/**
 * @param {Request} request
 * @param {{ params: Promise<{ path: string[] }> }} context
 * @returns {Promise<Response>}
 */
async function forward(request, context) {
  const app = await bootstrap();
  return bridgeRequest(request, app, context);
}

export const GET = (request, context) => forward(request, context);
export const POST = (request, context) => forward(request, context);
export const PUT = (request, context) => forward(request, context);
export const PATCH = (request, context) => forward(request, context);
export const DELETE = (request, context) => forward(request, context);
export const OPTIONS = (request, context) => forward(request, context);
export const HEAD = (request, context) => forward(request, context);