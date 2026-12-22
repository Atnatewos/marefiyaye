/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin Host Detail Page (Server)
 * Path: apps/web/src/app/(admin)/admin/hosts/[id]/page.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { notFound } from 'next/navigation';
import { serverFetch } from '@/lib/auth-server.js';
import HostDetailClient from './_HostDetailClient.jsx';

export const metadata = { title: 'Host detail — Admin' };

export default async function AdminHostDetailPage({ params }) {
  const { id } = await params;
  const { data, error } = await serverFetch(`/admin/hosts/${id}`);

  if (error || !data?.host) {
    notFound();
  }

  return <HostDetailClient initialHost={data.host} />;
}