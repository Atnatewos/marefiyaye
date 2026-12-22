/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Listings Admin Client
 * Path: apps/web/src/app/(admin)/admin/listings/_ListingsAdminClient.jsx
 *
 * Purpose:
 *   Full listing moderation + God-mode access. Same visual grammar as Users
 *   and Hosts. Special case: image thumbnail at left of each row.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Eye, Pencil, Shield, RefreshCw, Search, Home as HomeIcon,
  CheckCircle2, XCircle, Ban,
} from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { useToast } from '@/hooks/useToast.js';
import { useConfirm } from '@/hooks/useConfirm.js';
import { useAuth } from '@/hooks/useAuth.js';
import { ROLES } from '@marefiyaye/shared/constants';
import api from '@/lib/api.js';
import Container from '@/components/layout/Container.jsx';
import Stack from '@/components/layout/Stack.jsx';
import AdminActionButton from '@/components/admin/AdminActionButton.jsx';
import { cn } from '@/lib/utils.js';

const FILTERS = [
  { value: 'all', key: 'admin.listings.title' },
  { value: 'pending_approval', key: 'common.state.pending' },
  { value: 'approved', key: 'common.state.approved' },
  { value: 'rejected', key: 'common.state.rejected' },
  { value: 'suspended', key: 'common.state.suspended' },
];

const STATUS_STYLES = {
  pending_approval: 'bg-warning-bg text-warning-fg',
  approved: 'bg-success-bg text-success-fg',
  rejected: 'bg-danger-bg text-danger-fg',
  suspended: 'bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200',
  draft: 'bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200',
};

function StatusBadge({ status }) {
  return (
    <span
      className={cn(
        'inline-flex items-center text-xs font-bold px-2.5 py-0.5 rounded-full',
        STATUS_STYLES[status] || STATUS_STYLES.draft
      )}
    >
      {status.replace('_', ' ')}
    </span>
  );
}

