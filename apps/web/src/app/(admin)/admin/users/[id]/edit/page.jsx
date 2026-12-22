/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin User Edit Page (Server)
 * Path: apps/web/src/app/(admin)/admin/users/[id]/edit/page.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { notFound } from 'next/navigation';
import { serverFetch } from '@/lib/auth-server.js';
import EditUserClient from './_EditUserClient.jsx';

export const metadata = { title: 'Edit user — Admin' };

export default async function AdminUserEditPage({ params }) {
  const { id } = await params;
  const { data, error } = await serverFetch(`/admin/users/${id}`);

  if (error || !data?.user) {
    notFound();
  }

  return <EditUserClient initialUser={data.user} />;
}