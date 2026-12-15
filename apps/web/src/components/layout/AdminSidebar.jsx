// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — Admin Sidebar
//  * Path: apps/web/src/components/layout/AdminSidebar.jsx
//  *
//  * Purpose:
//  *   Fixed left navigation for the admin panel. Responsive:
//  *     - Desktop (lg+): sticky sidebar, w-64
//  *     - Mobile (< lg): slide-in drawer, triggered by the layout
//  *
//  * Props:
//  *   isOpen     (bool)   - whether the mobile drawer is open
//  *   onClose    (func)   - callback to close the mobile drawer
//  *   onNavigate (func)   - optional extra callback when a link is clicked
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// 'use client';

// import Link from 'next/link';
// import { usePathname } from 'next/navigation';
// import {
//   LayoutDashboard, Home, UserCheck, CreditCard, Calendar,
//   Users, Settings, Landmark, Megaphone, Radio, ScrollText, ChevronRight, X,
// } from 'lucide-react';
// import { useI18n } from '@/hooks/useI18n.js';
// import { cn } from '@/lib/utils.js';

// const NAV_SECTIONS = [
//   {
//     titleKey: 'admin.sidebar.overview',
//     items: [
//       { href: '/admin', icon: LayoutDashboard, labelKey: 'admin.sidebar.overview', exact: true },
//     ],
//   },
//   {
//     titleKey: 'admin.sidebar.listings',
//     items: [
//       { href: '/admin/listings', icon: Home, labelKey: 'admin.sidebar.listings' },
//       { href: '/admin/hosts', icon: UserCheck, labelKey: 'admin.sidebar.hosts' },
//       { href: '/admin/payments', icon: CreditCard, labelKey: 'admin.sidebar.payments' },
//       { href: '/admin/bookings', icon: Calendar, labelKey: 'admin.sidebar.bookings' },
//     ],
//   },
//   {
//     titleKey: 'admin.sidebar.users',
//     items: [
//       { href: '/admin/users', icon: Users, labelKey: 'admin.sidebar.users' },
//     ],
//   },
//   {
//     titleKey: 'admin.sidebar.settings',
//     items: [
//       { href: '/admin/settings', icon: Settings, labelKey: 'admin.sidebar.settings' },
//       { href: '/admin/bank-accounts', icon: Landmark, labelKey: 'admin.sidebar.bankAccounts' },
//       { href: '/admin/banners', icon: Megaphone, labelKey: 'admin.sidebar.banners' },
//       { href: '/admin/broadcast', icon: Radio, labelKey: 'admin.sidebar.broadcast' },
//     ],
//   },
//   {
//     titleKey: 'admin.sidebar.auditLog',
//     items: [
//       { href: '/admin/audit-log', icon: ScrollText, labelKey: 'admin.sidebar.auditLog' },
//     ],
//   },
// ];

// export default function AdminSidebar({ isOpen, onClose, onNavigate }) {
//   const pathname = usePathname();
//   const { t } = useI18n();

//   const isActive = (href, exact = false) => {
//     if (exact) return pathname === href;
//     return pathname === href || pathname?.startsWith(`${href}/`);
//   };

//   const handleLinkClick = () => {
//     if (onNavigate) onNavigate();
//     if (onClose) onClose();
//   };

//   const content = (
//     <nav aria-label="Admin navigation" className="p-4">
//       {NAV_SECTIONS.map((section, i) => (
//         <div key={i} className="mb-5 last:mb-0">
//           <p className="px-3 mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-muted">
//             {t(section.titleKey)}
//           </p>
//           <ul className="space-y-0.5">
//             {section.items.map((item) => {
//               const Icon = item.icon;
//               const active = isActive(item.href, item.exact);
//               return (
//                 <li key={item.href}>
//                   <Link
//                     href={item.href}
//                     onClick={handleLinkClick}
//                     className={cn(
//                       'flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-semibold transition-colors',
//                       active
//                         ? 'bg-brand-500 text-white'
//                         : 'text-fg hover:bg-neutral-100 dark:hover:bg-neutral-800'
//                     )}
//                   >
//                     <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
//                     <span className="truncate">{t(item.labelKey)}</span>
//                     {active && <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-70" />}
//                   </Link>
//                 </li>
//               );
//             })}
//           </ul>
//         </div>
//       ))}
//     </nav>
//   );

//   return (
//     <>
//       {/* Desktop sidebar */}
//       <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-border bg-bg sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto scrollbar-thin">
//         {content}
//       </aside>

