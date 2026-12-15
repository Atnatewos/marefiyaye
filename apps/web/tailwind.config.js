/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Tailwind Configuration
 * Path: apps/web/tailwind.config.js
 *
 * Purpose:
 *   Wires Tailwind utilities to design tokens declared in tokens.css.
 *   Every color uses `<alpha-value>` so opacity modifiers compile correctly
 *   (bg-bg/95, text-fg/70, border-border/50, etc.).
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',

  content: [
    './src/app/**/*.{js,jsx,mdx}',
    './src/components/**/*.{js,jsx,mdx}',
    './src/contexts/**/*.{js,jsx,mdx}',
    './src/hooks/**/*.{js,jsx,mdx}',
  ],

  theme: {
    extend: {
      colors: {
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

        favorite: {
          DEFAULT: 'rgb(var(--color-favorite)      / <alpha-value>)',
          dark:    'rgb(var(--color-favorite-dark) / <alpha-value>)',
        },

        bg:          'rgb(var(--color-bg)          / <alpha-value>)',
        fg:          'rgb(var(--color-fg)          / <alpha-value>)',
        muted:       'rgb(var(--color-muted)       / <alpha-value>)',
        border:      'rgb(var(--color-border)      / <alpha-value>)',
        ring:        'rgb(var(--color-ring)        / <alpha-value>)',
        overlay:     'rgb(var(--color-overlay)     / <alpha-value>)',
        placeholder: 'rgb(var(--color-placeholder) / <alpha-value>)',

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

      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
      },

      boxShadow: {
        card:   'var(--shadow-card)',
        search: 'var(--shadow-search)',
        modal:  'var(--shadow-modal)',
      },

      transitionTimingFunction: {
        out: 'var(--ease-out)',
      },

      fontFamily: {
        sans:     'var(--font-sans)',
        ethiopic: 'var(--font-ethiopic)',
        arabic:   'var(--font-arabic)',
      },
    },
  },

  plugins: [],
};