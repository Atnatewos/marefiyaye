/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin Host Detail Client
 * Path: apps/web/src/app/(admin)/admin/hosts/[id]/_HostDetailClient.jsx
 *
 * Purpose:
 *   Read-only host profile view with all God-mode actions:
 *   edit, verify/reject/suspend/reactivate, impersonate host user (super_admin).
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Pencil, Shield, User as UserIcon,
  Home as HomeIcon,
} from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { useToast } from '@/hooks/useToast.js';
import { useConfirm } from '@/hooks/useConfirm.js';
import { useAuth } from '@/hooks/useAuth.js';
import { ROLES } from '@marefiyaye/shared/constants';
import { formatRelativeTime } from '@marefiyaye/shared/formatters';
import api from '@/lib/api.js';

function Field({ label, children }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-muted mb-1">{label}</p>
      <div className="text-sm text-fg">{children}</div>
    </div>
  );
}

export default function HostDetailClient({ initialHost }) {
  const { t } = useI18n();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();
  const { user: actor } = useAuth();

  const [host, setHost] = useState(initialHost);
  const [busy, setBusy] = useState(null);

  const [impersonateOpen, setImpersonateOpen] = useState(false);
  const [impersonateReason, setImpersonateReason] = useState('');

  const isSuperAdmin = actor?.role === ROLES.SUPER_ADMIN;
  const canImpersonate = isSuperAdmin && host.user_id;

  const refresh = () => router.refresh();

  const verify = async () => {
    const ok = await confirm({
      title: t('admin.hosts.confirmVerifyTitle'),
      description: t('admin.hosts.confirmVerifyDesc', { name: host.display_name }),
      confirmLabel: t('admin.hosts.verify'),
      variant: 'primary',
    });
    if (!ok) return;
    setBusy('verify');
    try {
      await api.patch(`/admin/hosts/${host.id}/verify`, { status: 'verified' });
      setHost((h) => ({ ...h, verification_status: 'verified' }));
      toast.success(t('admin.hosts.verifySuccess'));
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const suspend = async () => {
    const ok = await confirm({
      title: t('admin.hosts.suspend'),
      description: `Suspend "${host.display_name}"? They will not be able to list properties.`,
      confirmLabel: t('admin.hosts.suspend'),
      variant: 'warning',
    });
    if (!ok) return;
    setBusy('suspend');
    try {
      await api.post(`/admin/hosts/${host.id}/suspend`);
      setHost((h) => ({ ...h, status: 'suspended' }));
      toast.success(t('admin.hosts.suspendSuccess'));
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const reactivate = async () => {
    const ok = await confirm({
      title: t('admin.hosts.reactivate'),
      description: `Reactivate "${host.display_name}"?`,
      confirmLabel: t('admin.hosts.reactivate'),
      variant: 'primary',
    });
    if (!ok) return;
    setBusy('reactivate');
    try {
      await api.post(`/admin/hosts/${host.id}/reactivate`);
      setHost((h) => ({ ...h, status: 'active' }));
      toast.success(t('admin.hosts.reactivateSuccess'));
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const submitImpersonate = async () => {
    setBusy('impersonate');
    try {
      await api.post(`/auth/impersonate/${host.user_id}`, {
        reason: impersonateReason.trim() || undefined,
      });
      toast.success(t('admin.hosts.impersonateSuccess', {
        name: host.display_name || host.user_email,
      }));
      window.location.assign('/');
    } catch (err) {
      toast.error(err.message || 'errors.generic');
      setBusy(null);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/admin/hosts"
          className="inline-flex items-center gap-1 text-sm font-bold text-muted hover:text-fg"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('admin.hostDetail.back')}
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
          <h1 className="text-2xl font-extrabold text-fg">{host.display_name}</h1>
          <p className="text-sm text-muted mt-1">{host.user_email}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link
            href={`/admin/hosts/${host.id}/edit`}
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-border rounded-md text-xs font-bold hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <Pencil className="w-3.5 h-3.5" />
            {t('admin.hostDetail.edit')}
          </Link>
        </div>
      </div>

      {/* Profile */}
      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.hostDetail.sectionProfile')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label={t('admin.hostDetail.fieldId')}>
            <span className="font-mono text-xs">{host.id}</span>
          </Field>
          <Field label={t('admin.hostDetail.fieldUserId')}>
            <span className="font-mono text-xs">{host.user_id}</span>
          </Field>
          <Field label={t('admin.hostDetail.fieldDisplayName')}>{host.display_name}</Field>
          <Field label={t('admin.hostDetail.fieldStatus')}>{host.status}</Field>
          <Field label={t('admin.hostDetail.fieldBio')}>
            {host.bio || '—'}
          </Field>
          <Field label={t('admin.hostDetail.fieldAvatar')}>
            {host.avatar_url || '—'}
          </Field>
        </div>
      </section>

      {/* Verification */}
      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.hostDetail.sectionVerification')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label={t('admin.hostDetail.fieldVerification')}>
            {host.verification_status}
          </Field>
          <Field label={t('admin.hostDetail.fieldVerifiedAt')}>
            {host.verified_at ? formatRelativeTime(host.verified_at) : '—'}
          </Field>
          <Field label={t('admin.hostDetail.fieldVerificationReason')}>
            {host.verification_reason || '—'}
          </Field>
          <Field label={t('admin.hostDetail.fieldCreated')}>
            {formatRelativeTime(host.created_at)}
          </Field>
        </div>
      </section>

      {/* User account link */}
      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.hostDetail.fieldUserEmail')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label={t('admin.hostDetail.fieldUserEmail')}>{host.user_email}</Field>
          <Field label={t('admin.hostDetail.fieldUserName')}>
            {host.user_full_name || '—'}
          </Field>
          <Field label={t('admin.hostDetail.fieldUserPhone')}>
            {host.user_phone || '—'}
          </Field>
        </div>
        <div className="mt-4 flex gap-3">
          <Link
            href={`/admin/users/${host.user_id}`}
            className="inline-flex items-center gap-1 text-sm font-bold text-brand-500 hover:underline"
          >
            <UserIcon className="w-3.5 h-3.5" />
            {t('admin.hostDetail.viewUser')}
          </Link>
        </div>
      </section>

      {/* Actions */}
      <section className="p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.hostDetail.sectionActions')}
        </h2>
        <div className="flex flex-wrap gap-2">
          {host.verification_status === 'pending' && (
            <button
              type="button"
              disabled={busy !== null}
              onClick={verify}
              className="px-3 py-1.5 bg-green-700 hover:bg-green-800 text-white text-xs font-bold rounded-md disabled:opacity-50"
            >
              {t('admin.hosts.verify')}
            </button>
          )}
          {host.status === 'active' ? (
            <button
              type="button"
              disabled={busy !== null}
              onClick={suspend}
              className="px-3 py-1.5 border border-border rounded-md text-xs font-bold disabled:opacity-50"
            >
              {t('admin.hosts.suspend')}
            </button>
          ) : (
            <button
              type="button"
              disabled={busy !== null}
              onClick={reactivate}
              className="px-3 py-1.5 bg-green-700 hover:bg-green-800 text-white text-xs font-bold rounded-md disabled:opacity-50"
            >
              {t('admin.hosts.reactivate')}
            </button>
          )}
          {canImpersonate && (
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => {
                setImpersonateReason('');
                setImpersonateOpen(true);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 border border-border rounded-md text-xs font-bold hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-50"
            >
              <Shield className="w-3.5 h-3.5" />
              {t('admin.hosts.impersonate')}
            </button>
          )}
        </div>
      </section>

      {/* Impersonate modal */}
      {impersonateOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-bg border border-border rounded-lg shadow-modal w-full max-w-md p-6">
            <h2 className="text-lg font-bold mb-2">{t('admin.hosts.impersonateConfirmTitle')}</h2>
            <p className="text-sm text-muted mb-4">
              {t('admin.hosts.impersonateConfirmDesc', { name: host.display_name })}
            </p>
            <label className="block text-sm font-bold mb-1">
              {t('admin.users.impersonateReasonLabel')}
            </label>
            <textarea
              value={impersonateReason}
              onChange={(e) => setImpersonateReason(e.target.value)}
              rows={3}
              placeholder={t('admin.users.impersonateReasonPlaceholder')}
              className="w-full px-3 py-2 border border-border rounded-md text-sm bg-bg"
            />
            <div className="flex justify-end gap-2 pt-4">
              <button
                type="button"
                onClick={() => setImpersonateOpen(false)}
                className="px-4 py-2 border border-border rounded-md text-sm font-bold"
              >
                {t('admin.action.cancel')}
              </button>
              <button
                type="button"
                onClick={submitImpersonate}
                disabled={busy === 'impersonate'}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold rounded-md disabled:opacity-50"
              >
                {busy === 'impersonate' ? t('admin.action.saving') : t('admin.hosts.impersonate')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}