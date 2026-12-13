// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — Tailwind Configuration
//  * Path: apps/web/tailwind.config.js
//  *
//  * Purpose:
//  *   Wires Tailwind utilities to design tokens declared in
//  *   `src/styles/tokens.css`. No hardcoded colors, radii, shadows or fonts
//  *   appear here — everything resolves through CSS custom properties so the
//  *   admin panel can re-theme the entire site at runtime.
//  *
//  *   IMPORTANT: Semantic colors (`bg`, `fg`, `border`, etc.) do NOT use the
//  *   `<alpha-value>` placeholder. Tailwind's `bg-bg` utility collides with
//  *   the `bg` color name, and the `<alpha-value>` substitution silently
//  *   fails for these names in v3 — rendering as transparent.
//  *
//  *   For alpha support (e.g., `bg-brand-500/50`), use the brand/neutral
//  *   scales — those DO use `<alpha-value>` and work correctly.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// /** @type {import('tailwindcss').Config} */
// module.exports = {
//   darkMode: 'class',

//   content: [
//     './src/app/**/*.{js,jsx,mdx}',
//     './src/components/**/*.{js,jsx,mdx}',
//     './src/contexts/**/*.{js,jsx,mdx}',
//   ],

//   theme: {
//     extend: {
//       colors: {
//         /* ── Brand (full 50–900 scale, alpha-aware) ── */
//         brand: {
//           50:  'rgb(var(--color-brand-50)  / <alpha-value>)',
//           100: 'rgb(var(--color-brand-100) / <alpha-value>)',
//           200: 'rgb(var(--color-brand-200) / <alpha-value>)',
//           300: 'rgb(var(--color-brand-300) / <alpha-value>)',
//           400: 'rgb(var(--color-brand-400) / <alpha-value>)',
//           500: 'rgb(var(--color-brand-500) / <alpha-value>)',
//           600: 'rgb(var(--color-brand-600) / <alpha-value>)',
//           700: 'rgb(var(--color-brand-700) / <alpha-value>)',
//           800: 'rgb(var(--color-brand-800) / <alpha-value>)',
//           900: 'rgb(var(--color-brand-900) / <alpha-value>)',
//         },

//         /* ── Neutral scale (alpha-aware) ── */
//         neutral: {
//           50:  'rgb(var(--color-neutral-50)  / <alpha-value>)',
//           100: 'rgb(var(--color-neutral-100) / <alpha-value>)',
//           200: 'rgb(var(--color-neutral-200) / <alpha-value>)',
//           300: 'rgb(var(--color-neutral-300) / <alpha-value>)',
//           400: 'rgb(var(--color-neutral-400) / <alpha-value>)',
//           500: 'rgb(var(--color-neutral-500) / <alpha-value>)',
//           600: 'rgb(var(--color-neutral-600) / <alpha-value>)',
//           700: 'rgb(var(--color-neutral-700) / <alpha-value>)',
//           800: 'rgb(var(--color-neutral-800) / <alpha-value>)',
//           850: 'rgb(var(--color-neutral-850) / <alpha-value>)',
//           900: 'rgb(var(--color-neutral-900) / <alpha-value>)',
//           950: 'rgb(var(--color-neutral-950) / <alpha-value>)',
//         },

//         /* ── Favorite heart (Airbnb red, alpha-aware) ── */
//         favorite: {
//           DEFAULT: 'rgb(var(--color-favorite)      / <alpha-value>)',
//           dark:    'rgb(var(--color-favorite-dark) / <alpha-value>)',
//         },

//         /* ── Semantic surface colors (NO alpha — avoids collision) ── */
//         bg:          'rgb(var(--color-bg))',
//         fg:          'rgb(var(--color-fg))',
//         muted:       'rgb(var(--color-muted))',
//         border:      'rgb(var(--color-border))',
//         ring:        'rgb(var(--color-ring))',
//         overlay:     'rgb(var(--color-overlay))',
//         placeholder: 'rgb(var(--color-placeholder))',

//         /* ── Status colors (NO alpha for bg/fg, alpha for DEFAULT) ── */
//         success: {
//           DEFAULT: 'rgb(var(--color-success)    / <alpha-value>)',
//           bg:      'rgb(var(--color-success-bg))',
//           fg:      'rgb(var(--color-success-fg))',
//         },
//         warning: {
//           DEFAULT: 'rgb(var(--color-warning)    / <alpha-value>)',
//           bg:      'rgb(var(--color-warning-bg))',
//           fg:      'rgb(var(--color-warning-fg))',
//         },
//         danger: {
//           DEFAULT: 'rgb(var(--color-danger)     / <alpha-value>)',
//           bg:      'rgb(var(--color-danger-bg))',
//           fg:      'rgb(var(--color-danger-fg))',
//         },
//         info: {
//           DEFAULT: 'rgb(var(--color-info)       / <alpha-value>)',
//           bg:      'rgb(var(--color-info-bg))',
//           fg:      'rgb(var(--color-info-fg))',
//         },
//       },

//       /* ── Radii ── */
//       borderRadius: {
//         sm: 'var(--radius-sm)',
//         md: 'var(--radius-md)',
//         lg: 'var(--radius-lg)',
//       },

//       /* ── Shadows ── */
//       boxShadow: {
//         card:   'var(--shadow-card)',
//         search: 'var(--shadow-search)',
//         modal:  'var(--shadow-modal)',
//       },

//       /* ── Motion ── */
//       transitionTimingFunction: {
//         out: 'var(--ease-out)',
//       },

