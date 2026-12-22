/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — AdminSection
 * Path: apps/web/src/components/admin/AdminSection.jsx
 *
 * Purpose:
 *   Consistent section card for admin detail / edit pages. Every "Profile",
 *   "Stats", "Actions", "Images" block uses this so spacing, borders,
 *   headers, and icons look identical across every admin page.
 *
 * Design:
 *   - rounded-[var(--radius-md)] + border + bg-bg + p-4 sm:p-5
 *   - Optional icon in header (lucide component) — rendered in a brand-tinted
 *     tile, 36×36, aligned with the heading baseline
 *   - Optional action slot in header right (e.g. a "Save" button, an "Add"
 *     button)
 *   - Optional description below the heading (small muted text)
 *   - Children render with consistent vertical rhythm (space-y-4)
 *
 * Why this exists:
 *   Detail pages repeated the same section chrome 6-8 times each. This
 *   primitive collapses it to a 3-line usage and makes the visual language
 *   guaranteed consistent — a future restyle is one file.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { cn } from '@/lib/utils.js';

/**
 * @param {object} props
 * @param {string} props.title                 — translated section heading
 * @param {string} [props.description]         — optional subtitle
 * @param {React.ComponentType} [props.icon]   — lucide icon (rendered in a tile)
 * @param {React.ReactNode} [props.action]     — optional header-right slot
 * @param {boolean} [props.danger]             — red-tinted section (destructive groups)
 * @param {string} [props.className]
 * @param {React.ReactNode} props.children
 */
export default function AdminSection({
  title,
  description = null,
  icon: Icon = null,
  action = null,
  danger = false,
  className,
  children,
}) {
  return (
    <section
      className={cn(
        'rounded-[var(--radius-md)] border bg-bg',
        danger ? 'border-danger/40' : 'border-border',
        'p-4 sm:p-5',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-start gap-3 min-w-0">
          {Icon && (
            <div
              className={cn(
                'w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5',
                danger
                  ? 'bg-danger-bg text-danger-fg'
                  : 'bg-brand-500/10 text-brand-600 dark:text-brand-400'
              )}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-fg">
              {title}
            </h2>
            {description && (
              <p className="text-xs text-muted mt-1 leading-relaxed">
                {description}
              </p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      {/* Body */}
      <div className="space-y-4">{children}</div>
    </section>
  );
}