//       {/* Mobile drawer */}
//       {isOpen && (
//         <>
//           <div
//             className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
//             onClick={onClose}
//             aria-hidden="true"
//           />
//           <aside className="lg:hidden fixed inset-y-0 left-0 z-50 w-72 bg-bg border-r border-border shadow-modal flex flex-col animate-slide-in-right">
//             <div className="p-4 border-b border-border flex items-center justify-between">
//               <span className="text-sm font-bold">Admin menu</span>
//               <button
//                 type="button"
//                 onClick={onClose}
//                 aria-label="Close admin menu"
//                 className="w-9 h-9 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center"
//               >
//                 <X className="w-5 h-5" />
//               </button>
//             </div>
//             <div className="flex-1 overflow-y-auto scrollbar-thin">{content}</div>
//           </aside>
//         </>
//       )}
//     </>
//   );
// }


















/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin Sidebar
 * Path: apps/web/src/components/layout/AdminSidebar.jsx
 *
 * Purpose:
 *   Fixed left navigation for the admin panel. Responsive:
 *     - Desktop (lg+): sticky sidebar, w-64
 *     - Mobile (< lg): slide-in drawer, triggered by the layout
 *
 *   Both the desktop sidebar and the mobile drawer carry an inline
 *   `backgroundColor` bound to `--color-bg`, guaranteeing an opaque surface
 *   regardless of any Tailwind utility pipeline state.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Home, UserCheck, CreditCard, Calendar,
  Users, Settings, Landmark, Megaphone, Radio, ScrollText, ChevronRight, X,
} from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { cn } from '@/lib/utils.js';

const NAV_SECTIONS = [
  {
    titleKey: 'admin.sidebar.overview',
    items: [
      { href: '/admin', icon: LayoutDashboard, labelKey: 'admin.sidebar.overview', exact: true },
    ],
  },
  {
    titleKey: 'admin.sidebar.listings',
    items: [
      { href: '/admin/listings', icon: Home, labelKey: 'admin.sidebar.listings' },
      { href: '/admin/hosts', icon: UserCheck, labelKey: 'admin.sidebar.hosts' },
      { href: '/admin/payments', icon: CreditCard, labelKey: 'admin.sidebar.payments' },
      { href: '/admin/bookings', icon: Calendar, labelKey: 'admin.sidebar.bookings' },
    ],
  },
  {
    titleKey: 'admin.sidebar.users',
    items: [
      { href: '/admin/users', icon: Users, labelKey: 'admin.sidebar.users' },
    ],
  },
  {
    titleKey: 'admin.sidebar.settings',
    items: [
      { href: '/admin/settings', icon: Settings, labelKey: 'admin.sidebar.settings' },
      { href: '/admin/bank-accounts', icon: Landmark, labelKey: 'admin.sidebar.bankAccounts' },
      { href: '/admin/banners', icon: Megaphone, labelKey: 'admin.sidebar.banners' },
      { href: '/admin/broadcast', icon: Radio, labelKey: 'admin.sidebar.broadcast' },
    ],
  },
  {
    titleKey: 'admin.sidebar.auditLog',
    items: [
      { href: '/admin/audit-log', icon: ScrollText, labelKey: 'admin.sidebar.auditLog' },
    ],
  },
];

export default function AdminSidebar({ isOpen, onClose, onNavigate }) {
  const pathname = usePathname();
  const { t } = useI18n();

  const isActive = (href, exact = false) => {
    if (exact) return pathname === href;
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  const handleLinkClick = () => {
    if (onNavigate) onNavigate();
    if (onClose) onClose();
  };

  const content = (
    <nav aria-label="Admin navigation" className="p-4">
      {NAV_SECTIONS.map((section, i) => (
        <div key={i} className="mb-5 last:mb-0">
          <p className="px-3 mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-muted">
            {t(section.titleKey)}
          </p>
          <ul className="space-y-0.5">
            {section.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={handleLinkClick}
                    className={cn(
                      'flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-semibold transition-colors',
                      active
                        ? 'bg-brand-500 text-white'
                        : 'text-fg hover:bg-neutral-100 dark:hover:bg-neutral-800'
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t(item.labelKey)}</span>
                    {active && <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-70" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="hidden lg:flex flex-col w-64 shrink-0 border-r border-border bg-bg sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto scrollbar-thin"
        style={{ backgroundColor: 'rgb(var(--color-bg))' }}
      >
        {content}
      </aside>

      {/* Mobile drawer */}
      {isOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside
            className="lg:hidden fixed inset-y-0 left-0 z-50 w-72 bg-bg border-r border-border shadow-modal flex flex-col animate-slide-in-right"
            style={{ backgroundColor: 'rgb(var(--color-bg))' }}
          >
            <div className="p-4 border-b border-border flex items-center justify-between">
              <span className="text-sm font-bold">Admin menu</span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close admin menu"
                className="w-9 h-9 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-thin">{content}</div>
          </aside>
        </>
      )}
    </>
  );
}