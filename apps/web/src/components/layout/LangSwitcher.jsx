// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — Language Switcher (Dropdown)
//  * Path: apps/web/src/components/layout/LangSwitcher.jsx
//  *
//  * Purpose:
//  *   Dropdown trigger that shows the current language. Click opens a menu
//  *   listing every supported language with a checkmark on the active one.
//  *
//  *   Behavior:
//  *     - Click trigger → menu opens
//  *     - Click outside or press Esc → menu closes
//  *     - Click a language → switches language + closes menu
//  *     - Arrow keys navigate, Enter/Space selects, Esc closes
//  *
//  *   Accessibility:
//  *     - Trigger: aria-haspopup="menu", aria-expanded, aria-label
//  *     - Menu: role="menu", role="menuitemradio" per item, aria-checked
//  *     - Focus returns to trigger on close
//  *
//  *   Config-driven:
//  *     Reads `availableLangs` from I18nContext (which reads listLanguages()).
//  *     Adding a language to the i18n registry makes it appear here with
//  *     zero changes to this file.
//  *
//  *   Feature-flag aware:
//  *     Renders nothing if `features.languageSwitcherEnabled` is false.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// 'use client';

// import { useCallback, useEffect, useRef, useState } from 'react';
// import { Globe, ChevronDown, Check } from 'lucide-react';
// import { useI18n } from '../../hooks/useI18n.js';
// import { useConfig } from '../../hooks/useConfig.js';
// import { cn } from '../../lib/utils.js';

// export default function LangSwitcher() {
//   const { lang, setLang, availableLangs } = useI18n();
//   const { features } = useConfig();

//   const [open, setOpen] = useState(false);
//   const [focusIndex, setFocusIndex] = useState(-1);
//   const containerRef = useRef(null);
//   const triggerRef = useRef(null);
//   const itemRefs = useRef([]);

//   /* ── Resolve the active language metadata ─────────────────────────────── */

//   const activeLang = availableLangs.find((l) => l.code === lang) || availableLangs[0];

//   /**
//    * Compact label for the trigger:
//    *   - Amharic → 'አማ'
//    *   - Others  → uppercase code (EN, TI, OM)
//    */
//   const triggerLabel = lang === 'am' ? 'አማ' : (activeLang?.code || 'en').toUpperCase();

//   /* ── Close on outside click ───────────────────────────────────────────── */

//   useEffect(() => {
//     if (!open) return;
//     const onClick = (e) => {
//       if (containerRef.current && !containerRef.current.contains(e.target)) {
//         setOpen(false);
//       }
//     };
//     document.addEventListener('mousedown', onClick);
//     return () => document.removeEventListener('mousedown', onClick);
//   }, [open]);

//   /* ── Keyboard navigation ──────────────────────────────────────────────── */

//   const handleTriggerKeyDown = (e) => {
//     if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
//       e.preventDefault();
//       setOpen(true);
//       /* Focus the active item by default */
//       const idx = availableLangs.findIndex((l) => l.code === lang);
//       setFocusIndex(idx >= 0 ? idx : 0);
//     }
//   };

//   const handleMenuKeyDown = (e) => {
//     if (e.key === 'Escape') {
//       e.preventDefault();
//       setOpen(false);
//       triggerRef.current?.focus();
//       return;
//     }
//     if (e.key === 'ArrowDown') {
//       e.preventDefault();
//       setFocusIndex((i) => Math.min(i + 1, availableLangs.length - 1));
//       return;
//     }
//     if (e.key === 'ArrowUp') {
//       e.preventDefault();
//       setFocusIndex((i) => Math.max(i - 1, 0));
//       return;
//     }
//     if (e.key === 'Home') {
//       e.preventDefault();
//       setFocusIndex(0);
//       return;
//     }
//     if (e.key === 'End') {
//       e.preventDefault();
//       setFocusIndex(availableLangs.length - 1);
//       return;
//     }
//     if (e.key === 'Enter' || e.key === ' ') {
//       e.preventDefault();
//       const target = availableLangs[focusIndex];
//       if (target) {
//         setLang(target.code);
//         setOpen(false);
//         triggerRef.current?.focus();
//       }
//     }
//   };

//   /* Move DOM focus to the highlighted item when arrow keys change it */
//   useEffect(() => {
//     if (!open) return;
//     const el = itemRefs.current[focusIndex];
//     if (el) el.focus();
//   }, [focusIndex, open]);

//   const selectLang = useCallback(
//     (code) => {
//       setLang(code);
//       setOpen(false);
//       triggerRef.current?.focus();
//     },
//     [setLang]
//   );

//   if (!features.languageSwitcherEnabled) return null;

//   return (
//     <div ref={containerRef} className="relative">
//       {/* ── Trigger ── */}
//       <button
//         ref={triggerRef}
//         type="button"
//         onClick={() => setOpen((v) => !v)}
//         onKeyDown={handleTriggerKeyDown}
//         aria-haspopup="menu"
//         aria-expanded={open}
//         aria-label="Change language"
//         className={cn(
//           'flex items-center gap-1.5 h-10 px-3 rounded-full border border-border bg-neutral-50 dark:bg-neutral-900 text-xs font-semibold transition-colors',
//           'hover:bg-neutral-100 dark:hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40'
//         )}
//       >
//         <Globe className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
//         <span className="text-fg">{triggerLabel}</span>
//         <ChevronDown
//           className={cn(
//             'w-3.5 h-3.5 text-muted transition-transform',
//             open && 'rotate-180'
//           )}
//           aria-hidden="true"
//         />
//       </button>

