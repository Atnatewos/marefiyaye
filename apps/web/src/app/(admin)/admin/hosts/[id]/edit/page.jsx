/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin Host Edit Page (Server)
 * Path: apps/web/src/app/(admin)/admin/hosts/[id]/edit/page.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { notFound } from 'next/navigation';
import { serverFetch } from '@/lib/auth-server.js';
import EditHostClient from './_EditHostClient.jsx';

export const metadata = { title: 'Edit host — Admin' };

export default async function AdminHostEditPage({ params }) {
  const { id } = await params;
  const { data, error } = await serverFetch(`/admin/hosts/${id}`);

  if (error || !data?.host) {
    notFound();
  }

  return <EditHostClient initialHost={data.host} />;
}