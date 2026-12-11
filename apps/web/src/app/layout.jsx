// // /**
// //  * ─────────────────────────────────────────────────────────────────────────────
// //  * MAREFIYAYE WEB — Root Layout
// //  * Path: apps/web/src/app/layout.jsx
// //  *
// //  * Purpose:
// //  *   Root providers only — no header, no footer. Those live in
// //  *   `app/(main)/layout.jsx` so the auth shell can render without app chrome.
// //  *
// //  *   Provider order matters (each depends on the ones above it):
// //  *     ConfigProvider
// //  *       ThemeProvider
// //  *         I18nProvider
// //  *           AuthProvider              — provides `isAuthenticated`
// //  *             ToastProvider           — provides `useToast`
// //  *               FavoritesProvider     — uses auth + toast
// //  *                 ConfirmProvider     — uses toast + i18n
// //  *                   children
// //  *
// //  *   Document metadata (title, description, icons, Open Graph) is derived
// //  *   from the branding config — the single source of truth for identity.
// //  * ─────────────────────────────────────────────────────────────────────────────
// //  */

// // import { cookies, headers } from 'next/headers';
// // import { Plus_Jakarta_Sans, Noto_Sans_Ethiopic, Noto_Sans_Arabic } from 'next/font/google';
// // import './globals.css';

// // import { env } from '@/lib/env.js';
// // import { branding } from '@/config/branding.js';
// // import { getCurrentUser, serverFetch } from '@/lib/auth-server.js';
// // import { I18nProvider } from '@/contexts/I18nContext.jsx';
// // import { ConfigProvider } from '@/contexts/ConfigContext.jsx';
// // import { ThemeProvider } from '@/contexts/ThemeContext.jsx';
// // import { AuthProvider } from '@/contexts/AuthContext.jsx';
// // import { FavoritesProvider } from '@/contexts/FavoritesContext.jsx';
// // import { ToastProvider } from '@/contexts/ToastContext.jsx';
// // import { ConfirmProvider } from '@/contexts/ConfirmContext.jsx';
// // import {
// //   isSupportedLanguage,
// //   getLanguageMeta,
// //   DEFAULT_LANGUAGE,
// //   preloadDictionaries,
// // } from '@marefiyaye/shared/i18n';

// // const plusJakarta = Plus_Jakarta_Sans({
// //   subsets: ['latin'],
// //   weight: ['300', '400', '500', '600', '700', '800'],
// //   variable: '--font-plus-jakarta',
// //   display: 'swap',
// // });

// // const notoEthiopic = Noto_Sans_Ethiopic({
// //   subsets: ['ethiopic'],
// //   weight: ['400', '500', '600', '700'],
// //   variable: '--font-noto-ethiopic',
// //   display: 'swap',
// // });

// // const notoArabic = Noto_Sans_Arabic({
// //   subsets: ['arabic'],
// //   weight: ['400', '500', '600', '700'],
// //   variable: '--font-noto-arabic',
// //   display: 'swap',
// // });

// // /* ── Document metadata (branding-driven) ─────────────────────────────────── */

// // export const metadata = {
// //   title: `${branding.identity.name} (${branding.identity.nameAm}) — ${branding.identity.titleSuffix}`,
// //   description: branding.identity.description,
// //   icons: {
// //     icon: branding.icons.favicon,
// //   },
// //   openGraph: {
// //     title: `${branding.identity.name} (${branding.identity.nameAm})`,
// //     description: branding.identity.description,
// //     images: [{ url: branding.icons.ogImage }],
// //     siteName: branding.identity.name,
// //     type: 'website',
// //   },
// // };

// // /* ── Cookie + preference resolvers ───────────────────────────────────────── */

// // async function resolveLang() {
// //   const cookieStore = await cookies();
// //   const cookieLang = cookieStore.get('mrf_lang')?.value;
// //   return isSupportedLanguage(cookieLang) ? cookieLang : DEFAULT_LANGUAGE;
// // }

// // async function resolveTheme() {
// //   const cookieStore = await cookies();
// //   const cookieTheme = cookieStore.get('mrf_theme')?.value;

