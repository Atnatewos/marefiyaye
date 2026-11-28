// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — Theme Toggle
//  * Path: apps/web/src/components/layout/ThemeToggle.jsx
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// 'use client';

// import { Moon, Sun } from 'lucide-react';
// import { useTheme } from '../../hooks/useTheme.js';
// import { Button } from '../ui';

// export default function ThemeToggle() {
//   const { isDark, toggleTheme, mounted } = useTheme();

//   /* Render nothing until mounted — prevents SSR/client icon mismatch */
//   if (!mounted) {
//     return (
//       <div
//         className="w-10 h-10 rounded-full"
//         aria-hidden="true"
//       />
//     );
//   }

//   return (
//     <Button
//       variant="ghost"
//       size="sm"
//       onClick={toggleTheme}
//       aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
//       className="w-10 h-10 p-0 rounded-full"
//     >
//       {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
//     </Button>
//   );
// }













/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Theme Toggle
 * Path: apps/web/src/components/layout/ThemeToggle.jsx
 *
 * Purpose:
 *   Cycles between light → dark → system on each click. Shows the icon for
 *   the *next* state (Moon = go dark, Sun = go light, Monitor = go system).
 *
 *   The toggle is fully hydration-safe because the underlying context uses
 *   the cookie-derived initial state, so the icon renders correctly on the
 *   very first paint.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme.js';
import { useI18n } from '../../hooks/useI18n.js';
import { Button } from '../ui';

export default function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { t } = useI18n();

  /**
   * Three-state cycle:
   *   light  → dark
   *   dark   → system
   *   system → light
   */
  const nextTheme =
    theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';

  /**
   * Icon reflects the current state, not the next one — users learn
   * faster when the icon shows what they're currently in.
   */
  const Icon = theme === 'system' ? Monitor : resolvedTheme === 'dark' ? Moon : Sun;

  const ariaLabel =
    theme === 'system'
      ? t('common.theme.system')
      : theme === 'dark'
        ? t('common.theme.dark')
        : t('common.theme.light');

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setTheme(nextTheme)}
      aria-label={ariaLabel}
      title={ariaLabel}
      className="w-10 h-10 p-0 rounded-full"
    >
      <Icon className="w-5 h-5" />
    </Button>
  );
}