export default function ListingsAdminClient({ initialListings }) {
  const { t } = useI18n();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();
  const { user: actor } = useAuth();

  const isSuperAdmin = actor?.role === ROLES.SUPER_ADMIN;

  const [listings, setListings] = useState(initialListings || []);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(null);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [reason, setReason] = useState('');
  const [impersonateTarget, setImpersonateTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return listings.filter((l) => {
      if (filter !== 'all' && l.status !== filter) return false;
      if (q) {
        const hay = `${l.title_en || ''} ${l.title_am || ''} ${l.city || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [listings, filter, search]);

  const refresh = () => router.refresh();

  const approve = async (listing) => {
    const ok = await confirm({
      title: t('admin.listings.confirmApproveTitle'),
      description: t('admin.listings.confirmApproveDesc', { title: listing.title_en }),
      confirmLabel: t('admin.listings.approve'),
      variant: 'primary',
    });
    if (!ok) return;
    setBusy(listing.id);
    try {
      await api.patch(`/admin/listings/${listing.id}/moderate`, { action: 'approve' });
      setListings((prev) =>
        prev.map((l) =>
          l.id === listing.id ? { ...l, status: 'approved', is_verified: true } : l
        )
      );
      toast.success(t('admin.listings.approveSuccess'));
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const openReject = (listing, action) => {
    setReason('');
    setRejectTarget({ listing, action });
  };

  const submitReject = async () => {
    if (!reason.trim() || !rejectTarget) return;
    const { listing, action } = rejectTarget;
    setBusy(listing.id);
    try {
      await api.patch(`/admin/listings/${listing.id}/moderate`, {
        action,
        reason: reason.trim(),
      });
      setListings((prev) =>
        prev.map((l) =>
          l.id === listing.id
            ? { ...l, status: action === 'reject' ? 'rejected' : 'suspended' }
            : l
        )
      );
      toast.success(
        action === 'reject'
          ? t('admin.listings.rejectSuccess')
          : t('admin.listings.suspendSuccess')
      );
      setRejectTarget(null);
      setReason('');
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const submitImpersonate = async () => {
    if (!impersonateTarget || !impersonateTarget.host_user_id) return;
    setBusy(impersonateTarget.id);
    try {
      await api.post(`/auth/impersonate/${impersonateTarget.host_user_id}`);
      toast.success(
        t('admin.hosts.impersonateSuccess', {
          name: impersonateTarget.host_name || 'host',
        })
      );
      window.location.assign('/');
    } catch (err) {
      toast.error(err.message || 'errors.generic');
      setBusy(null);
    }
  };

  return (
    <Container size="wide">
      <Stack size="lg" className="py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-extrabold text-fg">
              {t('admin.listings.title')}
            </h1>
            <p className="text-sm text-muted mt-1">{t('admin.listings.subtitle')}</p>
          </div>
          <AdminActionButton
            variant="default"
            size="md"
            icon={RefreshCw}
            onClick={refresh}
            className="self-start shrink-0"
          >
            {t('admin.action.refresh')}
          </AdminActionButton>
        </div>

        <div className="space-y-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('admin.listings.searchPlaceholder')}
              className="w-full min-h-[44px] pl-10 pr-3 border border-border rounded-md text-sm bg-bg text-fg focus:outline-none focus:ring-2 focus:ring-brand-500/35 focus:border-brand-500"
              aria-label={t('admin.listings.searchPlaceholder')}
            />
          </div>

          <div className="-mx-1 px-1 flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {FILTERS.map((f) => {
              const active = filter === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFilter(f.value)}
                  className={cn(
                    'px-3 min-h-[36px] rounded-full border text-xs font-bold whitespace-nowrap transition-colors',
                    active
                      ? 'border-transparent bg-brand-500 text-white'
                      : 'border-border text-muted hover:text-fg hover:border-fg'
                  )}
                >
                  {t(f.key)}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 rounded-[var(--radius-md)] border border-border bg-bg">
            <HomeIcon className="w-12 h-12 text-muted mx-auto mb-3" aria-hidden="true" />
            <p className="text-base font-bold text-fg">{t('admin.listings.empty')}</p>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="space-y-2">
            {filtered.map((listing) => {
              const image = listing.images?.[0]?.url;
              const isBusy = busy === listing.id;
              return (
                <div
                  key={listing.id}
                  className="flex flex-col gap-3 p-4 rounded-[var(--radius-md)] border border-border bg-bg transition-shadow hover:shadow-card"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-md overflow-hidden bg-neutral-100 dark:bg-neutral-800 shrink-0">
                      {image ? (
                        <Image
                          src={image}
                          alt={listing.title_en}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted">
                          <HomeIcon className="w-6 h-6" aria-hidden="true" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <StatusBadge status={listing.status} />
                        {listing.is_verified && (
                          <span className="inline-flex items-center text-xs font-bold px-2.5 py-0.5 rounded-full bg-success-bg text-success-fg">
                            {t('admin.listingDetail.fieldVerified')}
                          </span>
                        )}
                      </div>
                      <p className="font-bold text-fg truncate text-sm sm:text-base">
                        {listing.title_en}
                      </p>
                      <p className="text-xs text-muted truncate mt-1">
                        {listing.city} · {Number(listing.short_rate).toLocaleString()} ETB ·{' '}
                        {Number(listing.long_rate).toLocaleString()} ETB
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link href={`/admin/listings/${listing.id}`} className="contents">
                      <AdminActionButton variant="default" size="sm" icon={Eye} as="span">
                        {t('admin.listings.view')}
                      </AdminActionButton>
                    </Link>
                    <Link href={`/admin/listings/${listing.id}/edit`} className="contents">
                      <AdminActionButton variant="default" size="sm" icon={Pencil} as="span">
                        {t('admin.listings.edit')}
                      </AdminActionButton>
                    </Link>

                    {listing.status === 'pending_approval' && (
                      <>
                        <AdminActionButton
                          variant="success"
                          size="sm"
                          icon={CheckCircle2}
                          busy={isBusy}
                          onClick={() => approve(listing)}
                        >
                          {t('admin.listings.approve')}
                        </AdminActionButton>
                        <AdminActionButton
                          variant="danger"
                          size="sm"
                          icon={XCircle}
                          disabled={isBusy}
                          onClick={() => openReject(listing, 'reject')}
                        >
                          {t('admin.listings.reject')}
                        </AdminActionButton>
                      </>
                    )}

                    {listing.status === 'approved' && (
                      <AdminActionButton
                        variant="warning"
                        size="sm"
                        icon={Ban}
                        disabled={isBusy}
                        onClick={() => openReject(listing, 'suspend')}
                      >
                        {t('admin.listings.suspend')}
                      </AdminActionButton>
                    )}

                    {isSuperAdmin && listing.host_user_id && (
                      <AdminActionButton
                        variant="purple"
                        size="sm"
                        icon={Shield}
                        disabled={isBusy}
                        onClick={() => setImpersonateTarget(listing)}
                      >
                        {t('admin.listings.impersonateHost')}
                      </AdminActionButton>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Reject / Suspend modal */}
        {rejectTarget !== null && (
          <div
            className="fixed inset-0 z-50 bg-overlay/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
            role="dialog"
            aria-modal="true"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setRejectTarget(null);
                setReason('');
              }
            }}
          >
            <div className="w-full sm:max-w-md bg-bg border border-border rounded-t-2xl sm:rounded-[var(--radius-md)] shadow-modal max-h-[92vh] overflow-hidden flex flex-col">
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                <div>
                  <h2 className="text-lg font-extrabold text-fg">
                    {rejectTarget.action === 'suspend'
                      ? t('admin.listings.suspendTitle')
                      : t('admin.listings.rejectTitle')}
                  </h2>
                  <p className="text-sm text-muted mt-1 leading-relaxed">
                    {t('admin.listings.reasonDesc', {
                      title: rejectTarget.listing.title_en,
                    })}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-muted mb-1.5">
                    {t('admin.listings.rejectReasonLabel')}{' '}
                    <span className="text-danger">*</span>
                  </label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-border rounded-md text-sm bg-bg text-fg focus:outline-none focus:ring-2 focus:ring-brand-500/35"
                  />
                </div>
                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-border">
                  <AdminActionButton
                    variant="default"
                    size="md"
                    onClick={() => {
                      setRejectTarget(null);
                      setReason('');
                    }}
                  >
                    {t('admin.action.cancel')}
                  </AdminActionButton>
                  <AdminActionButton
                    variant="danger"
                    size="md"
                    busy={busy === rejectTarget.listing.id}
                    disabled={!reason.trim()}
                    onClick={submitReject}
                  >
                    {rejectTarget.action === 'suspend'
                      ? t('admin.listings.suspend')
                      : t('admin.listings.reject')}
                  </AdminActionButton>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Impersonate modal */}
        {impersonateTarget !== null && (
          <div
            className="fixed inset-0 z-50 bg-overlay/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
            role="dialog"
            aria-modal="true"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setImpersonateTarget(null);
            }}
          >
            <div className="w-full sm:max-w-md bg-bg border border-border rounded-t-2xl sm:rounded-[var(--radius-md)] shadow-modal max-h-[92vh] overflow-hidden flex flex-col">
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                <div>
                  <h2 className="text-lg font-extrabold text-fg">
                    {t('admin.hosts.impersonateConfirmTitle')}
                  </h2>
                  <p className="text-sm text-muted mt-1 leading-relaxed">
                    {t('admin.hosts.impersonateConfirmDesc', {
                      name: impersonateTarget.host_name || 'host',
                    })}
                  </p>
                </div>
                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-border">
                  <AdminActionButton
                    variant="default"
                    size="md"
                    onClick={() => setImpersonateTarget(null)}
                  >
                    {t('admin.action.cancel')}
                  </AdminActionButton>
                  <AdminActionButton
                    variant="purple"
                    size="md"
                    busy={busy === impersonateTarget.id}
                    onClick={submitImpersonate}
                  >
                    {t('admin.listings.impersonateHost')}
                  </AdminActionButton>
                </div>
              </div>
            </div>
          </div>
        )}
      </Stack>
    </Container>
  );
}