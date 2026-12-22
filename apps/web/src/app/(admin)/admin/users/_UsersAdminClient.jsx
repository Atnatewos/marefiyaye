/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Users Admin Client (LIST PAGE)
 * Path: apps/web/src/app/(admin)/admin/users/_UsersAdminClient.jsx
 *
 * Purpose:
 *   Full God-mode user management LIST. Shows all users with search, filter
 *   pills, and per-row actions (view, edit, impersonate, change role, force
 *   logout, suspend, reactivate, delete).
 *
 *   This is the LIST — not the detail view. The detail view lives at
 *   apps/web/src/app/(admin)/admin/users/[id]/_UserDetailClient.jsx.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Eye, Pencil, Shield, KeyRound, Trash2, LogOut, RefreshCw,
  Search, Users as UsersIcon, UserCheck, UserX,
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
  { value: 'all', key: 'admin.users.title' },
  { value: 'super_admin', key: 'auth.role.superAdmin' },
  { value: 'admin', key: 'auth.role.admin' },
  { value: 'host', key: 'auth.role.host' },
  { value: 'guest', key: 'auth.role.guest' },
];

const ROLE_STYLES = {
  super_admin: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200',
  admin: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
  host: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200',
  guest: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200',
};

const STATUS_STYLES = {
  active: 'bg-success-bg text-success-fg',
  suspended: 'bg-danger-bg text-danger-fg',
  deleted: 'bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200',
};

const ROLE_OPTIONS = [ROLES.GUEST, ROLES.HOST, ROLES.ADMIN, ROLES.SUPER_ADMIN];

function RoleBadge({ role }) {
  return (
    <span
      className={cn(
        'inline-flex items-center text-xs font-bold px-2.5 py-0.5 rounded-full',
        ROLE_STYLES[role] || ROLE_STYLES.guest
      )}
    >
      {role}
    </span>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={cn(
        'inline-flex items-center text-xs font-bold px-2.5 py-0.5 rounded-full',
        STATUS_STYLES[status] || STATUS_STYLES.deleted
      )}
    >
      {status}
    </span>
  );
}

