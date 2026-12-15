/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Dropdown
 * Path: apps/web/src/components/ui/Dropdown.jsx
 *
 * Purpose:
 *   Accessible dropdown primitive. Renders a trigger button and a floating
 *   panel with a solid, token-driven background.
 *
 *   The panel carries both the `bg-bg` utility and an inline `backgroundColor`
 *   bound to `--color-bg`, guaranteeing opacity regardless of Tailwind's
 *   utility pipeline state.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils.js';

const ALIGN_CLASSES = {
  left: 'left-0',
  right: 'right-0',
};

export default function Dropdown({
  trigger,
  children,
  align = 'right',
  width = 'w-56',
  className = '',
  triggerClassName = '',
  closeOnSelect = true,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const menuId = useId();

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus?.();
  }, []);

  const toggle = useCallback(() => {
    if (disabled) return;
    setOpen((prev) => !prev);
  }, [disabled]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(event.target)) {
        close();
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown, { passive: true });

    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [open, close]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        close();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, close]);

  const onPanelClick = (event) => {
    if (!closeOnSelect) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest('[role="menuitem"], a, button')) {
      close();
    }
  };

  const onPanelKeyDown = (event) => {
    if (!panelRef.current) return;

    const focusables = panelRef.current.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (focusables.length === 0) return;

    const currentIndex = Array.from(focusables).indexOf(document.activeElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = focusables[(currentIndex + 1) % focusables.length];
      next?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prev =
        focusables[(currentIndex - 1 + focusables.length) % focusables.length];
      prev?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusables[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      focusables[focusables.length - 1]?.focus();
    }
  };

  return (
    <div className="relative inline-block" ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        className={cn(
          'inline-flex items-center justify-center',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          triggerClassName
        )}
      >
        {trigger}
      </button>

      {open && (
        <div
          ref={panelRef}
          id={menuId}
          role="menu"
          onKeyDown={onPanelKeyDown}
          onClick={onPanelClick}
          className={cn(
            'absolute mt-2 origin-top',
            'bg-bg text-fg border border-border rounded-md shadow-modal',
            'py-1 z-[60] animate-scale-in',
            ALIGN_CLASSES[align] || ALIGN_CLASSES.right,
            width,
            className
          )}
          style={{ backgroundColor: 'rgb(var(--color-bg))' }}
        >
          {children}
        </div>
      )}
    </div>
  );
}