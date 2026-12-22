/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — AdminActionButton
 * Path: apps/web/src/components/admin/AdminActionButton.jsx
 *
 * Purpose:
 *   Consistent action button for admin list rows and detail-page action
 *   groups. Enforces the 44px mobile touch target, semantic variants,
 *   icon sizing, loading state, and disabled state across every admin
 *   page — one primitive, one look.
 *
 * Variants (all map to semantic tokens — never raw colors):
 *   - default   — border + surface (secondary actions: view, edit, cancel)
 *   - primary   — brand (approve, save, verify)
 *   - warning   — warning (force logout, suspend)
 *   - danger    — danger (delete, reject)
 *   - purple    — accent (impersonate — matches the purple banner color)
 *   - success   — success (reactivate — matches the green tint)
 *
 * Sizes:
 *   - sm  — compact list-row size (min-h 40 on mobile, 44 meets tap target)
 *   - md  — default (min-h 44)
 *
 * Loading:
 *   - Passing `busy` swaps the left icon for a spinner and disables clicks
 *     without the caller needing to orchestrate disabled state manually.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils.js';

const VARIANT_CLASSES = {
  default:
    'border border-border bg-bg text-fg hover:bg-neutral-100 dark:hover:bg-neutral-800',
  primary:
    'border border-transparent bg-brand-500 text-white hover:bg-brand-600',
  success:
    'border border-transparent bg-success text-[rgb(var(--color-primary-contrast))] hover:opacity-90',
  warning:
    'border border-transparent bg-warning text-[rgb(var(--color-primary-contrast))] hover:opacity-90',
  danger:
    'border border-transparent bg-danger text-[rgb(var(--color-primary-contrast))] hover:opacity-90',
  purple:
    'border border-transparent bg-purple-600 text-white hover:bg-purple-700',
};

export default function AdminActionButton({
  variant = 'default',
  size = 'sm',
  busy = false,
  disabled = false,
  icon: Icon = null,
  children,
  className,
  type = 'button',
  ...rest
}) {
  const isDisabled = disabled || busy;
  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={busy || undefined}
      className={cn(
        /* Base — min-height 44 on mobile ensures tap-target safety */
        'inline-flex items-center justify-center gap-1.5',
        'rounded-md font-bold text-xs transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
        /* Size — always ≥ 44 on mobile to satisfy tap target */
        size === 'sm' ? 'px-3 min-h-[44px] sm:min-h-[38px]' : 'px-4 min-h-[44px]',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.default,
        className
      )}
      {...rest}
    >
      {busy ? (
        <Loader2 className={cn('animate-spin', iconSize)} aria-hidden="true" />
      ) : Icon ? (
        <Icon className={iconSize} aria-hidden="true" />
      ) : null}
      {children}
    </button>
  );
}