//       {/* ── Menu ── */}
//       {open && (
//         <ul
//           role="menu"
//           aria-label="Language"
//           onKeyDown={handleMenuKeyDown}
//           className={cn(
//             'absolute right-0 top-full mt-2 z-50 min-w-[200px] py-1.5 rounded-lg shadow-modal border border-border bg-bg',
//             'animate-scale-in origin-top-right'
//           )}
//         >
//           {availableLangs.map((l, idx) => {
//             const isActive = l.code === lang;
//             return (
//               <li key={l.code} role="none">
//                 <button
//                   ref={(el) => (itemRefs.current[idx] = el)}
//                   type="button"
//                   role="menuitemradio"
//                   aria-checked={isActive}
//                   onClick={() => selectLang(l.code)}
//                   onMouseEnter={() => setFocusIndex(idx)}
//                   className={cn(
//                     'w-full flex items-center justify-between gap-3 px-3 py-2 text-sm text-left transition-colors',
//                     isActive
//                       ? 'bg-brand-50 dark:bg-neutral-800 text-fg font-semibold'
//                       : 'text-fg hover:bg-neutral-100 dark:hover:bg-neutral-800'
//                   )}
//                 >
//                   <span className="flex items-center gap-2.5">
//                     <span className="w-7 text-[10px] font-bold uppercase tracking-wider text-muted">
//                       {l.code === 'am' ? 'አማ' : l.code.toUpperCase()}
//                     </span>
//                     <span>{l.nativeLabel || l.label}</span>
//                   </span>
//                   {isActive && (
//                     <Check className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
//                   )}
//                 </button>
//               </li>
//             );
//           })}
//         </ul>
//       )}
//     </div>
//   );
// }




























/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Language Switcher (Dropdown)
 * Path: apps/web/src/components/layout/LangSwitcher.jsx
 *
 * Background strategy: `bg-bg` + inline `backgroundColor` fallback so the
 * menu never renders transparent.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useI18n } from '../../hooks/useI18n.js';
import { useConfig } from '../../hooks/useConfig.js';
import { cn } from '../../lib/utils.js';

export default function LangSwitcher() {
  const { lang, setLang, availableLangs } = useI18n();
  const { features } = useConfig();

  const [open, setOpen] = useState(false);
  const [focusIndex, setFocusIndex] = useState(-1);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const itemRefs = useRef([]);

  const activeLang = availableLangs.find((l) => l.code === lang) || availableLangs[0];
  const triggerLabel = lang === 'am' ? 'አማ' : (activeLang?.code || 'en').toUpperCase();

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  const handleTriggerKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpen(true);
      const idx = availableLangs.findIndex((l) => l.code === lang);
      setFocusIndex(idx >= 0 ? idx : 0);
    }
  };

  const handleMenuKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusIndex((i) => Math.min(i + 1, availableLangs.length - 1));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusIndex((i) => Math.max(i - 1, 0));
      return;
    }
    if (e.key === 'Home') {
      e.preventDefault();
      setFocusIndex(0);
      return;
    }
    if (e.key === 'End') {
      e.preventDefault();
      setFocusIndex(availableLangs.length - 1);
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const target = availableLangs[focusIndex];
      if (target) {
        setLang(target.code);
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
  };

  useEffect(() => {
    if (!open) return;
    const el = itemRefs.current[focusIndex];
    if (el) el.focus();
  }, [focusIndex, open]);

  const selectLang = useCallback(
    (code) => {
      setLang(code);
      setOpen(false);
      triggerRef.current?.focus();
    },
    [setLang]
  );

  if (!features.languageSwitcherEnabled) return null;

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        onKeyDown={handleTriggerKeyDown}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Change language"
        className={cn(
          'flex items-center gap-1.5 h-10 px-3 rounded-full border border-border bg-neutral-50 dark:bg-neutral-900 text-xs font-semibold transition-colors',
          'hover:bg-neutral-100 dark:hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40'
        )}
      >
        <Globe className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
        <span className="text-fg">{triggerLabel}</span>
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 text-muted transition-transform',
            open && 'rotate-180'
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="menu"
          aria-label="Language"
          onKeyDown={handleMenuKeyDown}
          className={cn(
            'absolute right-0 top-full mt-2 z-50 min-w-[200px] py-1.5 rounded-lg shadow-modal border border-border bg-bg',
            'animate-scale-in origin-top-right'
          )}
          /* Brutal fallback: guarantees a solid background */
          style={{ backgroundColor: 'rgb(var(--color-bg, 255 255 255))' }}
        >
          {availableLangs.map((l, idx) => {
            const isActive = l.code === lang;
            return (
              <li key={l.code} role="none">
                <button
                  ref={(el) => (itemRefs.current[idx] = el)}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isActive}
                  onClick={() => selectLang(l.code)}
                  onMouseEnter={() => setFocusIndex(idx)}
                  className={cn(
                    'w-full flex items-center justify-between gap-3 px-3 py-2 text-sm text-left transition-colors',
                    isActive
                      ? 'bg-brand-50 dark:bg-neutral-800 text-fg font-semibold'
                      : 'text-fg hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="w-7 text-[10px] font-bold uppercase tracking-wider text-muted">
                      {l.code === 'am' ? 'አማ' : l.code.toUpperCase()}
                    </span>
                    <span>{l.nativeLabel || l.label}</span>
                  </span>
                  {isActive && (
                    <Check className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}