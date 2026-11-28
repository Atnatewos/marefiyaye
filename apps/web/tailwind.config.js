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
 *   The `rgb(var(--color-*) / <alpha-value>)` pattern is the correct way to
 *   support Tailwind's alpha modifiers (e.g. `bg-brand-500/50`).
 *
 *   Every color maps to a token in tokens.css. Add a new token → map it
 *   here → use the utility. No component ever hardcodes a color value.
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
        /* ── Brand (full 50–900 scale) ── */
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

        /* ── Neutral scale ── */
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

          /* ── Status colors (background + foreground pairs) ── */
        favorite: {
          DEFAULT: 'rgb(var(--color-favorite) / <alpha-value>)',
        },

        /* ── Semantic surface colors ── */
        bg:          'rgb(var(--color-bg)          / <alpha-value>)',
        fg:          'rgb(var(--color-fg)          / <alpha-value>)',
        muted:       'rgb(var(--color-muted)       / <alpha-value>)',
        border:      'rgb(var(--color-border)      / <alpha-value>)',
        ring:        'rgb(var(--color-ring)        / <alpha-value>)',
        overlay:     'rgb(var(--color-overlay)     / <alpha-value>)',
        placeholder: 'rgb(var(--color-placeholder) / <alpha-value>)',

        /* ── Status colors (background + foreground pairs) ── */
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