// //   if (cookieTheme === 'dark' || cookieTheme === 'light' || cookieTheme === 'system') {
// //     if (cookieTheme === 'system') {
// //       const h = await headers();
// //       const colorScheme = h.get('sec-ch-prefers-color-scheme');
// //       if (colorScheme === 'dark') return 'dark';
// //       if (colorScheme === 'light') return 'light';
// //       return env.defaultTheme === 'dark' ? 'dark' : 'light';
// //     }
// //     return cookieTheme;
// //   }

// //   return env.defaultTheme === 'dark' ? 'dark' : 'light';
// // }

// // async function fetchInitialConfig() {
// //   try {
// //     const res = await fetch(`${env.apiBaseUrl}/config/public`, { cache: 'no-store' });
// //     if (!res.ok) return {};
// //     const parsed = await res.json();
// //     return parsed?.data?.settings || {};
// //   } catch {
// //     return {};
// //   }
// // }

// // /**
// //  * Preloads the user's favorite listing IDs server-side so PropertyCard
// //  * shows the correct heart state on first paint (no client-side flash).
// //  *
// //  * @returns {Promise<string[]>}
// //  */
// // async function fetchFavoriteIds() {
// //   try {
// //     const { user } = await getCurrentUser();
// //     if (!user) return [];
// //     const { data } = await serverFetch('/me/favorites/ids');
// //     return Array.isArray(data?.ids) ? data.ids : [];
// //   } catch {
// //     return [];
// //   }
// // }

// // /* ── Theme token injection ───────────────────────────────────────────────── */

// // function buildThemeStyle(settings) {
// //   const declarations = [];
// //   const push = (cssVar, value) => {
// //     if (value) declarations.push(`${cssVar}: ${value};`);
// //   };

// //   push('--color-brand-500', settings['theme.primary_color']);
// //   push('--color-brand-600', settings['theme.primary_hover_color']);
// //   push('--color-primary-contrast', settings['theme.primary_contrast_color']);
// //   push('--color-bg', settings['theme.dark_bg_color']);
// //   push('--radius-sm', settings['theme.radius_sm']);
// //   push('--radius-md', settings['theme.radius_md']);
// //   push('--radius-lg', settings['theme.radius_lg']);

// //   if (declarations.length === 0) return null;

// //   return `
// //     :root { ${declarations.join(' ')} }
// //     .dark { ${settings['theme.dark_bg_color'] ? `--color-bg: ${settings['theme.dark_bg_color']};` : ''} }
// //   `;
// // }

// // /* ── Root layout ─────────────────────────────────────────────────────────── */

// // export default async function RootLayout({ children }) {
// //   await preloadDictionaries().catch((err) => {
// //     console.warn('[root-layout] i18n preload failed', err);
// //   });

// //   const [lang, theme, userResult, settings, favoriteIds] = await Promise.all([
// //     resolveLang(),
// //     resolveTheme(),
// //     getCurrentUser(),
// //     fetchInitialConfig(),
// //     fetchFavoriteIds(),
// //   ]);

// //   const { user, impersonatedBy } = userResult;
// //   const meta = getLanguageMeta(lang);
// //   const themeStyle = buildThemeStyle(settings);

// //   const htmlClass = [
// //     plusJakarta.variable,
// //     notoEthiopic.variable,
// //     notoArabic.variable,
// //     theme === 'dark' ? 'dark' : '',
// //   ]
// //     .filter(Boolean)
// //     .join(' ');

// //   return (
// //     <html
// //       lang={lang}
// //       dir={meta.dir}
// //       className={htmlClass}
// //       data-theme={theme}
// //       style={{ colorScheme: theme }}
// //       suppressHydrationWarning
// //     >
// //       <head>
// //         {themeStyle && <style dangerouslySetInnerHTML={{ __html: themeStyle }} />}
// //       </head>
// //       <body
// //         className="font-sans bg-bg text-fg antialiased min-h-screen flex flex-col"
// //         suppressHydrationWarning
// //       >
// //         <ConfigProvider initialSettings={settings}>
// //           <ThemeProvider initialTheme={theme}>
// //             <I18nProvider initialLang={lang}>
// //               <AuthProvider initialUser={user} initialImpersonatedBy={impersonatedBy}>
// //                 {/* ToastProvider must come BEFORE FavoritesProvider —
// //                     FavoritesProvider calls useToast() at the top of its
// //                     component. */}
// //                 <ToastProvider>
// //                   <FavoritesProvider initialIds={favoriteIds}>
// //                     <ConfirmProvider>{children}</ConfirmProvider>
// //                   </FavoritesProvider>
// //                 </ToastProvider>
// //               </AuthProvider>
// //             </I18nProvider>
// //           </ThemeProvider>
// //         </ConfigProvider>
// //       </body>
// //     </html>
// //   );
// // }





























// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — Root Layout
//  * Path: apps/web/src/app/layout.jsx
//  *
//  * Purpose:
//  *   Root providers only — no header, no footer. Those live in
//  *   `app/(main)/layout.jsx` so the auth shell can render without app chrome.
//  *
//  *   Provider order matters (each depends on the ones above it):
//  *     ConfigProvider
//  *       ThemeProvider
//  *         I18nProvider
//  *           AuthProvider              — provides `isAuthenticated`
//  *             ToastProvider           — provides `useToast`
//  *               FavoritesProvider     — uses auth + toast
//  *                 ConfirmProvider     — uses toast + i18n
//  *                   children
//  *
//  *   Document metadata (title, description, icons, Open Graph) is derived
//  *   from the shared branding config — the single source of truth for
//  *   deploy-time identity.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// import { cookies, headers } from 'next/headers';
// import { Plus_Jakarta_Sans, Noto_Sans_Ethiopic, Noto_Sans_Arabic } from 'next/font/google';
// import './globals.css';

// import { env } from '@/lib/env.js';
// import { branding } from '@marefiyaye/shared/branding';
// import { getCurrentUser, serverFetch } from '@/lib/auth-server.js';
// import { I18nProvider } from '@/contexts/I18nContext.jsx';
// import { ConfigProvider } from '@/contexts/ConfigContext.jsx';
// import { ThemeProvider } from '@/contexts/ThemeContext.jsx';
// import { AuthProvider } from '@/contexts/AuthContext.jsx';
// import { FavoritesProvider } from '@/contexts/FavoritesContext.jsx';
// import { ToastProvider } from '@/contexts/ToastContext.jsx';
// import { ConfirmProvider } from '@/contexts/ConfirmContext.jsx';
// import {
//   isSupportedLanguage,
//   getLanguageMeta,
//   DEFAULT_LANGUAGE,
//   preloadDictionaries,
// } from '@marefiyaye/shared/i18n';

// const plusJakarta = Plus_Jakarta_Sans({
//   subsets: ['latin'],
//   weight: ['300', '400', '500', '600', '700', '800'],
//   variable: '--font-plus-jakarta',
//   display: 'swap',
// });

// const notoEthiopic = Noto_Sans_Ethiopic({
//   subsets: ['ethiopic'],
//   weight: ['400', '500', '600', '700'],
//   variable: '--font-noto-ethiopic',
//   display: 'swap',
// });

// const notoArabic = Noto_Sans_Arabic({
//   subsets: ['arabic'],
//   weight: ['400', '500', '600', '700'],
//   variable: '--font-noto-arabic',
//   display: 'swap',
// });

// /* ── Document metadata (branding-driven) ─────────────────────────────────── */

// export const metadata = {
//   title: `${branding.identity.name} (${branding.identity.nameAm}) — ${branding.identity.titleSuffix}`,
//   description: branding.identity.description,
//   icons: {
//     icon: branding.icons.favicon,
//   },
//   openGraph: {
//     title: `${branding.identity.name} (${branding.identity.nameAm})`,
//     description: branding.identity.description,
//     siteName: branding.identity.name,
//     type: 'website',
//     ...(branding.icons.ogImage ? { images: [{ url: branding.icons.ogImage }] } : {}),
//   },
// };

// /* ── Cookie + preference resolvers ───────────────────────────────────────── */

// async function resolveLang() {
//   const cookieStore = await cookies();
//   const cookieLang = cookieStore.get('mrf_lang')?.value;
//   return isSupportedLanguage(cookieLang) ? cookieLang : DEFAULT_LANGUAGE;
// }

