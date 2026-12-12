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
//  * Critical Requirements:
//  *   1. Express and raw-body require a real Node.js Stream.
//  *   2. The Web API `Request` strips the `Cookie` header. We must re-inject it.
//  *   3. The Web API `Headers` object drops `Set-Cookie` headers. We use `.append()`.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// import { Readable } from 'node:stream';

// export const runtime = 'nodejs';
// export const dynamic = 'force-dynamic';

// export const maxDuration = 30;
// export const preferredRegion = 'fra1';

// let bootstrapPromise = null;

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

// async function bridgeRequest(request, app, context) {
//   const { path } = await context.params;
//   const pathString = '/api/v1/' + (Array.isArray(path) ? path.join('/') : '');
//   const url = new URL(request.url);

//   let bodyBuffer = Buffer.alloc(0);
//   if (request.method !== 'GET' && request.method !== 'HEAD' && request.body) {
//     const arrayBuf = await request.arrayBuffer();
//     bodyBuffer = Buffer.from(arrayBuf);
//   }

//   const reqStream = Readable.from(bodyBuffer.length > 0 ? [bodyBuffer] : []);
//   const rawHeaders = Object.fromEntries(request.headers.entries());
//   const cookieHeader = request.headers.get('cookie') || '';

//   const req = Object.assign(reqStream, {
//     method: request.method,
//     url: pathString + url.search,
//     originalUrl: pathString + url.search,
//     path: pathString,
//     headers: {
//       ...rawHeaders,
//       ...(cookieHeader ? { cookie: cookieHeader } : {}),
//     },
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
//     get(header) { return this.headers[header.toLowerCase()]; },
//     header(header) { return this.headers[header.toLowerCase()]; },
//   });

//   const resHeaders = new Headers();
//   const setCookieHeaders = [];
//   let resStatus = 200;
//   const chunks = [];

//   const res = {
//     statusCode: 200,
//     status(code) { resStatus = code; this.statusCode = code; return this; },
//     setHeader(name, value) {
//       if (name.toLowerCase() === 'set-cookie') {
//         const cookies = Array.isArray(value) ? value : [value];
//         cookies.forEach((cookie) => setCookieHeaders.push(String(cookie)));
//         return this;
//       }
//       resHeaders.set(name, Array.isArray(value) ? value.join(', ') : String(value));
//       return this;
//     },
//     appendHeader(name, value) {
//       if (name.toLowerCase() === 'set-cookie') {
//         const cookies = Array.isArray(value) ? value : [value];
//         cookies.forEach((cookie) => setCookieHeaders.push(String(cookie)));
//         return this;
//       }
//       resHeaders.append(name, Array.isArray(value) ? value.join(', ') : String(value));
//       return this;
//     },
//     getHeader(name) { return resHeaders.get(name); },
//     removeHeader(name) { resHeaders.delete(name); },
//     writeHead(code, headers) {
//       resStatus = code;
//       this.statusCode = code;
//       if (headers) {
//         for (const [k, v] of Object.entries(headers)) this.setHeader(k, v);
//       }
//       return this;
//     },
//     write(chunk) { if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)); return true; },
//     end(chunk) { if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)); this.finished = true; },
//     send(body) { if (typeof body === 'string' || Buffer.isBuffer(body)) chunks.push(Buffer.isBuffer(body) ? body : Buffer.from(body)); this.finished = true; },
//     json(obj) { const payload = JSON.stringify(obj); resHeaders.set('content-type', 'application/json; charset=utf-8'); chunks.push(Buffer.from(payload)); this.finished = true; },
//     redirect(url) { resStatus = 302; resHeaders.set('location', url); this.finished = true; },
//     on() {}, once() {}, emit() {}, removeListener() {},
//     finished: false,
//   };

//   await new Promise((resolve, reject) => {
//     try {
//       app(req, res);
//       if (res.finished) return resolve();
//       const interval = setInterval(() => { if (res.finished) { clearInterval(interval); resolve(); } }, 5);
//       setTimeout(() => { clearInterval(interval); if (!res.finished) reject(new Error('[api-bridge] Express response timeout')); }, 25_000);
//     } catch (err) { reject(err); }
//   });

//   const finalBody = chunks.length > 0 ? Buffer.concat(chunks) : null;

//   setCookieHeaders.forEach((cookie) => resHeaders.append('set-cookie', cookie));

