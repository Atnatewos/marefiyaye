// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — Next.js Configuration
//  * Path: apps/web/next.config.js
//  *
//  * Purpose:
//  *   Configures Next.js for the MAREFIYAYE monorepo:
//  *     - Image remote patterns (Unsplash, Cloudinary, dev placeholders)
//  *     - Transpile shared workspace package
//  *     - React strict mode
//  *     - Security headers
//  *     - Vercel-friendly output
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// const isDev = process.env.NODE_ENV !== 'production';

// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   reactStrictMode: true,
//   transpilePackages: ['@marefiyaye/shared'],

//   images: {
//     remotePatterns: [
//       /* Unsplash — seed listings */
//       {
//         protocol: 'https',
//         hostname: 'images.unsplash.com',
//         pathname: '/**',
//       },
//       /* Cloudinary — user-uploaded receipts and listing photos */
//       {
//         protocol: 'https',
//         hostname: 'res.cloudinary.com',
//         pathname: '/**',
//       },
//       {
//         protocol: 'https',
//         hostname: 'cloudinary.com',
//         pathname: '/**',
//       },
//       /* DEV ONLY — placeholder images from seed scripts */
//       ...(isDev
//         ? [
//             {
//               protocol: 'https',
//               hostname: 'example.com',
//               pathname: '/**',
//             },
//           ]
//         : []),
//     ],
//   },

//   async headers() {
//     return [
//       {
//         source: '/:path*',
//         headers: [
//           { key: 'X-Content-Type-Options', value: 'nosniff' },
//           { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
//           { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
//           { key: 'X-DNS-Prefetch-Control', value: 'on' },
//         ],
//       },
//     ];
//   },

//   poweredByHeader: false,
// };

// module.exports = nextConfig;



























/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Next.js Configuration
 * Path: apps/web/next.config.js
 *
 * Purpose:
 *   Configures Next.js for the MAREFIYAYE monorepo:
 *     - Image remote patterns (Unsplash, Cloudinary, dev placeholders)
 *     - Transpile shared workspace package
 *     - React strict mode
 *     - Security headers (EXCLUDING /api/v1/*)
 *     - Vercel-friendly output
 *
 * Security header scope:
 *   The `/api/v1/*` route is a proxy bridge to Express that returns raw
 *   `Set-Cookie` headers. If Next.js applies the same security headers to
 *   the bridge response, it re-serializes the headers and flattens multiple
 *   `Set-Cookie` values into one comma-joined string — which browsers
 *   silently reject. The bridge is a first-party API, not a user-facing
 *   page, so it does not need the browser-hardening headers below.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const isDev = process.env.NODE_ENV !== 'production';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@marefiyaye/shared'],

  images: {
    remotePatterns: [
      /* Unsplash — seed listings */
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      /* Cloudinary — user-uploaded receipts and listing photos */
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cloudinary.com',
        pathname: '/**',
      },
      /* DEV ONLY — placeholder images from seed scripts */
      ...(isDev
        ? [
            {
              protocol: 'https',
              hostname: 'example.com',
              pathname: '/**',
            },
          ]
        : []),
    ],
  },

  async headers() {
    return [
      {
        /*
         * Apply security headers to every path EXCEPT the API bridge.
         *
         * Next.js's header application pipeline re-serializes responses
         * it intercepts. When it touches the bridge's Set-Cookie headers,
         * it comma-joins them, and browsers reject the resulting cookie.
         * Excluding /api/v1/* preserves the raw Set-Cookie headers.
         */
        source: '/((?!api/v1).*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
        ],
      },
    ];
  },

  poweredByHeader: false,
};

module.exports = nextConfig;