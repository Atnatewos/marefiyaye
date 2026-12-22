/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin Booking Detail Client
 * Path: apps/web/src/app/(admin)/admin/bookings/[id]/_BookingDetailClient.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Shield, User as UserIcon, Home as HomeIcon,
} from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { useToast } from '@/hooks/useToast.js';
import { useAuth } from '@/hooks/useAuth.js';
import { ROLES, BOOKING_STATUS_VALUES } from '@marefiyaye/shared/constants';
import {
  formatETB, formatDate, formatDateRange, formatGuestSummary, formatRelativeTime,
} from '@marefiyaye/shared/formatters';
import api from '@/lib/api.js';

function Field({ label, children }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-muted mb-1">{label}</p>
      <div className="text-sm text-fg">{children}</div>
    </div>
  );
}

export default function BookingDetailClient({ initialBooking }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const { user: actor } = useAuth();

  const [booking, setBooking] = useState(initialBooking);
  const [busy, setBusy] = useState(null);
  const [statusOpen, setStatusOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState(booking.status);
  const [reason, setReason] = useState('');

  const isSuperAdmin = actor?.role === ROLES.SUPER_ADMIN;
  const canImpersonateGuest = isSuperAdmin && booking.guest_id;

  const refresh = () => router.refresh();

  const submitStatus = async () => {
    if (!targetStatus || targetStatus === booking.status) return;
    setBusy('status');
    try {
      await api.patch(`/admin/bookings/${booking.id}/status`, {
        status: targetStatus,
        reason: reason.trim() || undefined,
      });
      setBooking((b) => ({ ...b, status: targetStatus }));
      toast.success(t('admin.bookings.changeStatusSuccess'));
      setStatusOpen(false);
      setReason('');
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const impersonateGuest = async () => {
    if (!canImpersonateGuest) return;
    setBusy('impersonate');
    try {
      await api.post(`/auth/impersonate/${booking.guest_id}`);
      toast.success(t('admin.users.impersonateSuccess', {
        name: booking.guest_name || booking.guest_email || 'guest',
      }));
      window.location.assign('/');
    } catch (err) {
      toast.error(err.message || 'errors.generic');
      setBusy(null);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/admin/bookings"
          className="inline-flex items-center gap-1 text-sm font-bold text-muted hover:text-fg"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('admin.bookingDetail.back')}
        </Link>
        <button
          type="button"
          onClick={refresh}
          className="px-3 py-1.5 border border-border rounded-md text-xs font-bold"
        >
          {t('admin.action.refresh')}
        </button>
      </div>

      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-fg">
          {t('admin.bookingDetail.title')} · {booking.code}
        </h1>
        <p className="text-sm text-muted mt-1">
          {booking.listing_title_en || booking.listing_id}
        </p>
      </div>

      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.bookingDetail.sectionSummary')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label={t('admin.bookings.fieldCode')}>
            <span className="font-mono text-xs">{booking.code}</span>
          </Field>
          <Field label={t('admin.bookings.fieldStatus')}>{booking.status}</Field>
          <Field label={t('admin.bookings.fieldRentMode')}>
            {booking.rent_mode === 'long'
              ? t('admin.bookings.longTerm')
              : t('admin.bookings.shortTerm')}
          </Field>
          <Field label={t('admin.bookings.fieldCreated')}>
            {formatRelativeTime(booking.created_at)}
          </Field>
          <Field label={t('admin.bookings.fieldCheckIn')}>
            {formatDate(booking.check_in)}
          </Field>
          <Field label={t('admin.bookings.fieldCheckOut')}>
            {booking.check_out ? formatDate(booking.check_out) : '—'}
          </Field>
          {booking.months && (
            <Field label={t('admin.bookings.fieldMonths')}>{booking.months}</Field>
          )}
        </div>
      </section>

      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.bookingDetail.sectionPricing')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label={t('admin.bookings.fieldRate')}>
            {formatETB(Number(booking.nightly_or_monthly_rate))}
          </Field>
          <Field label={t('admin.bookings.fieldSubtotal')}>
            {formatETB(Number(booking.subtotal))}
          </Field>
          <Field label={t('admin.bookings.fieldCleaningFee')}>
            {formatETB(Number(booking.cleaning_fee))}
          </Field>
          <Field label={t('admin.bookings.fieldServiceFee')}>
            {formatETB(Number(booking.service_fee))}
          </Field>
          <Field label={t('admin.bookings.fieldCommission')}>
            {booking.commission_rate}% · {formatETB(Number(booking.commission_amount))}
          </Field>
          <Field label={t('admin.bookings.fieldTotal')}>
            <span className="font-bold">{formatETB(Number(booking.total))}</span>
          </Field>
        </div>
      </section>

      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.bookingDetail.sectionGuests')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label={t('admin.bookings.fieldGuests')}>
            {booking.guests ? formatGuestSummary(booking.guests) : t('admin.bookingDetail.noGuests')}
          </Field>
        </div>
        <div className="mt-4 flex gap-3 flex-wrap">
          {booking.guest_id && (
            <Link
              href={`/admin/users/${booking.guest_id}`}
              className="inline-flex items-center gap-1 text-sm font-bold text-brand-500 hover:underline"
            >
              <UserIcon className="w-3.5 h-3.5" />
              {t('admin.bookingDetail.viewGuest')}
            </Link>
          )}
          {booking.listing_id && (
            <Link
              href={`/admin/listings/${booking.listing_id}`}
              className="inline-flex items-center gap-1 text-sm font-bold text-brand-500 hover:underline"
            >
              <HomeIcon className="w-3.5 h-3.5" />
              {t('admin.bookingDetail.viewListing')}
            </Link>
          )}
          {canImpersonateGuest && (
            <button
              type="button"
              disabled={busy !== null}
              onClick={impersonateGuest}
              className="inline-flex items-center gap-1 text-sm font-bold text-purple-600 hover:underline disabled:opacity-50"
            >
              <Shield className="w-3.5 h-3.5" />
              {t('admin.bookingDetail.impersonateGuest')}
            </button>
          )}
        </div>
      </section>

      <section className="p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.bookingDetail.sectionActions')}
        </h2>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => {
            setTargetStatus(booking.status);
            setReason('');
            setStatusOpen(true);
          }}
          className="px-3 py-1.5 border border-border rounded-md text-xs font-bold disabled:opacity-50"
        >
          {t('admin.bookings.changeStatus')}
        </button>
      </section>

      {statusOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-bg border border-border rounded-lg shadow-modal w-full max-w-md p-6">
            <h2 className="text-lg font-bold mb-2">{t('admin.bookings.changeStatusTitle')}</h2>
            <p className="text-sm text-muted mb-4">
              {t('admin.bookings.changeStatusDesc', { code: booking.code })}
            </p>
            <label className="block text-sm font-bold mb-1">
              {t('admin.bookings.targetStatusLabel')}
            </label>
            <select
              value={targetStatus}
              onChange={(e) => setTargetStatus(e.target.value)}
              className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg mb-3"
            >
              {BOOKING_STATUS_VALUES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <label className="block text-sm font-bold mb-1">
              {t('admin.bookings.changeStatusReasonLabel')}
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder={t('admin.bookings.changeStatusReasonPlaceholder')}
              className="w-full px-3 py-2 border border-border rounded-md text-sm bg-bg"
            />
            <div className="flex justify-end gap-2 pt-4">
              <button
                type="button"
                onClick={() => setStatusOpen(false)}
                className="px-4 py-2 border border-border rounded-md text-sm font-bold"
              >
                {t('admin.action.cancel')}
              </button>
              <button
                type="button"
                onClick={submitStatus}
                disabled={busy === 'status' || targetStatus === booking.status}
                className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold rounded-md disabled:opacity-50"
              >
                {busy === 'status' ? t('admin.action.saving') : t('admin.action.save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}