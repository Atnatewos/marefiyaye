/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Hosts Admin Client
 * Path: apps/web/src/app/(admin)/admin/hosts/_HostsAdminClient.jsx
 *
 * Purpose:
 *   Full God-mode host management. Same visual grammar as Users list:
 *   search + filter pills + card rows + grouped action buttons.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Eye, Pencil, Shield, RefreshCw, Search, UserCheck, UserX, Users as UsersIcon,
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
  { value: 'all', key: 'common.misc.of' },
  { value: 'pending', key: 'common.state.pending' },
  { value: 'verified', key: 'common.state.verified' },
  { value: 'rejected', key: 'common.state.rejected' },
  { value: 'suspended', key: 'common.state.suspended' },
];

const VERIFICATION_STYLES = {
  pending: 'bg-warning-bg text-warning-fg',
  verified: 'bg-success-bg text-success-fg',
  rejected: 'bg-danger-bg text-danger-fg',
  suspended: 'bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200',
};

const HOST_STATUS_STYLES = {
  active: 'bg-success-bg text-success-fg',
  suspended: 'bg-danger-bg text-danger-fg',
};

function Pill({ kind, status }) {
  const map = kind === 'verification' ? VERIFICATION_STYLES : HOST_STATUS_STYLES;
  return (
    <span
      className={cn(
        'inline-flex items-center text-xs font-bold px-2.5 py-0.5 rounded-full',
        map[status] || map.pending || 'bg-neutral-200 text-neutral-700'
      )}
    >
      {status}
    </span>
  );
}