//       /* ── Fonts ── */
//       fontFamily: {
//         sans:     'var(--font-sans)',
//         ethiopic: 'var(--font-ethiopic)',
//         arabic:   'var(--font-arabic)',
//       },
//     },
//   },

//   plugins: [],
// };





































/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Tailwind Configuration
 * Path: apps/web/tailwind.config.js
 *
 * Purpose:
 *   Wires Tailwind utilities to design tokens declared in
 *   `src/styles/tokens.css`. No hardcoded colors, radii, shadows or fonts
 *   appear here — everything resolves through CSS custom properties so the
 *   admin panel can re-theme the entire site at runtime.
 *
 *   IMPORTANT: Semantic colors (`surface`, `content`, `border`, etc.) use
 *   the `<alpha-value>` placeholder. We renamed `bg` to `surface` and `fg`
 *   to `content` to prevent collisions with Tailwind's `bg-*` and `text-*`
 *   utility prefixes, which silently fail in Tailwind v3.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',

  content: [
    './src/app/**/*.{js,jsx,mdx}',
    './src/components/**/*.{js,jsx,mdx}',
    './src/contexts/**/*.{js,jsx,mdx}',
  ],

  theme: {
    extend: {
      colors: {
        /* ── Brand (full 50–900 scale, alpha-aware) ── */
        brand: {
          50:  'rgb(var(--color-brand-50)  / <alpha-value>)',
          100: 'rgb(var(--color-brand-100) / <alpha-value>)',
          200: 'rgb(var(--color-brand-200) / <alpha-value>)',
          300: 'rgb(var(--color-brand-300) / <alpha-value>)',
          400: 'rgb(var(--color-brand-400) / <alpha-value>)',
          500: 'rgb(var(--color-brand-500) / <alpha-value>)',
          600: 'rgb(var(--color-brand-600) / <alpha-value>)',
          700: 'rgb(var(--color-brand-700) / <alpha-value>)',
          800: 'rgb(var(--color-brand-800) / <alpha-value>)',
          900: 'rgb(var(--color-brand-900) / <alpha-value>)',
        },

        /* ── Neutral scale (alpha-aware) ── */
        neutral: {
          50:  'rgb(var(--color-neutral-50)  / <alpha-value>)',
          100: 'rgb(var(--color-neutral-100) / <alpha-value>)',
          200: 'rgb(var(--color-neutral-200) / <alpha-value>)',
          300: 'rgb(var(--color-neutral-300) / <alpha-value>)',
          400: 'rgb(var(--color-neutral-400) / <alpha-value>)',
          500: 'rgb(var(--color-neutral-500) / <alpha-value>)',
          600: 'rgb(var(--color-neutral-600) / <alpha-value>)',
          700: 'rgb(var(--color-neutral-700) / <alpha-value>)',
          800: 'rgb(var(--color-neutral-800) / <alpha-value>)',
          850: 'rgb(var(--color-neutral-850) / <alpha-value>)',
          900: 'rgb(var(--color-neutral-900) / <alpha-value>)',
          950: 'rgb(var(--color-neutral-950) / <alpha-value>)',
        },

        /* ── Favorite heart (Airbnb red, alpha-aware) ── */
        favorite: {
          DEFAULT: 'rgb(var(--color-favorite)      / <alpha-value>)',
          dark:    'rgb(var(--color-favorite-dark) / <alpha-value>)',
        },

        /* ── Semantic surface colors (Renamed to fix collision) ── */
        surface:     'rgb(var(--color-bg)          / <alpha-value>)',
        content:     'rgb(var(--color-fg)          / <alpha-value>)',
        muted:       'rgb(var(--color-muted)       / <alpha-value>)',
        border:      'rgb(var(--color-border)      / <alpha-value>)',
        ring:        'rgb(var(--color-ring)        / <alpha-value>)',
        overlay:     'rgb(var(--color-overlay)     / <alpha-value>)',
        placeholder: 'rgb(var(--color-placeholder) / <alpha-value>)',

        /* ── Status colors ── */
        success: {
          DEFAULT: 'rgb(var(--color-success)    / <alpha-value>)',
          bg:      'rgb(var(--color-success-bg) / <alpha-value>)',
          fg:      'rgb(var(--color-success-fg) / <alpha-value>)',
        },
        warning: {
          DEFAULT: 'rgb(var(--color-warning)    / <alpha-value>)',
          bg:      'rgb(var(--color-warning-bg) / <alpha-value>)',
          fg:      'rgb(var(--color-warning-fg) / <alpha-value>)',
        },
        danger: {
          DEFAULT: 'rgb(var(--color-danger)     / <alpha-value>)',
          bg:      'rgb(var(--color-danger-bg)  / <alpha-value>)',
          fg:      'rgb(var(--color-danger-fg)  / <alpha-value>)',
        },
        info: {
          DEFAULT: 'rgb(var(--color-info)       / <alpha-value>)',
          bg:      'rgb(var(--color-info-bg)    / <alpha-value>)',
          fg:      'rgb(var(--color-info-fg)    / <alpha-value>)',
        },
      },

      /* ── Radii ── */
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
      },

      /* ── Shadows ── */
      boxShadow: {
        card:   'var(--shadow-card)',
        search: 'var(--shadow-search)',
        modal:  'var(--shadow-modal)',
      },

      /* ── Motion ── */
      transitionTimingFunction: {
        out: 'var(--ease-out)',
      },

      /* ── Fonts ── */
      fontFamily: {
        sans:     'var(--font-sans)',
        ethiopic: 'var(--font-ethiopic)',
        arabic:   'var(--font-arabic)',
      },
    },
  },

  plugins: [],
};