export default function UsersAdminClient({ initialUsers }) {
  const { t } = useI18n();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();
  const { user: actor } = useAuth();

  const isSuperAdmin = actor?.role === ROLES.SUPER_ADMIN;

  const [users, setUsers] = useState(initialUsers || []);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(null);

  const [suspendTarget, setSuspendTarget] = useState(null);
  const [reason, setReason] = useState('');
  const [roleTarget, setRoleTarget] = useState(null);
  const [newRole, setNewRole] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteMode, setDeleteMode] = useState('soft');
  const [impersonateTarget, setImpersonateTarget] = useState(null);
  const [impersonateReason, setImpersonateReason] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (filter !== 'all' && u.role !== filter) return false;
      if (q) {
        const hay = `${u.email || ''} ${u.full_name || ''} ${u.phone || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [users, filter, search]);

  const refresh = () => router.refresh();

  const reactivate = async (user) => {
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
    setBusy(user.id);
    try {
      await api.patch(`/admin/users/${user.id}/reactivate`);
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status: 'active' } : u))
      );
      toast.success(t('admin.users.reactivateSuccess'));
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const submitSuspend = async () => {
    if (!reason.trim() || !suspendTarget) return;
    setBusy(suspendTarget.id);
    try {
      await api.patch(`/admin/users/${suspendTarget.id}/suspend`, { reason: reason.trim() });
      setUsers((prev) =>
        prev.map((u) => (u.id === suspendTarget.id ? { ...u, status: 'suspended' } : u))
      );
      toast.success(t('admin.users.suspendSuccess'));
      setSuspendTarget(null);
      setReason('');
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const submitRoleChange = async () => {
    if (!roleTarget || !newRole) return;
    setBusy(roleTarget.id);
    try {
      await api.patch(`/admin/users/${roleTarget.id}/role`, { role: newRole });
      setUsers((prev) =>
        prev.map((u) => (u.id === roleTarget.id ? { ...u, role: newRole } : u))
      );
      toast.success(t('admin.users.roleChangeSuccess'));
      setRoleTarget(null);
      setNewRole('');
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const submitDelete = async () => {
    if (!deleteTarget) return;
    setBusy(deleteTarget.id);
    try {
      await api.delete(`/admin/users/${deleteTarget.id}`, { json: { mode: deleteMode } });
      if (deleteMode === 'hard') {
        setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      } else {
        setUsers((prev) =>
          prev.map((u) => (u.id === deleteTarget.id ? { ...u, status: 'deleted' } : u))
        );
      }
      toast.success(t('admin.users.deleteSuccess'));
      setDeleteTarget(null);
      setDeleteMode('soft');
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const forceLogout = async (user) => {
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
    setBusy(user.id);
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
    if (!impersonateTarget) return;
    setBusy(impersonateTarget.id);
    try {
      await api.post(`/auth/impersonate/${impersonateTarget.id}`, {
        reason: impersonateReason.trim() || undefined,
      });
      toast.success(
        t('admin.users.impersonateSuccess', {
          name: impersonateTarget.full_name || impersonateTarget.email,
        })
      );
      setImpersonateTarget(null);
      setImpersonateReason('');
      window.location.assign('/');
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
              {t('admin.users.title')}
            </h1>
            <p className="text-sm text-muted mt-1">{t('admin.users.subtitle')}</p>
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
              placeholder={t('admin.users.searchPlaceholder')}
              className="w-full min-h-[44px] pl-10 pr-3 border border-border rounded-md text-sm bg-bg text-fg focus:outline-none focus:ring-2 focus:ring-brand-500/35 focus:border-brand-500"
              aria-label={t('admin.users.searchPlaceholder')}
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
            <p className="text-base font-bold text-fg">{t('admin.users.title')}</p>
            <p className="text-sm text-muted mt-1 max-w-sm mx-auto">
              {t('admin.users.searchPlaceholder')}
            </p>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="space-y-2">
            {filtered.map((user) => {
              const isBusy = busy === user.id;
              const isSelf = user.id === actor?.id;
              const isSuperTarget = user.role === ROLES.SUPER_ADMIN;
              const canDelete = isSuperAdmin && !isSelf && !isSuperTarget;
              const canChangeRole = isSuperAdmin && !isSelf;
              const canImpersonate =
                isSuperAdmin && !isSelf && user.status === 'active';

              return (
                <div
                  key={user.id}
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
                        <RoleBadge role={user.role} />
                        <StatusBadge status={user.status} />
                      </div>
                      <p className="font-bold text-fg truncate text-sm sm:text-base">
                        {user.full_name || user.email}
                      </p>
                      <p className="text-xs text-muted truncate">{user.email}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link href={`/admin/users/${user.id}`}>
                      <AdminActionButton variant="default" size="sm" icon={Eye} as="span">
                        {t('admin.users.view')}
                      </AdminActionButton>
                    </Link>
                    <Link href={`/admin/users/${user.id}/edit`}>
                      <AdminActionButton variant="default" size="sm" icon={Pencil} as="span">
                        {t('admin.users.edit')}
                      </AdminActionButton>
                    </Link>

                    {canImpersonate && (
                      <AdminActionButton
                        variant="purple"
                        size="sm"
                        icon={Shield}
                        busy={isBusy}
                        onClick={() => {
                          setImpersonateReason('');
                          setImpersonateTarget(user);
                        }}
                      >
                        {t('admin.users.impersonate')}
                      </AdminActionButton>
                    )}

                    {canChangeRole && (
                      <AdminActionButton
                        variant="default"
                        size="sm"
                        icon={KeyRound}
                        disabled={isBusy}
                        onClick={() => {
                          setNewRole(user.role);
                          setRoleTarget(user);
                        }}
                      >
                        {t('admin.users.changeRole')}
                      </AdminActionButton>
                    )}

                    <AdminActionButton
                      variant="warning"
                      size="sm"
                      icon={LogOut}
                      disabled={isBusy}
                      onClick={() => forceLogout(user)}
                    >
                      {t('admin.users.forceLogout')}
                    </AdminActionButton>

                    {user.status === 'active' ? (
                      <AdminActionButton
                        variant="default"
                        size="sm"
                        icon={UserX}
                        disabled={isBusy || isSelf}
                        onClick={() => {
                          setReason('');
                          setSuspendTarget(user);
                        }}
                      >
                        {t('admin.users.suspend')}
                      </AdminActionButton>
                    ) : (
                      <AdminActionButton
                        variant="success"
                        size="sm"
                        icon={UserCheck}
                        busy={isBusy}
                        onClick={() => reactivate(user)}
                      >
                        {t('admin.users.reactivate')}
                      </AdminActionButton>
                    )}

                    {canDelete && (
                      <AdminActionButton
                        variant="danger"
                        size="sm"
                        icon={Trash2}
                        disabled={isBusy}
                        onClick={() => {
                          setDeleteMode('soft');
                          setDeleteTarget(user);
                        }}
                      >
                        {t('admin.users.delete')}
                      </AdminActionButton>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {suspendTarget !== null && (
          <AdminModal onClose={() => { setSuspendTarget(null); setReason(''); }}>
            <ModalHeader
              title={t('admin.users.suspendTitle')}
              description={t('admin.users.suspendReasonDesc')}
            />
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
                onClick={() => { setSuspendTarget(null); setReason(''); }}
              >
                {t('admin.action.cancel')}
              </AdminActionButton>
              <AdminActionButton
                variant="danger"
                size="md"
                busy={busy === suspendTarget.id}
                disabled={!reason.trim()}
                onClick={submitSuspend}
              >
                {t('admin.users.suspend')}
              </AdminActionButton>
            </ModalFooter>
          </AdminModal>
        )}

        {roleTarget !== null && (
          <AdminModal onClose={() => { setRoleTarget(null); setNewRole(''); }}>
            <ModalHeader
              title={t('admin.users.roleChangeTitle')}
              description={t('admin.users.roleChangeDesc', {
                name: roleTarget.full_name || roleTarget.email,
              })}
            />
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
                onClick={() => { setRoleTarget(null); setNewRole(''); }}
              >
                {t('admin.action.cancel')}
              </AdminActionButton>
              <AdminActionButton
                variant="primary"
                size="md"
                busy={busy === roleTarget.id}
                disabled={!newRole || newRole === roleTarget.role}
                onClick={submitRoleChange}
              >
                {t('admin.action.save')}
              </AdminActionButton>
            </ModalFooter>
          </AdminModal>
        )}

        {deleteTarget !== null && (
          <AdminModal onClose={() => { setDeleteTarget(null); setDeleteMode('soft'); }}>
            <ModalHeader
              title={t('admin.users.deleteTitle')}
              description={t('admin.users.deleteDesc', {
                name: deleteTarget.full_name || deleteTarget.email,
              })}
            />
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
                onClick={() => { setDeleteTarget(null); setDeleteMode('soft'); }}
              >
                {t('admin.action.cancel')}
              </AdminActionButton>
              <AdminActionButton
                variant={deleteMode === 'hard' ? 'danger' : 'warning'}
                size="md"
                busy={busy === deleteTarget.id}
                onClick={submitDelete}
              >
                {t('admin.users.delete')}
              </AdminActionButton>
            </ModalFooter>
          </AdminModal>
        )}

        {impersonateTarget !== null && (
          <AdminModal onClose={() => { setImpersonateTarget(null); setImpersonateReason(''); }}>
            <ModalHeader
              title={t('admin.users.impersonateConfirmTitle')}
              description={t('admin.users.impersonateConfirmDesc', {
                name: impersonateTarget.full_name || impersonateTarget.email,
              })}
            />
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
                onClick={() => { setImpersonateTarget(null); setImpersonateReason(''); }}
              >
                {t('admin.action.cancel')}
              </AdminActionButton>
              <AdminActionButton
                variant="purple"
                size="md"
                busy={busy === impersonateTarget.id}
                onClick={submitImpersonate}
              >
                {t('admin.users.impersonate')}
              </AdminActionButton>
            </ModalFooter>
          </AdminModal>
        )}
      </Stack>
    </Container>
  );
}

function AdminModal({ children, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-overlay/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div className="w-full sm:max-w-md bg-bg border border-border rounded-t-2xl sm:rounded-[var(--radius-md)] shadow-modal max-h-[92vh] overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">{children}</div>
      </div>
    </div>
  );
}

function ModalHeader({ title, description }) {
  return (
    <div>
      <h2 className="text-lg font-extrabold text-fg">{title}</h2>
      {description && (
        <p className="text-sm text-muted mt-1 leading-relaxed">{description}</p>
      )}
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