//   return new Response(finalBody, { status: resStatus, headers: resHeaders });
// }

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
 *   1. Express and raw-body require a real Node.js Stream.
 *   2. The Web API `Request` strips the `Cookie` header. We must re-inject it.
 *   3. The Web API `Headers` object drops `Set-Cookie` headers. We use `.append()`.
 *   4. Cookies must be rewritten to use the proxy domain, not the API domain.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { env } from '@/lib/env.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const FORWARDED_HEADERS_TO_REMOVE = [
  'connection',
  'content-length',
  'host',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
];

const RESPONSE_HEADERS_TO_REMOVE = [
  ...FORWARDED_HEADERS_TO_REMOVE,
  'content-encoding',
];

async function proxyRequest(request, context) {
  try {
    const apiBaseUrl = env.apiBaseUrl;

    if (!apiBaseUrl) {
      throw new Error('API_SERVER_BASE_URL is not configured');
    }

    const apiBase = new URL(apiBaseUrl);

    if (!['https:', 'http:'].includes(apiBase.protocol)) {
      throw new Error('Invalid API server protocol');
    }

    if (
      process.env.NODE_ENV === 'production' &&
      apiBase.protocol !== 'https:'
    ) {
      throw new Error('Production API connections must use HTTPS');
    }

    const { path = [] } = await context.params;
    const incomingUrl = new URL(request.url);

    const pathSegments = Array.isArray(path)
      ? path.map((segment) => encodeURIComponent(segment))
      : [];

    const apiPath = apiBase.pathname.replace(/\/+$/, '');
    const requestedPath = pathSegments.join('/');

    const upstreamUrl = new URL(
      `${apiPath}/${requestedPath}${incomingUrl.search}`,
      apiBase.origin
    );

    const requestHeaders = new Headers(request.headers);

    for (const header of FORWARDED_HEADERS_TO_REMOVE) {
      requestHeaders.delete(header);
    }

    requestHeaders.set('x-forwarded-host', incomingUrl.host);
    requestHeaders.set(
      'x-forwarded-proto',
      incomingUrl.protocol.replace(':', '')
    );

    const hasBody = !['GET', 'HEAD'].includes(request.method);

    const upstreamResponse = await fetch(upstreamUrl, {
      method: request.method,
      headers: requestHeaders,
      body: hasBody ? await request.arrayBuffer() : undefined,
      cache: 'no-store',
      redirect: 'manual',
    });

    const responseHeaders = new Headers(upstreamResponse.headers);

    for (const header of RESPONSE_HEADERS_TO_REMOVE) {
      responseHeaders.delete(header);
    }

    responseHeaders.set('cache-control', 'no-store');

    /*
     * Preserve each Set-Cookie header independently.
     * The browser receives these cookies from the frontend domain,
     * not from the separate API deployment.
     */
    const setCookieHeaders =
      typeof upstreamResponse.headers.getSetCookie === 'function'
        ? upstreamResponse.headers.getSetCookie()
        : [];

    for (const cookie of setCookieHeaders) {
      /*
       * API cookies must be host-only. Remove any Domain attribute
       * so the browser associates them with marefiyaye.vercel.app.
       */
      let hostOnlyCookie = cookie.replace(
        /;\s*Domain=[^;]*/gi,
        ''
      );

      /*
       * CRITICAL FIX: Rewrite the refresh cookie's path.
       *
       * The API sets the refresh cookie with Path=/api/v1/auth.
       * Because the browser saves it with that path, it will never be
       * sent on requests to /api/v1/auth/refresh on the proxy domain.
       * 
       * We rewrite it to Path=/ so the browser sends it on every
       * request through the proxy, and the proxy can then forward it
       * to the API.
       */
      hostOnlyCookie = hostOnlyCookie.replace(
        /;\s*Path=\/api\/v1\/auth\b/gi,
        '; Path=/'
      );

      responseHeaders.append('set-cookie', hostOnlyCookie);
    }

    const responseBody =
      request.method === 'HEAD' ||
      upstreamResponse.status === 204 ||
      upstreamResponse.status === 304
        ? null
        : await upstreamResponse.arrayBuffer();

    return new Response(responseBody, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error('[api-proxy] Request failed:', {
      message: error?.message,
      method: request.method,
    });

    return Response.json(
      {
        success: false,
        error: {
          code: 'api_upstream_unavailable',
          message: 'The service is temporarily unavailable.',
        },
      },
      {
        status: 502,
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
export const HEAD = proxyRequest;