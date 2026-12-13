// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE WEB — Profile Menu
//  * Path: apps/web/src/components/layout/ProfileMenu.jsx
//  *
//  * Purpose:
//  *   Airbnb-style profile pill in the header. Dropdown panel uses an inline
//  *   backgroundColor fallback so it never renders transparent.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// 'use client';

// import { useEffect, useRef, useState } from 'react';
// import Link from 'next/link';
// import { useRouter, usePathname } from 'next/navigation';
// import {
//   Menu, User, Heart, Calendar, LayoutDashboard, LogOut, Shield, Sparkles,
// } from 'lucide-react';
// import { useAuth } from '@/hooks/useAuth.js';
// import { useI18n } from '@/hooks/useI18n.js';
// import { useToast } from '@/hooks/useToast.js';
// import { useConfirm } from '@/hooks/useConfirm.js';
// import api from '@/lib/api.js';
// import { Avatar } from '@/components/ui';

// export default function ProfileMenu() {
//   const { user, isAuthenticated, logout } = useAuth();
//   const { t } = useI18n();
//   const toast = useToast();
//   const confirm = useConfirm();
//   const router = useRouter();
//   const pathname = usePathname();

//   const [open, setOpen] = useState(false);
//   const [hasHostProfile, setHasHostProfile] = useState(false);
//   const ref = useRef(null);

//   useEffect(() => {
//     if (!isAuthenticated) {
//       setHasHostProfile(false);
//       return;
//     }
//     let cancelled = false;
//     api
//       .get('/host/me')
//       .then(({ data }) => {
//         if (!cancelled) setHasHostProfile(!!data?.host);
//       })
//       .catch(() => {
//         if (!cancelled) setHasHostProfile(false);
//       });
//     return () => {
//       cancelled = true;
//     };
//   }, [isAuthenticated]);

//   useEffect(() => {
//     if (!open) return;
//     const onClick = (e) => {
//       if (ref.current && !ref.current.contains(e.target)) setOpen(false);
//     };
//     document.addEventListener('mousedown', onClick);
//     return () => document.removeEventListener('mousedown', onClick);
//   }, [open]);

//   const handleLogout = async () => {
//     setOpen(false);
//     const ok = await confirm({
//       title: t('auth.logout.title'),
//       description: t('auth.logout.confirm'),
//       confirmLabel: t('common.nav.logout'),
//       variant: 'logout',
//     });
//     if (!ok) return;
//     await logout();
//     toast.success(t('auth.logout.successToast'));
//     router.push('/');
//     router.refresh();
//   };

//   const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

//   const loginHref =
//     pathname && pathname !== '/'
//       ? `/login?next=${encodeURIComponent(pathname)}`
//       : '/login';

//   if (!isAuthenticated) {
//     return (
//       <Link
//         href={loginHref}
//         className="flex items-center space-x-2 border border-border rounded-full p-1.5 pl-3 hover:shadow-md transition-shadow bg-bg"
//       >
//         <Menu className="w-4 h-4 text-muted" />
//         <div className="w-7 h-7 rounded-full bg-neutral-700 dark:bg-neutral-600 text-white flex items-center justify-center">
//           <User className="w-4 h-4" />
//         </div>
//       </Link>
//     );
//   }

//   return (
//     <div className="relative" ref={ref}>
//       <button
//         type="button"
//         onClick={() => setOpen((o) => !o)}
//         aria-label="Profile menu"
//         aria-expanded={open}
//         className="flex items-center space-x-2 border border-border rounded-full p-1.5 pl-3 hover:shadow-md transition-shadow bg-bg"
//       >
//         <Menu className="w-4 h-4 text-muted" />
//         <Avatar name={user.full_name || user.email} size="sm" />
//       </button>

//       {open && (
//         <div
//           role="menu"
//           className="absolute right-0 mt-3 w-64 rounded-lg shadow-modal border border-border py-1 z-50 animate-scale-in bg-bg"
//           /* Brutal fallback: guarantees a solid background */
//           style={{ backgroundColor: 'rgb(var(--color-bg, 255 255 255))' }}
//         >
//           <div className="px-4 py-2 border-b border-border">
//             <p className="font-bold text-sm truncate">{user.full_name}</p>
//             <p className="text-xs text-muted truncate">{user.email}</p>
//           </div>

//           <MenuItem href="/bookings" icon={Calendar}>
//             {t('common.nav.bookings')}
//           </MenuItem>
//           <MenuItem href="/saved" icon={Heart}>
//             {t('common.nav.saved')}
//           </MenuItem>

