/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin Bookings Client
 * Path: apps/web/src/app/(admin)/admin/bookings/_BookingsAdminClient.jsx
 *
 * Purpose:
 *   Lists all bookings with filters and per-row View + Change Status.
 *   Same visual grammar as the other admin lists.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, RefreshCw, Search, Calendar as CalendarIcon, Wrench } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { useToast } from '@/hooks/useToast.js';
import { BOOKING_STATUS_VALUES } from '@marefiyaye/shared/constants';
import { formatETB } from '@marefiyaye/shared/formatters';
import api from '@/lib/api.js';
import Container from '@/components/layout/Container.jsx';
import Stack from '@/components/layout/Stack.jsx';
import AdminActionButton from '@/components/admin/AdminActionButton.jsx';
import { cn } from '@/lib/utils.js';

const FILTERS = [
  { value: 'all', key: 'admin.bookings.filterAll' },
  { value: 'pending_payment', key: 'admin.bookings.filterPending' },
  { value: 'payment_review', key: 'admin.bookings.filterReview' },
  { value: 'confirmed', key: 'admin.bookings.filterConfirmed' },
  { value: 'completed', key: 'admin.bookings.filterCompleted' },
  { value: 'cancelled', key: 'admin.bookings.filterCancelled' },
  { value: 'refunded', key: 'admin.bookings.filterRefunded' },
];

const STATUS_STYLES = {
  pending_payment: 'bg-warning-bg text-warning-fg',
  payment_review: 'bg-info-bg text-info-fg',
  confirmed: 'bg-success-bg text-success-fg',
  completed: 'bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200',
  cancelled: 'bg-danger-bg text-danger-fg',
  refunded: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200',
};

function StatusBadge({ status }) {
  return (
    <span
      className={cn(
        'inline-flex items-center text-xs font-bold px-2.5 py-0.5 rounded-full',
        STATUS_STYLES[status] || STATUS_STYLES.completed
      )}
    >
      {status.replace('_', ' ')}
    </span>
  );
}

export default function BookingsAdminClient({ initialBookings }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();

  const [bookings, setBookings] = useState(initialBookings || []);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [targetStatus, setTargetStatus] = useState('');
  const [reason, setReason] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (filter !== 'all' && b.status !== filter) return false;
      if (q) {
        const hay = `${b.code || ''} ${b.guest_email || ''} ${b.guest_name || ''} ${b.listing_title_en || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, filter, search]);

  const refresh = () => router.refresh();

  const submitStatus = async () => {
    if (!statusTarget || !targetStatus) return;
    setBusy(statusTarget.id);
    try {
      await api.patch(`/admin/bookings/${statusTarget.id}/status`, {
        status: targetStatus,
        reason: reason.trim() || undefined,
      });
      setBookings((prev) =>
        prev.map((b) =>
          b.id === statusTarget.id ? { ...b, status: targetStatus } : b
        )
      );
      toast.success(t('admin.bookings.changeStatusSuccess'));
      setStatusTarget(null);
      setTargetStatus('');
      setReason('');
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  return (
    <Container size="wide">
      <Stack size="lg" className="py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-extrabold text-fg">
              {t('admin.bookings.title')}
            </h1>
            <p className="text-sm text-muted mt-1">{t('admin.bookings.subtitle')}</p>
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
              placeholder={t('admin.bookings.searchPlaceholder')}
              className="w-full min-h-[44px] pl-10 pr-3 border border-border rounded-md text-sm bg-bg text-fg focus:outline-none focus:ring-2 focus:ring-brand-500/35 focus:border-brand-500"
              aria-label={t('admin.bookings.searchPlaceholder')}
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
            <CalendarIcon className="w-12 h-12 text-muted mx-auto mb-3" aria-hidden="true" />
            <p className="text-base font-bold text-fg">{t('admin.bookings.empty')}</p>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="space-y-2">
            {filtered.map((b) => {
              const isBusy = busy === b.id;
              return (
                <div
                  key={b.id}
                  className="flex flex-col gap-3 p-4 rounded-[var(--radius-md)] border border-border bg-bg transition-shadow hover:shadow-card"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0">
                      <CalendarIcon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <StatusBadge status={b.status} />
                        <span className="text-xs font-mono text-muted">
                          {b.code}
                        </span>
                      </div>
                      <p className="font-bold text-fg truncate text-sm sm:text-base">
                        {b.listing_title_en || b.listing_id}
                      </p>
                      <p className="text-xs text-muted truncate mt-1">
                        {b.guest_name || b.guest_email} ·{' '}
                        {b.rent_mode === 'long'
                          ? t('admin.bookings.longTerm')
                          : t('admin.bookings.shortTerm')}{' '}
                        · {formatETB(Number(b.total))}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link href={`/admin/bookings/${b.id}`} className="contents">
                      <AdminActionButton variant="default" size="sm" icon={Eye} as="span">
                        {t('admin.bookings.view')}
                      </AdminActionButton>
                    </Link>
                    <AdminActionButton
                      variant="default"
                      size="sm"
                      icon={Wrench}
                      disabled={isBusy}
                      onClick={() => {
                        setTargetStatus(b.status);
                        setReason('');
                        setStatusTarget(b);
                      }}
                    >
                      {t('admin.bookings.changeStatus')}
                    </AdminActionButton>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {statusTarget !== null && (
          <div
            className="fixed inset-0 z-50 bg-overlay/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
            role="dialog"
            aria-modal="true"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setStatusTarget(null);
                setTargetStatus('');
                setReason('');
              }
            }}
          >
            <div className="w-full sm:max-w-md bg-bg border border-border rounded-t-2xl sm:rounded-[var(--radius-md)] shadow-modal max-h-[92vh] overflow-hidden flex flex-col">
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                <div>
                  <h2 className="text-lg font-extrabold text-fg">
                    {t('admin.bookings.changeStatusTitle')}
                  </h2>
                  <p className="text-sm text-muted mt-1 leading-relaxed">
                    {t('admin.bookings.changeStatusDesc', { code: statusTarget.code })}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-muted mb-1.5">
                    {t('admin.bookings.targetStatusLabel')}
                  </label>
                  <select
                    value={targetStatus}
                    onChange={(e) => setTargetStatus(e.target.value)}
                    className="w-full min-h-[44px] px-3 border border-border rounded-md text-sm bg-bg text-fg"
                  >
                    {BOOKING_STATUS_VALUES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-muted mb-1.5">
                    {t('admin.bookings.changeStatusReasonLabel')}
                  </label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={3}
                    placeholder={t('admin.bookings.changeStatusReasonPlaceholder')}
                    className="w-full px-3 py-2 border border-border rounded-md text-sm bg-bg text-fg focus:outline-none focus:ring-2 focus:ring-brand-500/35"
                  />
                </div>
                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-border">
                  <AdminActionButton
                    variant="default"
                    size="md"
                    onClick={() => {
                      setStatusTarget(null);
                      setTargetStatus('');
                      setReason('');
                    }}
                  >
                    {t('admin.action.cancel')}
                  </AdminActionButton>
                  <AdminActionButton
                    variant="primary"
                    size="md"
                    busy={busy === statusTarget.id}
                    disabled={targetStatus === statusTarget.status}
                    onClick={submitStatus}
                  >
                    {t('admin.action.save')}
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