export default function HostsAdminClient({ initialHosts }) {
  const { t } = useI18n();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();
  const { user: actor } = useAuth();

  const isSuperAdmin = actor?.role === ROLES.SUPER_ADMIN;

  const [hosts, setHosts] = useState(initialHosts || []);
  const [filter, setFilter] = useState('pending');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(null);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [reason, setReason] = useState('');
  const [impersonateTarget, setImpersonateTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return hosts.filter((h) => {
      if (filter !== 'all' && h.verification_status !== filter) return false;
      if (q) {
        const hay = `${h.display_name || ''} ${h.user_email || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [hosts, filter, search]);

  const refresh = () => router.refresh();

  const verify = async (host) => {
    const ok = await confirm({
      title: t('admin.hosts.confirmVerifyTitle'),
      description: t('admin.hosts.confirmVerifyDesc', { name: host.display_name }),
      confirmLabel: t('admin.hosts.verify'),
      variant: 'primary',
    });
    if (!ok) return;
    setBusy(host.id);
    try {
      await api.patch(`/admin/hosts/${host.id}/verify`, { status: 'verified' });
      setHosts((prev) =>
        prev.map((h) =>
          h.id === host.id ? { ...h, verification_status: 'verified' } : h
        )
      );
      toast.success(t('admin.hosts.verifySuccess'));
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const submitReject = async () => {
    if (!reason.trim() || !rejectTarget) return;
    setBusy(rejectTarget.id);
    try {
      await api.patch(`/admin/hosts/${rejectTarget.id}/verify`, {
        status: 'rejected',
        reason: reason.trim(),
      });
      setHosts((prev) =>
        prev.map((h) =>
          h.id === rejectTarget.id ? { ...h, verification_status: 'rejected' } : h
        )
      );
      toast.success(t('admin.hosts.rejectSuccess'));
      setRejectTarget(null);
      setReason('');
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const suspend = async (host) => {
    const ok = await confirm({
      title: t('admin.hosts.suspend'),
      description: `"${host.display_name}"`,
      confirmLabel: t('admin.hosts.suspend'),
      variant: 'warning',
    });
    if (!ok) return;
    setBusy(host.id);
    try {
      await api.post(`/admin/hosts/${host.id}/suspend`);
      setHosts((prev) =>
        prev.map((h) => (h.id === host.id ? { ...h, status: 'suspended' } : h))
      );
      toast.success(t('admin.hosts.suspendSuccess'));
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const reactivate = async (host) => {
    const ok = await confirm({
      title: t('admin.hosts.reactivate'),
      description: `"${host.display_name}"`,
      confirmLabel: t('admin.hosts.reactivate'),
      variant: 'primary',
    });
    if (!ok) return;
    setBusy(host.id);
    try {
      await api.post(`/admin/hosts/${host.id}/reactivate`);
      setHosts((prev) =>
        prev.map((h) => (h.id === host.id ? { ...h, status: 'active' } : h))
      );
      toast.success(t('admin.hosts.reactivateSuccess'));
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const submitImpersonate = async () => {
    if (!impersonateTarget || !impersonateTarget.user_id) return;
    setBusy(impersonateTarget.id);
    try {
      await api.post(`/auth/impersonate/${impersonateTarget.user_id}`);
      toast.success(
        t('admin.hosts.impersonateSuccess', { name: impersonateTarget.display_name })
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
              {t('admin.hosts.title')}
            </h1>
            <p className="text-sm text-muted mt-1">{t('admin.hosts.subtitle')}</p>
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
              placeholder={t('admin.hosts.searchPlaceholder')}
              className="w-full min-h-[44px] pl-10 pr-3 border border-border rounded-md text-sm bg-bg text-fg focus:outline-none focus:ring-2 focus:ring-brand-500/35 focus:border-brand-500"
              aria-label={t('admin.hosts.searchPlaceholder')}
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
            <UsersIcon className="w-12 h-12 text-muted mx-auto mb-3" aria-hidden="true" />
            <p className="text-base font-bold text-fg">{t('admin.hosts.empty')}</p>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="space-y-2">
            {filtered.map((host) => {
              const isBusy = busy === host.id;
              return (
                <div
                  key={host.id}
                  className="flex flex-col gap-3 p-4 rounded-[var(--radius-md)] border border-border bg-bg transition-shadow hover:shadow-card"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <UsersIcon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <Pill kind="verification" status={host.verification_status} />
                        <Pill kind="host" status={host.status} />
                      </div>
                      <p className="font-bold text-fg truncate text-sm sm:text-base">
                        {host.display_name}
                      </p>
                      <p className="text-xs text-muted truncate">{host.user_email}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link href={`/admin/hosts/${host.id}`} className="contents">
                      <AdminActionButton variant="default" size="sm" icon={Eye} as="span">
                        {t('admin.hosts.view')}
                      </AdminActionButton>
                    </Link>
                    <Link href={`/admin/hosts/${host.id}/edit`} className="contents">
                      <AdminActionButton variant="default" size="sm" icon={Pencil} as="span">
                        {t('admin.hosts.edit')}
                      </AdminActionButton>
                    </Link>

                    {host.verification_status === 'pending' && (
                      <>
                        <AdminActionButton
                          variant="success"
                          size="sm"
                          icon={UserCheck}
                          busy={isBusy}
                          onClick={() => verify(host)}
                        >
                          {t('admin.hosts.verify')}
                        </AdminActionButton>
                        <AdminActionButton
                          variant="danger"
                          size="sm"
                          icon={UserX}
                          disabled={isBusy}
                          onClick={() => {
                            setReason('');
                            setRejectTarget(host);
                          }}
                        >
                          {t('admin.hosts.reject')}
                        </AdminActionButton>
                      </>
                    )}

                    {host.status === 'active' ? (
                      <AdminActionButton
                        variant="warning"
                        size="sm"
                        icon={UserX}
                        disabled={isBusy}
                        onClick={() => suspend(host)}
                      >
                        {t('admin.hosts.suspend')}
                      </AdminActionButton>
                    ) : (
                      <AdminActionButton
                        variant="success"
                        size="sm"
                        icon={UserCheck}
                        disabled={isBusy}
                        onClick={() => reactivate(host)}
                      >
                        {t('admin.hosts.reactivate')}
                      </AdminActionButton>
                    )}

                    {isSuperAdmin && host.user_id && (
                      <AdminActionButton
                        variant="purple"
                        size="sm"
                        icon={Shield}
                        disabled={isBusy}
                        onClick={() => setImpersonateTarget(host)}
                      >
                        {t('admin.hosts.impersonate')}
                      </AdminActionButton>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Reject modal */}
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
                    {t('admin.hosts.rejectTitle')}
                  </h2>
                  <p className="text-sm text-muted mt-1 leading-relaxed">
                    {t('admin.hosts.reasonDesc', { name: rejectTarget.display_name })}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-muted mb-1.5">
                    {t('admin.hosts.rejectReasonLabel')}{' '}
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
                    busy={busy === rejectTarget.id}
                    disabled={!reason.trim()}
                    onClick={submitReject}
                  >
                    {t('admin.hosts.reject')}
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
                      name: impersonateTarget.display_name,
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
                    {t('admin.hosts.impersonate')}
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