//           {hasHostProfile ? (
//             <MenuItem href="/host/dashboard" icon={LayoutDashboard}>
//               {t('host.dashboard.title')}
//             </MenuItem>
//           ) : (
//             <MenuItem href="/host/register" icon={Sparkles}>
//               {t('common.nav.host')}
//             </MenuItem>
//           )}

//           {isAdmin && (
//             <MenuItem href="/admin" icon={Shield}>
//               Admin
//             </MenuItem>
//           )}

//           <div className="border-t border-border mt-1 pt-1">
//             <button
//               type="button"
//               onClick={handleLogout}
//               className="w-full flex items-center gap-2 px-4 py-2 text-sm text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
//             >
//               <LogOut className="w-4 h-4" />
//               {t('common.nav.logout')}
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// function MenuItem({ href, icon: Icon, children }) {
//   return (
//     <Link
//       href={href}
//       className="w-full flex items-center gap-2 px-4 py-2 text-sm text-left hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
//     >
//       <Icon className="w-4 h-4 text-muted" />
//       {children}
//     </Link>
//   );
// }






















/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Profile Menu
 * Path: apps/web/src/components/layout/ProfileMenu.jsx
 *
 * Purpose:
 *   Airbnb-style profile pill in the header.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Menu, User, Heart, Calendar, LayoutDashboard, LogOut, Shield, Sparkles,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth.js';
import { useI18n } from '@/hooks/useI18n.js';
import { useToast } from '@/hooks/useToast.js';
import { useConfirm } from '@/hooks/useConfirm.js';
import api from '@/lib/api.js';
import { Avatar } from '@/components/ui';

export default function ProfileMenu() {
  const { user, isAuthenticated, logout } = useAuth();
  const { t } = useI18n();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [hasHostProfile, setHasHostProfile] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setHasHostProfile(false);
      return;
    }
    let cancelled = false;
    api
      .get('/host/me')
      .then(({ data }) => {
        if (!cancelled) setHasHostProfile(!!data?.host);
      })
      .catch(() => {
        if (!cancelled) setHasHostProfile(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    const ok = await confirm({
      title: t('auth.logout.title'),
      description: t('auth.logout.confirm'),
      confirmLabel: t('common.nav.logout'),
      variant: 'logout',
    });
    if (!ok) return;
    await logout();
    toast.success(t('auth.logout.successToast'));
    router.push('/');
    router.refresh();
  };

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  const loginHref =
    pathname && pathname !== '/'
      ? `/login?next=${encodeURIComponent(pathname)}`
      : '/login';

  if (!isAuthenticated) {
    return (
      <Link
        href={loginHref}
        className="flex items-center space-x-2 border border-border rounded-full p-1.5 pl-3 hover:shadow-md transition-shadow bg-surface"
      >
        <Menu className="w-4 h-4 text-muted" />
        <div className="w-7 h-7 rounded-full bg-neutral-700 dark:bg-neutral-600 text-white flex items-center justify-center">
          <User className="w-4 h-4" />
        </div>
      </Link>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Profile menu"
        aria-expanded={open}
        className="flex items-center space-x-2 border border-border rounded-full p-1.5 pl-3 hover:shadow-md transition-shadow bg-surface"
      >
        <Menu className="w-4 h-4 text-muted" />
        <Avatar name={user.full_name || user.email} size="sm" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-3 w-64 rounded-lg shadow-modal border border-border py-1 z-50 animate-scale-in bg-surface"
        >
          <div className="px-4 py-2 border-b border-border">
            <p className="font-bold text-sm truncate text-content">{user.full_name}</p>
            <p className="text-xs text-muted truncate">{user.email}</p>
          </div>

          <MenuItem href="/bookings" icon={Calendar}>
            {t('common.nav.bookings')}
          </MenuItem>
          <MenuItem href="/saved" icon={Heart}>
            {t('common.nav.saved')}
          </MenuItem>

          {hasHostProfile ? (
            <MenuItem href="/host/dashboard" icon={LayoutDashboard}>
              {t('host.dashboard.title')}
            </MenuItem>
          ) : (
            <MenuItem href="/host/register" icon={Sparkles}>
              {t('common.nav.host')}
            </MenuItem>
          )}

          {isAdmin && (
            <MenuItem href="/admin" icon={Shield}>
              Admin
            </MenuItem>
          )}

          <div className="border-t border-border mt-1 pt-1">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              {t('common.nav.logout')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuItem({ href, icon: Icon, children }) {
  return (
    <Link
      href={href}
      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-left text-content hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
    >
      <Icon className="w-4 h-4 text-muted" />
      {children}
    </Link>
  );
}