/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin Booking Detail Page (Server)
 * Path: apps/web/src/app/(admin)/admin/bookings/[id]/page.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { notFound } from 'next/navigation';
import { serverFetch } from '@/lib/auth-server.js';
import BookingDetailClient from './_BookingDetailClient.jsx';

export const metadata = { title: 'Booking detail — Admin' };

export default async function AdminBookingDetailPage({ params }) {
  const { id } = await params;
  const { data, error } = await serverFetch(`/admin/bookings/${id}`);

  if (error || !data?.booking) {
    notFound();
  }

  return <BookingDetailClient initialBooking={data.booking} />;
}