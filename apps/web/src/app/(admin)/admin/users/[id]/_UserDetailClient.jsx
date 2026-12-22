/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin User Detail Client
 * Path: apps/web/src/app/(admin)/admin/users/[id]/_UserDetailClient.jsx
 *
 * Purpose:
 *   Read-only view of a user with God-mode actions. Detail page — NOT the
 *   list page (that's _UsersAdminClient.jsx one folder up).
 *
 * Defensive guardrails:
 *   - All useState initializers use lazy initializers with optional chaining
 *     so a missing/undefined `initialUser` never crashes the component.
 *   - Early return if `initialUser` is null — renders an empty state.
 *   - No `user` variable is read from an outer closure — only from
 *     component-local state initialized from `initialUser`.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, RefreshCw, Pencil, Shield, KeyRound, Trash2, LogOut,
  User as UserIcon, Home as HomeIcon, Mail, Phone, Clock,
  CheckCircle2, XCircle, Users as UsersIcon,
} from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { useToast } from '@/hooks/useToast.js';
import { useConfirm } from '@/hooks/useConfirm.js';
import { useAuth } from '@/hooks/useAuth.js';
import { ROLES } from '@marefiyaye/shared/constants';
import { formatRelativeTime } from '@marefiyaye/shared/formatters';
import api from '@/lib/api.js';
import Container from '@/components/layout/Container.jsx';
import Stack from '@/components/layout/Stack.jsx';
import AdminSection from '@/components/admin/AdminSection.jsx';
import AdminActionButton from '@/components/admin/AdminActionButton.jsx';
import { cn } from '@/lib/utils.js';

const ROLE_OPTIONS = [ROLES.GUEST, ROLES.HOST, ROLES.ADMIN, ROLES.SUPER_ADMIN];

function Field({ label, children }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-extrabold uppercase tracking-wider text-muted mb-1">
        {label}
      </p>
      <div className="text-sm text-fg break-words">{children}</div>
    </div>
  );
}

