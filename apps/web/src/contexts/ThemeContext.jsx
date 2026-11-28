/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Theme Context
 * Path: apps/web/src/contexts/ThemeContext.jsx
 *
 * Purpose:
 *   Centralized three-state theme provider:
 *     - 'light'  : light mode
 *     - 'dark'   : dark mode
 *     - 'system' : follows prefers-color-scheme
 *
 *   Persistence:
 *     Cookie `mrf_theme` (1 year, sameSite=lax). Cookie is chosen over
 *     localStorage because it can be read server-side, eliminating the
 *     flash-of-wrong-theme (FOUC) on first paint.
 *
 *   Server integration:
 *     The root layout reads `mrf_theme` from the request cookies, resolves
 *     it against the system preference (via header `Sec-CH-Prefers-Color-Scheme`
 *     when available, defaulting to light), and sets the `.dark` class on
 *     <html> before hydration. This provider then takes over client-side.
 *
 *   API:
 *     const { theme, resolvedTheme, setTheme, toggleTheme, isDark } = useTheme();
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const COOKIE_NAME = 'mrf_theme';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

const ThemeContext = createContext(null);

/* ── Helpers ─────────────────────────────────────────────────────────────── */

/**
 * Reads the theme cookie from `document.cookie`.
 * Returns null during SSR.
 *
 * @returns {string|null}
 */
function readThemeCookie() {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_NAME}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Persists the theme preference to a long-lived cookie.
 *
 * @param {string} theme
 */
function writeThemeCookie(theme) {
  if (typeof document === 'undefined') return;
  document.cookie = `${COOKIE_NAME}=${theme}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
}

/**
 * Resolves 'system' into 'light' or 'dark' using the OS preference.
 *
 * @param {string} pref
 * @returns {'light'|'dark'}
 */
function resolveTheme(pref) {
  if (typeof window === 'undefined') return 'light';
  if (pref === 'light' || pref === 'dark') return pref;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Applies the resolved theme to <html>.
 *
 * @param {'light'|'dark'} resolved
 */
function applyThemeToDom(resolved) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (resolved === 'dark') {
    root.classList.add('dark');
    root.setAttribute('data-theme', 'dark');
  } else {
    root.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
  }
  root.style.colorScheme = resolved;
}

/* ── Provider ────────────────────────────────────────────────────────────── */

/**
 * @param {object} props
 * @param {string} props.initialTheme - server-resolved theme from cookie
 * @param {React.ReactNode} props.children
 */
export function ThemeProvider({ initialTheme = 'light', children }) {
  const [theme, setThemeState] = useState(initialTheme);
  const [systemTheme, setSystemTheme] = useState('light');

  /* Resolve the system preference once on mount */
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemTheme(media.matches ? 'dark' : 'light');

    const onChange = (e) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme = theme === 'system' ? systemTheme : theme;

  /* Apply to <html> whenever the resolved theme changes */
  useEffect(() => {
    applyThemeToDom(resolvedTheme);
  }, [resolvedTheme]);

  const setTheme = useCallback((next) => {
    if (next !== 'light' && next !== 'dark' && next !== 'system') return;
    setThemeState(next);
    writeThemeCookie(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const currentResolved = resolveTheme(prev);
      const next = currentResolved === 'dark' ? 'light' : 'dark';
      writeThemeCookie(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
      isDark: resolvedTheme === 'dark',
    }),
    [theme, resolvedTheme, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/* ── Hook ────────────────────────────────────────────────────────────────── */

/**
 * Access the theme context.
 * Throws if called outside <ThemeProvider>.
 *
 * @returns {{
 *   theme: 'light'|'dark'|'system',
 *   resolvedTheme: 'light'|'dark',
 *   setTheme: (next: 'light'|'dark'|'system') => void,
 *   toggleTheme: () => void,
 *   isDark: boolean,
 * }}
 */
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within <ThemeProvider>');
  return ctx;
}

export default ThemeContext;