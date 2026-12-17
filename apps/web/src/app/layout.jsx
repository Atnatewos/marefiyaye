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
 *           AuthProvider
 *             ToastProvider
 *               FavoritesProvider
 *                 LocationProvider  ← caches the location tree once per session
 *                   ConfirmProvider
 *                     children
 *
 *   `LocationProvider` is mounted above `ConfirmProvider` because the search
 *   pill (which uses the location cascade) can render anywhere under `(main)`,
 *   and confirm modals may chain into forms that pick locations.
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
import { LocationProvider } from '@/contexts/LocationContext.jsx';
import { ToastProvider } from '@/contexts/ToastContext.jsx';
import { ConfirmProvider } from '@/contexts/ConfirmContext.jsx';
import {
  isSupportedLanguage,
  getLanguageMeta,
  DEFAULT_LANGUAGE,
  preloadDictionaries,
} from '@marefiyaye/shared/i18n';

/* ── Fonts ───────────────────────────────────────────────────────────────── */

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

/* ── Metadata ────────────────────────────────────────────────────────────── */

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

function hexToRgbTriplet(hex) {
  if (typeof hex !== 'string') return null;
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim());
  if (!m) return null;
  return `${parseInt(m[1], 16)} ${parseInt(m[2], 16)} ${parseInt(m[3], 16)}`;
}

function buildThemeStyle(settings) {
  const lightDeclarations = [];
  const darkDeclarations = [];

  const primary = hexToRgbTriplet(settings['theme.primary_color']);
  const hover = hexToRgbTriplet(settings['theme.primary_hover_color']);
  const contrast = hexToRgbTriplet(settings['theme.primary_contrast_color']);
  const darkBg = hexToRgbTriplet(settings['theme.dark_bg_color']);

  if (primary) lightDeclarations.push(`--color-brand-500: ${primary};`);
  if (hover) lightDeclarations.push(`--color-brand-600: ${hover};`);
  if (contrast) lightDeclarations.push(`--color-primary-contrast: ${contrast};`);
  if (settings['theme.radius_sm']) lightDeclarations.push(`--radius-sm: ${settings['theme.radius_sm']};`);
  if (settings['theme.radius_md']) lightDeclarations.push(`--radius-md: ${settings['theme.radius_md']};`);
  if (settings['theme.radius_lg']) lightDeclarations.push(`--radius-lg: ${settings['theme.radius_lg']};`);

  /* Dark-mode background override only applies inside `.dark` */
  if (darkBg) darkDeclarations.push(`--color-bg: ${darkBg};`);

  const parts = [];
  if (lightDeclarations.length > 0) parts.push(`:root { ${lightDeclarations.join(' ')} }`);
  if (darkDeclarations.length > 0) parts.push(`.dark { ${darkDeclarations.join(' ')} }`);

  return parts.length > 0 ? parts.join('\n') : null;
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
                    <LocationProvider>
                      <ConfirmProvider>{children}</ConfirmProvider>
                    </LocationProvider>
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