// async function resolveTheme() {
//   const cookieStore = await cookies();
//   const cookieTheme = cookieStore.get('mrf_theme')?.value;

//   if (cookieTheme === 'dark' || cookieTheme === 'light' || cookieTheme === 'system') {
//     if (cookieTheme === 'system') {
//       const h = await headers();
//       const colorScheme = h.get('sec-ch-prefers-color-scheme');
//       if (colorScheme === 'dark') return 'dark';
//       if (colorScheme === 'light') return 'light';
//       return env.defaultTheme === 'dark' ? 'dark' : 'light';
//     }
//     return cookieTheme;
//   }

//   return env.defaultTheme === 'dark' ? 'dark' : 'light';
// }

// async function fetchInitialConfig() {
//   try {
//     const res = await fetch(`${env.apiBaseUrl}/config/public`, { cache: 'no-store' });
//     if (!res.ok) return {};
//     const parsed = await res.json();
//     return parsed?.data?.settings || {};
//   } catch {
//     return {};
//   }
// }

// /**
//  * Preloads the user's favorite listing IDs server-side so PropertyCard
//  * shows the correct heart state on first paint (no client-side flash).
//  *
//  * @returns {Promise<string[]>}
//  */
// async function fetchFavoriteIds() {
//   try {
//     const { user } = await getCurrentUser();
//     if (!user) return [];
//     const { data } = await serverFetch('/me/favorites/ids');
//     return Array.isArray(data?.ids) ? data.ids : [];
//   } catch {
//     return [];
//   }
// }

// /* ── Theme token injection ───────────────────────────────────────────────── */

// function buildThemeStyle(settings) {
//   const declarations = [];
//   const push = (cssVar, value) => {
//     if (value) declarations.push(`${cssVar}: ${value};`);
//   };

//   push('--color-brand-500', settings['theme.primary_color']);
//   push('--color-brand-600', settings['theme.primary_hover_color']);
//   push('--color-primary-contrast', settings['theme.primary_contrast_color']);
//   push('--color-bg', settings['theme.dark_bg_color']);
//   push('--radius-sm', settings['theme.radius_sm']);
//   push('--radius-md', settings['theme.radius_md']);
//   push('--radius-lg', settings['theme.radius_lg']);

//   if (declarations.length === 0) return null;

//   return `
//     :root { ${declarations.join(' ')} }
//     .dark { ${settings['theme.dark_bg_color'] ? `--color-bg: ${settings['theme.dark_bg_color']};` : ''} }
//   `;
// }

// /* ── Root layout ─────────────────────────────────────────────────────────── */

// export default async function RootLayout({ children }) {
//   await preloadDictionaries().catch((err) => {
//     console.warn('[root-layout] i18n preload failed', err);
//   });

//   const [lang, theme, userResult, settings, favoriteIds] = await Promise.all([
//     resolveLang(),
//     resolveTheme(),
//     getCurrentUser(),
//     fetchInitialConfig(),
//     fetchFavoriteIds(),
//   ]);

//   const { user, impersonatedBy } = userResult;
//   const meta = getLanguageMeta(lang);
//   const themeStyle = buildThemeStyle(settings);

//   const htmlClass = [
//     plusJakarta.variable,
//     notoEthiopic.variable,
//     notoArabic.variable,
//     theme === 'dark' ? 'dark' : '',
//   ]
//     .filter(Boolean)
//     .join(' ');

//   return (
//     <html
//       lang={lang}
//       dir={meta.dir}
//       className={htmlClass}
//       data-theme={theme}
//       style={{ colorScheme: theme }}
//       suppressHydrationWarning
//     >
//       <head>
//         {themeStyle && <style dangerouslySetInnerHTML={{ __html: themeStyle }} />}
//       </head>
//       <body
//         className="font-sans bg-bg text-fg antialiased min-h-screen flex flex-col"
//         suppressHydrationWarning
//       >
//         <ConfigProvider initialSettings={settings}>
//           <ThemeProvider initialTheme={theme}>
//             <I18nProvider initialLang={lang}>
//               <AuthProvider initialUser={user} initialImpersonatedBy={impersonatedBy}>
//                 {/* ToastProvider must come BEFORE FavoritesProvider —
//                     FavoritesProvider calls useToast() at the top of its
//                     component. */}
//                 <ToastProvider>
//                   <FavoritesProvider initialIds={favoriteIds}>
//                     <ConfirmProvider>{children}</ConfirmProvider>
//                   </FavoritesProvider>
//                 </ToastProvider>
//               </AuthProvider>
//             </I18nProvider>
//           </ThemeProvider>
//         </ConfigProvider>
//       </body>
//     </html>
//   );
// }



















