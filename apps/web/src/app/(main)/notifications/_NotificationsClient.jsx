/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Notifications Page Client
 * Path: apps/web/src/app/(main)/notifications/_NotificationsClient.jsx
 *
 * Purpose:
 *   Full notifications page: filters, pagination, mark-read, delete.
 *   All strings come from i18n. All data comes from the API.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect, useState } from 'react';
import { Bell, Check, Trash2 } from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api.js';
import { useI18n } from '@/hooks/useI18n.js';
import { useToast } from '@/hooks/useToast.js';
import { Button, EmptyState, Spinner, Badge } from '@/components/ui';
import { cn } from '@/lib/utils.js';

const PAGE_SIZE = 20;

const FILTERS = [
  { key: 'all', labelKey: 'common.notifications.filterAll' },
  { key: 'unread', labelKey: 'common.notifications.filterUnread' },
  { key: 'booking', labelKey: 'common.notifications.filterBookings' },
  { key: 'payment', labelKey: 'common.notifications.filterPayments' },
  { key: 'listing', labelKey: 'common.notifications.filterListings' },
  { key: 'host', labelKey: 'common.notifications.filterHost' },
  { key: 'admin', labelKey: 'common.notifications.filterAdmin' },
];

/* Maps notification type → filter category */
function categoryOf(type) {
  if (!type) return 'other';
  if (type.startsWith('booking_')) return 'booking';
  if (type.startsWith('payment_')) return 'payment';
  if (type.startsWith('listing_')) return 'listing';
  if (type.startsWith('host_')) return 'host';
  if (type.startsWith('admin_')) return 'admin';
  return 'other';
}

export default function NotificationsClient({ initialUser }) {
  const { t } = useI18n();
  const toast = useToast();

  const [filter, setFilter] = useState('all');
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [busy, setBusy] = useState(false);

  /* ── Fetch on mount / filter / page change ── */
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const params = new URLSearchParams();
    params.set('limit', String(PAGE_SIZE));
    params.set('page', String(page));
    if (filter === 'unread') params.set('unread', 'true');

    api
      .get(`/me/notifications?${params.toString()}`)
      .then(({ data }) => {
        if (cancelled) return;
        setNotifications(data?.notifications || []);
        setUnread(data?.unread || 0);
      })
      .catch(() => {
        if (!cancelled) setNotifications([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filter, page]);

  /* ── Client-side filter (category-level) ── */
  const filtered = notifications.filter((n) => {
    if (filter === 'all' || filter === 'unread') return true;
    return categoryOf(n.type) === filter;
  });

  /* ── Actions ── */
  const markAllRead = async () => {
    setBusy(true);
    try {
      await api.post('/me/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnread(0);
      toast.success(t('common.notifications.markedAllRead'));
    } catch {
      toast.error(t('errors.generic'));
    } finally {
      setBusy(false);
    }
  };

  const markOneRead = async (n) => {
    if (n.is_read) return;
    try {
      await api.patch(`/me/notifications/${n.id}/read`);
      setNotifications((prev) =>
        prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x))
      );
      setUnread((u) => Math.max(0, u - 1));
    } catch {
      /* silent */
    }
  };

  const removeOne = async (id) => {
    try {
      await api.delete(`/me/notifications/${id}`);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toast.success(t('common.notifications.dismissed'));
    } catch {
      /* silent */
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-fg flex items-center gap-2">
            <Bell className="w-6 h-6 text-brand-500" />
            {t('common.notifications.pageTitle')}
          </h1>
          <p className="text-sm text-muted mt-1">{t('common.notifications.pageSubtitle')}</p>
        </div>
        {unread > 0 && (
          <Button
            variant="secondary"
            size="sm"
            onClick={markAllRead}
            disabled={busy}
            leftIcon={Check}
          >
            {t('common.notifications.markAllRead')}
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => {
              setFilter(f.key);
              setPage(1);
            }}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-semibold transition-colors border',
              filter === f.key
                ? 'bg-brand-500 text-white border-brand-500'
                : 'bg-bg text-fg border-border hover:bg-neutral-100 dark:hover:bg-neutral-800'
            )}
          >
            {t(f.labelKey)}
          </button>
        ))}
      </div>

      {/* Body */}
      {loading ? (
        <div className="py-16 flex justify-center">
          <Spinner variant="inline" size="md" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={filter === 'all'
            ? t('common.notifications.empty')
            : t('common.notifications.emptyFiltered')}
          description={t('common.notifications.empty')}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <NotificationRow
              key={n.id}
              notification={n}
              onRead={() => markOneRead(n)}
              onDelete={() => removeOne(n.id)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ←
          </Button>
          <span className="text-sm text-muted px-3">
            {t('common.misc.page')} {page} / {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            →
          </Button>
        </div>
      )}
    </div>
  );
}

function NotificationRow({ notification: n, onRead, onDelete }) {
  const { t, lang } = useI18n();

  const content = (
    <div className="flex items-start gap-3">
      <div
        className={cn(
          'w-2 h-2 rounded-full mt-2 shrink-0',
          n.is_read ? 'bg-transparent' : 'bg-brand-500'
        )}
      />
      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm text-fg">{n.title}</p>
        <p className="text-sm text-muted mt-0.5">{n.body}</p>
        <p className="text-[11px] text-muted mt-1">
          {new Date(n.created_at).toLocaleString(
            lang === 'am' ? 'am-ET' : 'en-GB',
            { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
          )}
        </p>
      </div>
    </div>
  );

  return (
    <div
      className={cn(
        'group rounded-lg border border-border p-4 transition-colors',
        !n.is_read && 'bg-brand-50/50 dark:bg-brand-500/5'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        {n.link ? (
          <Link
            href={n.link}
            onClick={onRead}
            className="flex-1 block hover:opacity-80"
          >
            {content}
          </Link>
        ) : (
          <div className="flex-1">{content}</div>
        )}
        <button
          type="button"
          onClick={onDelete}
          aria-label={t('common.notifications.deleteConfirm')}
          className="opacity-0 group-hover:opacity-100 text-muted hover:text-red-500 transition-opacity shrink-0 p-1"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}