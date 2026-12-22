/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin Listing Detail Client
 * Path: apps/web/src/app/(admin)/admin/listings/[id]/_ListingDetailClient.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Pencil, Shield, ExternalLink, User as UserIcon,
  Home as HomeIcon,
} from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { useToast } from '@/hooks/useToast.js';
import { useAuth } from '@/hooks/useAuth.js';
import { ROLES } from '@marefiyaye/shared/constants';
import { formatETB } from '@marefiyaye/shared/formatters';
import api from '@/lib/api.js';

function Field({ label, children }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-muted mb-1">{label}</p>
      <div className="text-sm text-fg">{children}</div>
    </div>
  );
}

function StatusBadge({ status }) {
  const cls =
    status === 'approved'
      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
      : status === 'rejected'
        ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200'
        : status === 'pending_approval'
          ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'
          : 'bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200';
  return (
    <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded ${cls}`}>
      {status.replace('_', ' ')}
    </span>
  );
}

export default function ListingDetailClient({ initialListing }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const { user: actor } = useAuth();

  const [listing] = useState(initialListing);
  const [busy, setBusy] = useState(false);

  const isSuperAdmin = actor?.role === ROLES.SUPER_ADMIN;
  const canImpersonateHost = isSuperAdmin && listing.host_user_id;

  const refresh = () => router.refresh();

  const impersonateHost = async () => {
    if (!canImpersonateHost) return;
    setBusy(true);
    try {
      await api.post(`/auth/impersonate/${listing.host_user_id}`);
      toast.success(t('admin.hosts.impersonateSuccess', {
        name: listing.host_name || 'host',
      }));
      window.location.assign('/');
    } catch (err) {
      toast.error(err.message || 'errors.generic');
      setBusy(false);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/admin/listings"
          className="inline-flex items-center gap-1 text-sm font-bold text-muted hover:text-fg"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('admin.listingDetail.back')}
        </Link>
        <button
          type="button"
          onClick={refresh}
          className="px-3 py-1.5 border border-border rounded-md text-xs font-bold"
        >
          {t('admin.action.refresh')}
        </button>
      </div>

      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <StatusBadge status={listing.status} />
            {listing.is_verified && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                verified
              </span>
            )}
          </div>
          <h1 className="text-2xl font-extrabold text-fg">{listing.title_en}</h1>
          {listing.title_am && (
            <p className="text-sm text-muted mt-1">{listing.title_am}</p>
          )}
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link
            href={`/admin/listings/${listing.id}/edit`}
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-border rounded-md text-xs font-bold hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <Pencil className="w-3.5 h-3.5" />
            {t('admin.listingDetail.edit')}
          </Link>
          <a
            href={`/stays/${listing.id}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-border rounded-md text-xs font-bold hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            {t('admin.listingDetail.viewPublic')}
          </a>
        </div>
      </div>

      {/* Images */}
      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.listingDetail.sectionImages')}
        </h2>
        {Array.isArray(listing.images) && listing.images.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {listing.images.map((img, i) => (
              <div
                key={img.public_id || i}
                className="relative aspect-[4/3] rounded-md overflow-hidden bg-neutral-100 dark:bg-neutral-800"
              >
                <Image
                  src={img.url}
                  alt={img.alt || listing.title_en}
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">{t('admin.listingDetail.noImages')}</p>
        )}
      </section>

      {/* Overview */}
      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.listingDetail.sectionOverview')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label={t('admin.listingDetail.fieldId')}>
            <span className="font-mono text-xs">{listing.id}</span>
          </Field>
          <Field label={t('admin.listingDetail.fieldPropertyType')}>
            {listing.property_type}
          </Field>
          <Field label={t('admin.listingDetail.fieldBedrooms')}>{listing.bedrooms}</Field>
          <Field label={t('admin.listingDetail.fieldBathrooms')}>{listing.bathrooms}</Field>
          <Field label={t('admin.listingDetail.fieldMaxGuests')}>{listing.max_guests}</Field>
          <Field label={t('admin.listingDetail.fieldFurnished')}>
            {listing.is_furnished ? t('admin.userDetail.yes') : t('admin.userDetail.no')}
          </Field>
        </div>
      </section>

      {/* Location */}
      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.listingDetail.sectionLocation')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label={t('admin.listingDetail.fieldCity')}>{listing.city}</Field>
          <Field label={t('admin.listingDetail.fieldSubcity')}>{listing.subcity || '—'}</Field>
          <Field label={t('admin.listingDetail.fieldArea')}>{listing.area || '—'}</Field>
          <Field label={t('admin.listingDetail.fieldAddress')}>{listing.address || '—'}</Field>
          <Field label={t('admin.listingDetail.fieldRegionCode')}>
            <span className="font-mono text-xs">{listing.region_code || '—'}</span>
          </Field>
          <Field label={t('admin.listingDetail.fieldCityCode')}>
            <span className="font-mono text-xs">{listing.city_code || '—'}</span>
          </Field>
          <Field label={t('admin.listingDetail.fieldSubcityCode')}>
            <span className="font-mono text-xs">{listing.subcity_code || '—'}</span>
          </Field>
          <Field label={t('admin.listingDetail.fieldWoredaCode')}>
            <span className="font-mono text-xs">{listing.woreda_code || '—'}</span>
          </Field>
        </div>
      </section>

      {/* Pricing */}
      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.listingDetail.sectionPricing')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label={t('admin.listingDetail.fieldShortRate')}>
            {formatETB(Number(listing.short_rate))}
          </Field>
          <Field label={t('admin.listingDetail.fieldLongRate')}>
            {formatETB(Number(listing.long_rate))}
          </Field>
          <Field label={t('admin.listingDetail.fieldStayType')}>
            {listing.stay_type}
          </Field>
        </div>
      </section>

      {/* Amenities */}
      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.listingDetail.sectionAmenities')}
        </h2>
        {Array.isArray(listing.amenities) && listing.amenities.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {listing.amenities.map((a) => (
              <span
                key={a}
                className="text-xs font-semibold px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800"
              >
                {a}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">{t('admin.listingDetail.noAmenities')}</p>
        )}
      </section>

      {/* Host */}
      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.listingDetail.sectionHost')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label={t('admin.listingDetail.fieldHostName')}>
            {listing.host_name || '—'}
          </Field>
          <Field label={t('admin.listingDetail.fieldId')}>
            <span className="font-mono text-xs">{listing.host_id}</span>
          </Field>
        </div>
        <div className="mt-4 flex gap-3 flex-wrap">
          <Link
            href={`/admin/hosts/${listing.host_id}`}
            className="inline-flex items-center gap-1 text-sm font-bold text-brand-500 hover:underline"
          >
            <HomeIcon className="w-3.5 h-3.5" />
            {t('admin.listingDetail.viewHost')}
          </Link>
          {canImpersonateHost && (
            <button
              type="button"
              disabled={busy}
              onClick={impersonateHost}
              className="inline-flex items-center gap-1 text-sm font-bold text-purple-600 hover:underline disabled:opacity-50"
            >
              <Shield className="w-3.5 h-3.5" />
              {t('admin.listingDetail.impersonateHost')}
            </button>
          )}
        </div>
      </section>

      {/* Status */}
      <section className="p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.listingDetail.sectionStatus')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label={t('admin.listingDetail.fieldStatus')}>{listing.status}</Field>
          <Field label={t('admin.listingDetail.fieldVerified')}>
            {listing.is_verified ? t('admin.userDetail.yes') : t('admin.userDetail.no')}
          </Field>
          <Field label={t('admin.listingDetail.fieldRejectionReason')}>
            {listing.rejection_reason || '—'}
          </Field>
        </div>
      </section>
    </div>
  );
}