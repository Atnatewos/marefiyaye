/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin Listing Detail Page (Server)
 * Path: apps/web/src/app/(admin)/admin/listings/[id]/page.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { notFound } from 'next/navigation';
import { serverFetch } from '@/lib/auth-server.js';
import ListingDetailClient from './_ListingDetailClient.jsx';

export const metadata = { title: 'Listing detail — Admin' };

export default async function AdminListingDetailPage({ params }) {
  const { id } = await params;
  const { data, error } = await serverFetch(`/admin/listings/${id}`);

  if (error || !data?.listing) {
    notFound();
  }

  return <ListingDetailClient initialListing={data.listing} />;
}