export default function UserDetailClient({ initialUser }) {
  const { t } = useI18n();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();
  const { user: actor } = useAuth();

  /* ── Defensive state — safe against undefined initialUser ────────────── */
  const [user, setUser] = useState(initialUser ?? null);

  const [busy, setBusy] = useState(null);
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [roleOpen, setRoleOpen] = useState(false);
  const [newRole, setNewRole] = useState(() => initialUser?.role || '');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteMode, setDeleteMode] = useState('soft');
  const [impersonateOpen, setImpersonateOpen] = useState(false);
  const [impersonateReason, setImpersonateReason] = useState('');

  /* ── Empty state guard ──────────────────────────────────────────────── */
  if (!user) {
    return (
      <Container size="wide">
        <Stack size="lg" className="py-6 sm:py-8">
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-muted hover:text-fg"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {t('admin.userDetail.back')}
          </Link>
          <div className="text-center py-16 rounded-[var(--radius-md)] border border-border bg-bg">
            <UserIcon className="w-12 h-12 text-muted mx-auto mb-3" aria-hidden="true" />
            <p className="text-base font-bold text-fg">{t('errors.notFound')}</p>
          </div>
        </Stack>
      </Container>
    );
  }

  const isSelf = user.id === actor?.id;
  const isSuperAdmin = actor?.role === ROLES.SUPER_ADMIN;
  const isSuperTarget = user.role === ROLES.SUPER_ADMIN;
  const canDelete = isSuperAdmin && !isSelf && !isSuperTarget;
  const canChangeRole = isSuperAdmin && !isSelf;
  const canImpersonate = isSuperAdmin && !isSelf && user.status === 'active';

  const refresh = () => router.refresh();

  const submitSuspend = async () => {
    if (!reason.trim()) return;
    setBusy('suspend');
    try {
      await api.patch(`/admin/users/${user.id}/suspend`, { reason: reason.trim() });
      setUser((u) => ({ ...u, status: 'suspended' }));
      toast.success(t('admin.users.suspendSuccess'));
      setSuspendOpen(false);
      setReason('');
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const reactivate = async () => {
    const ok = await confirm({
      title: t('admin.users.confirmReactivateTitle'),
      description: t('admin.users.confirmReactivateDesc', {
        name: user.full_name || user.email,
      }),
      confirmLabel: t('admin.users.reactivate'),
      cancelLabel: t('admin.action.cancel'),
      variant: 'primary',
    });
    if (!ok) return;
    setBusy('reactivate');
    try {
      await api.patch(`/admin/users/${user.id}/reactivate`);
      setUser((u) => ({ ...u, status: 'active' }));
      toast.success(t('admin.users.reactivateSuccess'));
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const submitRoleChange = async () => {
    if (!newRole || newRole === user.role) return;
    setBusy('role');
    try {
      await api.patch(`/admin/users/${user.id}/role`, { role: newRole });
      setUser((u) => ({ ...u, role: newRole }));
      toast.success(t('admin.users.roleChangeSuccess'));
      setRoleOpen(false);
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const submitDelete = async () => {
    setBusy('delete');
    try {
      await api.delete(`/admin/users/${user.id}`, { json: { mode: deleteMode } });
      toast.success(t('admin.users.deleteSuccess'));
      router.push('/admin/users');
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const forceLogout = async () => {
    const ok = await confirm({
      title: t('admin.users.forceLogoutConfirmTitle'),
      description: t('admin.users.forceLogoutConfirmDesc', {
        name: user.full_name || user.email,
      }),
      confirmLabel: t('admin.users.forceLogout'),
      cancelLabel: t('admin.action.cancel'),
      variant: 'warning',
    });
    if (!ok) return;
    setBusy('forceLogout');
    try {
      await api.post(`/admin/users/${user.id}/force-logout`);
      toast.success(t('admin.users.forceLogoutSuccess'));
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const submitImpersonate = async () => {
    setBusy('impersonate');
    try {
      await api.post(`/auth/impersonate/${user.id}`, {
        reason: impersonateReason.trim() || undefined,
      });
      toast.success(
        t('admin.users.impersonateSuccess', { name: user.full_name || user.email })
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
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-muted hover:text-fg"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {t('admin.userDetail.back')}
          </Link>
          <AdminActionButton
            variant="default"
            size="sm"
            icon={RefreshCw}
            onClick={refresh}
          >
            {t('admin.action.refresh')}
          </AdminActionButton>
        </div>

        <div className="p-4 sm:p-5 rounded-[var(--radius-md)] border border-border bg-bg">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-12 h-12 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0">
                <UserIcon className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-extrabold text-fg truncate">
                  {user.full_name || user.email}
                </h1>
                <p className="text-sm text-muted truncate mt-1">{user.email}</p>
              </div>
            </div>
            <Link href={`/admin/users/${user.id}/edit`} className="shrink-0 self-start">
              <AdminActionButton variant="primary" size="md" icon={Pencil} as="span">
                {t('admin.userDetail.edit')}
              </AdminActionButton>
            </Link>
          </div>
        </div>

        <AdminSection
          title={t('admin.userDetail.sectionProfile')}
          icon={UserIcon}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label={t('admin.userDetail.fieldRole')}>{user.role}</Field>
            <Field label={t('admin.userDetail.fieldStatus')}>{user.status}</Field>
            <Field label={t('admin.userDetail.fieldLanguage')}>
              {user.preferred_lang}
            </Field>
            <Field label={t('admin.userDetail.fieldEmail')}>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
                {user.email}
              </span>
            </Field>
            <Field label={t('admin.userDetail.fieldPhone')}>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
                {user.phone || '—'}
              </span>
            </Field>
            <Field label={t('admin.userDetail.fieldId')}>
              <span className="font-mono text-xs">{user.id}</span>
            </Field>
            <Field label={t('admin.userDetail.fieldEmailVerified')}>
              {user.email_verified ? (
                <span className="inline-flex items-center gap-1 text-success-fg font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('admin.userDetail.yes')}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-muted">
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('admin.userDetail.no')}
                </span>
              )}
            </Field>
            <Field label={t('admin.userDetail.fieldPhoneVerified')}>
              {user.phone_verified ? (
                <span className="inline-flex items-center gap-1 text-success-fg font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('admin.userDetail.yes')}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-muted">
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('admin.userDetail.no')}
                </span>
              )}
            </Field>
            <Field label={t('admin.userDetail.fieldLastLogin')}>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
                {user.last_login_at
                  ? formatRelativeTime(user.last_login_at)
                  : t('admin.userDetail.never')}
              </span>
            </Field>
            <Field label={t('admin.userDetail.fieldCreated')}>
              {formatRelativeTime(user.created_at)}
            </Field>
          </div>
        </AdminSection>

        <AdminSection
          title={t('admin.userDetail.sectionStats')}
          icon={UsersIcon}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted mb-1">
                {t('admin.userDetail.statBookings')}
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-fg">
                {user.bookings_count ?? 0}
              </p>
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted mb-1">
                {t('admin.userDetail.statListings')}
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-fg">
                {user.listings_count ?? 0}
              </p>
            </div>
          </div>
        </AdminSection>

        {user.host_id && (
          <AdminSection
            title={t('admin.userDetail.sectionHost')}
            icon={HomeIcon}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label={t('admin.userDetail.hostVerification')}>
                {user.host_verification_status}
              </Field>
              <Field label={t('admin.userDetail.hostStatus')}>
                {user.host_status}
              </Field>
            </div>
            <div className="pt-2">
              <Link
                href={`/admin/hosts/${user.host_id}`}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-500 hover:underline min-h-[36px]"
              >
                <HomeIcon className="w-4 h-4" aria-hidden="true" />
                {t('admin.hostDetail.viewListings')}
              </Link>
            </div>
          </AdminSection>
        )}

        <AdminSection
          title={t('admin.userDetail.sectionActions')}
          icon={Shield}
        >
          <div className="flex flex-wrap gap-2">
            {canImpersonate && (
              <AdminActionButton
                variant="purple"
                size="md"
                icon={Shield}
                disabled={busy !== null}
                onClick={() => {
                  setImpersonateReason('');
                  setImpersonateOpen(true);
                }}
              >
                {t('admin.users.impersonate')}
              </AdminActionButton>
            )}
            {canChangeRole && (
              <AdminActionButton
                variant="default"
                size="md"
                icon={KeyRound}
                disabled={busy !== null}
                onClick={() => {
                  setNewRole(user.role);
                  setRoleOpen(true);
                }}
              >
                {t('admin.users.changeRole')}
              </AdminActionButton>
            )}
            <AdminActionButton
              variant="warning"
              size="md"
              icon={LogOut}
              disabled={busy !== null}
              onClick={forceLogout}
            >
              {t('admin.users.forceLogout')}
            </AdminActionButton>
            {user.status === 'active' ? (
              <AdminActionButton
                variant="default"
                size="md"
                icon={XCircle}
                disabled={busy !== null || isSelf}
                onClick={() => {
                  setReason('');
                  setSuspendOpen(true);
                }}
              >
                {t('admin.users.suspend')}
              </AdminActionButton>
            ) : (
              <AdminActionButton
                variant="success"
                size="md"
                icon={CheckCircle2}
                busy={busy === 'reactivate'}
                onClick={reactivate}
              >
                {t('admin.users.reactivate')}
              </AdminActionButton>
            )}
            {canDelete && (
              <AdminActionButton
                variant="danger"
                size="md"
                icon={Trash2}
                disabled={busy !== null}
                onClick={() => {
                  setDeleteMode('soft');
                  setDeleteOpen(true);
                }}
              >
                {t('admin.users.delete')}
              </AdminActionButton>
            )}
          </div>
        </AdminSection>
      </Stack>

      {suspendOpen && (
        <AdminModal
          title={t('admin.users.suspendTitle')}
          description={t('admin.users.suspendReasonDesc')}
          onClose={() => {
            setSuspendOpen(false);
            setReason('');
          }}
        >
          <ModalField label={t('admin.users.reasonLabel')} required>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-border rounded-md text-sm bg-bg text-fg focus:outline-none focus:ring-2 focus:ring-brand-500/35"
            />
          </ModalField>
          <ModalFooter>
            <AdminActionButton
              variant="default"
              size="md"
              onClick={() => {
                setSuspendOpen(false);
                setReason('');
              }}
            >
              {t('admin.action.cancel')}
            </AdminActionButton>
            <AdminActionButton
              variant="danger"
              size="md"
              busy={busy === 'suspend'}
              disabled={!reason.trim()}
              onClick={submitSuspend}
            >
              {t('admin.users.suspend')}
            </AdminActionButton>
          </ModalFooter>
        </AdminModal>
      )}

      {roleOpen && (
        <AdminModal
          title={t('admin.users.roleChangeTitle')}
          description={t('admin.users.roleChangeDesc', {
            name: user.full_name || user.email,
          })}
          onClose={() => setRoleOpen(false)}
        >
          <ModalField label={t('admin.users.roleLabel')}>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full min-h-[44px] px-3 border border-border rounded-md text-sm bg-bg text-fg"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </ModalField>
          <ModalFooter>
            <AdminActionButton
              variant="default"
              size="md"
              onClick={() => setRoleOpen(false)}
            >
              {t('admin.action.cancel')}
            </AdminActionButton>
            <AdminActionButton
              variant="primary"
              size="md"
              busy={busy === 'role'}
              disabled={newRole === user.role}
              onClick={submitRoleChange}
            >
              {t('admin.action.save')}
            </AdminActionButton>
          </ModalFooter>
        </AdminModal>
      )}

      {deleteOpen && (
        <AdminModal
          title={t('admin.users.deleteTitle')}
          description={t('admin.users.deleteDesc', {
            name: user.full_name || user.email,
          })}
          onClose={() => {
            setDeleteOpen(false);
            setDeleteMode('soft');
          }}
        >
          <div className="space-y-3">
            <DeleteModeOption
              mode="soft"
              selected={deleteMode === 'soft'}
              onSelect={() => setDeleteMode('soft')}
              title={t('admin.users.deleteModeSoft')}
              description={t('admin.users.deleteModeSoftDesc')}
            />
            <DeleteModeOption
              mode="hard"
              selected={deleteMode === 'hard'}
              onSelect={() => setDeleteMode('hard')}
              title={t('admin.users.deleteModeHard')}
              description={t('admin.users.deleteModeHardDesc')}
              danger
            />
          </div>
          <ModalFooter>
            <AdminActionButton
              variant="default"
              size="md"
              onClick={() => {
                setDeleteOpen(false);
                setDeleteMode('soft');
              }}
            >
              {t('admin.action.cancel')}
            </AdminActionButton>
            <AdminActionButton
              variant={deleteMode === 'hard' ? 'danger' : 'warning'}
              size="md"
              busy={busy === 'delete'}
              onClick={submitDelete}
            >
              {t('admin.users.delete')}
            </AdminActionButton>
          </ModalFooter>
        </AdminModal>
      )}

      {impersonateOpen && (
        <AdminModal
          title={t('admin.users.impersonateConfirmTitle')}
          description={t('admin.users.impersonateConfirmDesc', {
            name: user.full_name || user.email,
          })}
          onClose={() => {
            setImpersonateOpen(false);
            setImpersonateReason('');
          }}
        >
          <ModalField label={t('admin.users.impersonateReasonLabel')}>
            <textarea
              value={impersonateReason}
              onChange={(e) => setImpersonateReason(e.target.value)}
              rows={3}
              placeholder={t('admin.users.impersonateReasonPlaceholder')}
              className="w-full px-3 py-2 border border-border rounded-md text-sm bg-bg text-fg focus:outline-none focus:ring-2 focus:ring-brand-500/35"
            />
          </ModalField>
          <ModalFooter>
            <AdminActionButton
              variant="default"
              size="md"
              onClick={() => {
                setImpersonateOpen(false);
                setImpersonateReason('');
              }}
            >
              {t('admin.action.cancel')}
            </AdminActionButton>
            <AdminActionButton
              variant="purple"
              size="md"
              busy={busy === 'impersonate'}
              onClick={submitImpersonate}
            >
              {t('admin.users.impersonate')}
            </AdminActionButton>
          </ModalFooter>
        </AdminModal>
      )}
    </Container>
  );
}

function AdminModal({ title, description, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-overlay/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div className="w-full sm:max-w-md bg-bg border border-border rounded-t-2xl sm:rounded-[var(--radius-md)] shadow-modal max-h-[92vh] overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-lg font-extrabold text-fg">{title}</h2>
            {description && (
              <p className="text-sm text-muted mt-1 leading-relaxed">{description}</p>
            )}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function ModalField({ label, required = false, children }) {
  return (
    <div>
      <label className="block text-xs font-extrabold uppercase tracking-wider text-muted mb-1.5">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      {children}
    </div>
  );
}

function ModalFooter({ children }) {
  return (
    <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-border mt-4">
      {children}
    </div>
  );
}

function DeleteModeOption({ mode, selected, onSelect, title, description, danger = false }) {
  return (
    <label
      className={cn(
        'flex items-start gap-3 p-3 border rounded-md cursor-pointer transition-colors',
        selected
          ? danger
            ? 'border-danger bg-danger-bg/40'
            : 'border-brand-500 bg-brand-500/5'
          : 'border-border hover:border-fg/40'
      )}
    >
      <input
        type="radio"
        name="deleteMode"
        value={mode}
        checked={selected}
        onChange={onSelect}
        className="mt-1 w-4 h-4"
      />
      <div className="min-w-0 flex-1">
        <p className={cn('text-sm font-bold', danger ? 'text-danger-fg' : 'text-fg')}>
          {title}
        </p>
        <p className="text-xs text-muted mt-1 leading-relaxed">{description}</p>
      </div>
    </label>
  );
}