/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin Shell (Client)
 * Path: apps/web/src/components/layout/AdminShell.jsx
 *
 * Purpose:
 *   Client wrapper for the admin layout. Manages the mobile drawer state
 *   and renders the responsive two-column shell:
 *     - Header + BroadcastRenderer
 *     - Sidebar (drawer on mobile, sticky on desktop)
 *     - Main content
 *     - Footer
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useState } from 'react';
import { Menu } from 'lucide-react';
import Header from '@/components/layout/Header.jsx';
import Footer from '@/components/layout/Footer.jsx';
import BroadcastRenderer from '@/components/layout/BroadcastRenderer.jsx';
import AdminSidebar from '@/components/layout/AdminSidebar.jsx';

export default function AdminShell({ children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 dark:bg-neutral-900">
      <Header />
      <BroadcastRenderer />

      {/* Mobile top bar (below header) */}
      <div className="lg:hidden sticky top-16 z-30 bg-bg border-b border-border px-4 py-3 flex items-center justify-between">
        <span className="text-sm font-bold">Admin menu</span>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open admin menu"
          className="w-9 h-9 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-1 min-h-[calc(100vh-4rem)]">
        <AdminSidebar isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      <Footer />
    </div>
  );
}