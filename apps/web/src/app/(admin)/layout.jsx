/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin Layout (Outer Shell)
 * Path: apps/web/src/app/(admin)/layout.jsx
 *
 * Purpose:
 *   Server-side auth guard, then renders the responsive AdminShell.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth-server.js';
import AdminShell from '@/components/layout/AdminShell.jsx';

export default async function AdminLayout({ children }) {
  const { user, impersonatedBy } = await getCurrentUser();
  if (!user) redirect('/login?next=/admin');
  if (user.role !== 'admin' && user.role !== 'super_admin') redirect('/');

  return (
    <AdminShell impersonatedBy={impersonatedBy}>
      {children}
    </AdminShell>
  );
}