/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Root Layout
 * Path: apps/web/src/app/layout.jsx
 *
 * Purpose:
 *   Root providers only — no header, no footer. Those live in
 *   `app/(main)/layout.jsx` so the auth shell can render without app chrome.
 *
 *   Provider order matters (each depends on the ones above it):
 *     ConfigProvider
 *       ThemeProvider
 *         I18nProvider
 *           AuthProvider              — provides `isAuthenticated`
 *             ToastProvider           — provides `useToast`
 *               FavoritesProvider     — uses auth + toast
 *                 ConfirmProvider     — uses toast + i18n
 *                   children
 *
 * Font loading:
 *   All three fonts are loaded via `next/font/local` from files in
 *   `apps/web/public/fonts/`. This removes the Google Fonts network
 *   dependency at build time, which was causing intermittent
 *   `TypeError: Cannot read properties of null (reading '1')` crashes
 *   during `next build` (a known Next.js bug in `next/font/google`).
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { cookies, headers } from 'next/headers';
import localFont from 'next/font/local';
import './globals.css';

import { env } from '@/lib/env.js';
import { branding } from '@marefiyaye/shared/branding';
import { getCurrentUser, serverFetch } from '@/lib/auth-server.js';
import { I18nProvider } from '@/contexts/I18nContext.jsx';
import { ConfigProvider } from '@/contexts/ConfigContext.jsx';
import { ThemeProvider } from '@/contexts/ThemeContext.jsx';
import { AuthProvider } from '@/contexts/AuthContext.jsx';
import { FavoritesProvider } from '@/contexts/FavoritesContext.jsx';
import { ToastProvider } from '@/contexts/ToastContext.jsx';
import { ConfirmProvider } from '@/contexts/ConfirmContext.jsx';
import {
  isSupportedLanguage,
  getLanguageMeta,
  DEFAULT_LANGUAGE,
  preloadDictionaries,
} from '@marefiyaye/shared/i18n';

/* ── Fonts (self-hosted, no build-time network dependency) ────────────────── */

