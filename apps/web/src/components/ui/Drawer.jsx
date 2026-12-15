/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Drawer
 * Path: apps/web/src/components/ui/Drawer.jsx
 *
 * Purpose:
 *   Slide-in side panel primitive. Portals to document.body so it escapes
 *   any ancestor stacking context, renders a dimmed backdrop, and traps
 *   focus while open.
 *
 *   The panel carries both the `bg-bg` utility and an inline `backgroundColor`
 *   bound to `--color-bg`, guaranteeing an opaque surface.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils.js';

const SIDE_CLASSES = {
  left: 'left-0 border-r',
  right: 'right-0 border-l',
};

const ANIMATION_CLASSES = {
  left: 'animate-slide-in-left',
  right: 'animate-slide-in-right',
};

export default function Drawer({
  open,
  onClose,
  title,
  description,
  side = 'right',
  width = 'w-80',
  children,
  footer = null,
  closeOnBackdrop = true,
}) {
  const panelRef = useRef(null);
  const previouslyFocusedRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const titleId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    previouslyFocusedRef.current = document.activeElement;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      const first = panelRef.current?.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      first?.focus();
    }, 30);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = originalOverflow;
      clearTimeout(focusTimer);
      previouslyFocusedRef.current?.focus?.();
    };
  }, [open, onClose]);

  const onPanelKeyDown = (event) => {
    if (event.key !== 'Tab' || !panelRef.current) return;

    const focusables = panelRef.current.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!mounted) return null;

  return createPortal(
    <div
      style={{ display: open ? 'flex' : 'none' }}
      className="fixed inset-0 z-[80]"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
    >
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={() => closeOnBackdrop && onClose?.()}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        onKeyDown={onPanelKeyDown}
        className={cn(
          'relative ml-auto flex flex-col',
          'bg-bg text-fg shadow-modal',
          'h-full max-h-screen overflow-hidden',
          'border-border',
          SIDE_CLASSES[side] || SIDE_CLASSES.right,
          ANIMATION_CLASSES[side] || ANIMATION_CLASSES.right,
          width
        )}
        style={{ backgroundColor: 'rgb(var(--color-bg))' }}
      >
        {(title || description) && (
          <div className="px-5 py-4 border-b border-border flex items-start justify-between gap-4 shrink-0">
            <div className="min-w-0">
              {title && (
                <h2 id={titleId} className="text-base font-bold truncate">
                  {title}
                </h2>
              )}
              {description && (
                <p className="text-sm text-muted mt-1">{description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-thin">
          {children}
        </div>

        {footer && (
          <div className="px-5 py-4 border-t border-border bg-neutral-50 dark:bg-neutral-900/40 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}