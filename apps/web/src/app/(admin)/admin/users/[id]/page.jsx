/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin User Detail Page (Server)
 * Path: apps/web/src/app/(admin)/admin/users/[id]/page.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { notFound } from 'next/navigation';
import { serverFetch } from '@/lib/auth-server.js';
import UserDetailClient from './_UserDetailClient.jsx';

export const metadata = { title: 'User detail — Admin' };

export default async function AdminUserDetailPage({ params }) {
  const { id } = await params;
  const { data, error } = await serverFetch(`/admin/users/${id}`);

  if (error || !data?.user) {
    notFound();
  }

  return <UserDetailClient initialUser={data.user} />;
}