const plusJakarta = localFont({
  src: [
    { path: '../../public/fonts/PlusJakartaSans-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../../public/fonts/PlusJakartaSans-Medium.woff2', weight: '500', style: 'normal' },
    { path: '../../public/fonts/PlusJakartaSans-SemiBold.woff2', weight: '600', style: 'normal' },
    { path: '../../public/fonts/PlusJakartaSans-Bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const notoEthiopic = localFont({
  src: [
    { path: '../../public/fonts/NotoSansEthiopic-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../../public/fonts/NotoSansEthiopic-Bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-noto-ethiopic',
  display: 'swap',
});

const notoArabic = localFont({
  src: [
    { path: '../../public/fonts/NotoSansArabic-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../../public/fonts/NotoSansArabic-Bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-noto-arabic',
  display: 'swap',
});

/* ── Document metadata (branding-driven) ─────────────────────────────────── */

export const metadata = {
  title: `${branding.identity.name} (${branding.identity.nameAm}) — ${branding.identity.titleSuffix}`,
  description: branding.identity.description,
  icons: {
    icon: branding.icons.favicon,
  },
  openGraph: {
    title: `${branding.identity.name} (${branding.identity.nameAm})`,
    description: branding.identity.description,
    siteName: branding.identity.name,
    type: 'website',
    ...(branding.icons.ogImage ? { images: [{ url: branding.icons.ogImage }] } : {}),
  },
};

/* ── Cookie + preference resolvers ───────────────────────────────────────── */

async function resolveLang() {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get('mrf_lang')?.value;
  return isSupportedLanguage(cookieLang) ? cookieLang : DEFAULT_LANGUAGE;
}

async function resolveTheme() {
  const cookieStore = await cookies();
  const cookieTheme = cookieStore.get('mrf_theme')?.value;

  if (cookieTheme === 'dark' || cookieTheme === 'light' || cookieTheme === 'system') {
    if (cookieTheme === 'system') {
      const h = await headers();
      const colorScheme = h.get('sec-ch-prefers-color-scheme');
      if (colorScheme === 'dark') return 'dark';
      if (colorScheme === 'light') return 'light';
      return env.defaultTheme === 'dark' ? 'dark' : 'light';
    }
    return cookieTheme;
  }

  return env.defaultTheme === 'dark' ? 'dark' : 'light';
}

async function fetchInitialConfig() {
  try {
    const res = await fetch(`${env.apiBaseUrl}/config/public`, { cache: 'no-store' });
    if (!res.ok) return {};
    const parsed = await res.json();
    return parsed?.data?.settings || {};
  } catch {
    return {};
  }
}

/**
 * Preloads the user's favorite listing IDs server-side so PropertyCard
 * shows the correct heart state on first paint (no client-side flash).
 *
 * @returns {Promise<string[]>}
 */
async function fetchFavoriteIds() {
  try {
    const { user } = await getCurrentUser();
    if (!user) return [];
    const { data } = await serverFetch('/me/favorites/ids');
    return Array.isArray(data?.ids) ? data.ids : [];
  } catch {
    return [];
  }
}

/* ── Theme token injection ───────────────────────────────────────────────── */

function buildThemeStyle(settings) {
  const declarations = [];
  const push = (cssVar, value) => {
    if (value) declarations.push(`${cssVar}: ${value};`);
  };

  push('--color-brand-500', settings['theme.primary_color']);
  push('--color-brand-600', settings['theme.primary_hover_color']);
  push('--color-primary-contrast', settings['theme.primary_contrast_color']);
  push('--color-bg', settings['theme.dark_bg_color']);
  push('--radius-sm', settings['theme.radius_sm']);
  push('--radius-md', settings['theme.radius_md']);
  push('--radius-lg', settings['theme.radius_lg']);

  if (declarations.length === 0) return null;

  return `
    :root { ${declarations.join(' ')} }
    .dark { ${settings['theme.dark_bg_color'] ? `--color-bg: ${settings['theme.dark_bg_color']};` : ''} }
  `;
}

/* ── Root layout ─────────────────────────────────────────────────────────── */

export default async function RootLayout({ children }) {
  await preloadDictionaries().catch((err) => {
    console.warn('[root-layout] i18n preload failed', err);
  });

  const [lang, theme, userResult, settings, favoriteIds] = await Promise.all([
    resolveLang(),
    resolveTheme(),
    getCurrentUser(),
    fetchInitialConfig(),
    fetchFavoriteIds(),
  ]);

  const { user, impersonatedBy } = userResult;
  const meta = getLanguageMeta(lang);
  const themeStyle = buildThemeStyle(settings);

  const htmlClass = [
    plusJakarta.variable,
    notoEthiopic.variable,
    notoArabic.variable,
    theme === 'dark' ? 'dark' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <html
      lang={lang}
      dir={meta.dir}
      className={htmlClass}
      data-theme={theme}
      style={{ colorScheme: theme }}
      suppressHydrationWarning
    >
      <head>
        {themeStyle && <style dangerouslySetInnerHTML={{ __html: themeStyle }} />}
      </head>
      <body
        className="font-sans bg-bg text-fg antialiased min-h-screen flex flex-col"
        suppressHydrationWarning
      >
        <ConfigProvider initialSettings={settings}>
          <ThemeProvider initialTheme={theme}>
            <I18nProvider initialLang={lang}>
              <AuthProvider initialUser={user} initialImpersonatedBy={impersonatedBy}>
                <ToastProvider>
                  <FavoritesProvider initialIds={favoriteIds}>
                    <ConfirmProvider>{children}</ConfirmProvider>
                  </FavoritesProvider>
                </ToastProvider>
              </AuthProvider>
            </I18nProvider>
          </ThemeProvider>
        </ConfigProvider>
      </body>
    </html>
  );
}