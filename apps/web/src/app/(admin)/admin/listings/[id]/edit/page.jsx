/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin Listing Edit Page (Server)
 * Path: apps/web/src/app/(admin)/admin/listings/[id]/edit/page.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { notFound } from 'next/navigation';
import { serverFetch } from '@/lib/auth-server.js';
import EditListingClient from './_EditListingClient.jsx';

export const metadata = { title: 'Edit listing — Admin' };

export default async function AdminListingEditPage({ params }) {
  const { id } = await params;
  const { data, error } = await serverFetch(`/admin/listings/${id}`);

  if (error || !data?.listing) {
    notFound();
  }

  return <EditListingClient initialListing={data.listing} />;
}