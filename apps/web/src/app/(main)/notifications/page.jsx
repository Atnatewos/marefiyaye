/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Notifications Page
 * Path: apps/web/src/app/(main)/notifications/page.jsx
 *
 * Purpose:
 *   Full notifications page. Server component that renders the client shell.
 *   All data fetching + interactivity happens in _NotificationsClient.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { getCurrentUser } from '@/lib/auth-server.js';
import { redirect } from 'next/navigation';
import NotificationsClient from './_NotificationsClient.jsx';

export const metadata = {
  title: 'Notifications · MAREFIYAYE',
};

export default async function NotificationsPage() {
  const { user } = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/notifications');
  }
  return <NotificationsClient initialUser={user} />;
}