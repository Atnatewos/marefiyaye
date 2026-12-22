/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin Host Edit Client
 * Path: apps/web/src/app/(admin)/admin/hosts/[id]/edit/_EditHostClient.jsx
 *
 * Purpose:
 *   Edit a host profile — display_name, bio, avatar_url, status.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { useToast } from '@/hooks/useToast.js';
import { useConfirm } from '@/hooks/useConfirm.js';
import api from '@/lib/api.js';

export default function EditHostClient({ initialHost }) {
  const { t } = useI18n();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();

  const [form, setForm] = useState({
    display_name: initialHost.display_name || '',
    bio: initialHost.bio || '',
    avatar_url: initialHost.avatar_url || '',
    status: initialHost.status || 'active',
  });
  const [busy, setBusy] = useState(false);

  const updateField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const dirty =
    form.display_name !== (initialHost.display_name || '') ||
    form.bio !== (initialHost.bio || '') ||
    form.avatar_url !== (initialHost.avatar_url || '') ||
    form.status !== (initialHost.status || 'active');

  const handleSave = async () => {
    if (!dirty) return;
    setBusy(true);
    try {
      const payload = { ...form };
      if (!payload.avatar_url) delete payload.avatar_url;
      await api.patch(`/admin/hosts/${initialHost.id}`, payload);
      toast.success(t('admin.hostEdit.saved'));
      router.push(`/admin/hosts/${initialHost.id}`);
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(false);
    }
  };

    const handleBack = async () => {
    if (dirty) {
        const ok = await confirm({
        title: t('admin.listingEdit.discardConfirmTitle'),
        description: t('admin.listingEdit.discardConfirmDesc'),
        confirmLabel: t('admin.action.discardConfirm'),
        cancelLabel: t('admin.action.keepEditing'),
        variant: 'warning',
        });
        if (!ok) return;
    }
    router.push(`/admin/listings/${initialListing.id}`);
    };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-1 text-sm font-bold text-muted hover:text-fg"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('admin.hostDetail.back')}
        </button>
      </div>

      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-fg">{t('admin.hostEdit.title')}</h1>
        <p className="text-sm text-muted mt-1">{t('admin.hostEdit.subtitle')}</p>
      </div>

      <div className="space-y-4 p-4 rounded-lg border border-border bg-bg">
        <div>
          <label className="block text-sm font-bold mb-1">
            {t('admin.hostEdit.fieldDisplayName')}
          </label>
          <input
            type="text"
            value={form.display_name}
            onChange={(e) => updateField('display_name', e.target.value)}
            className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg focus:outline-none focus:ring-2 focus:ring-brand-500/35"
          />
        </div>
        <div>
          <label className="block text-sm font-bold mb-1">
            {t('admin.hostEdit.fieldBio')}
          </label>
          <textarea
            value={form.bio}
            onChange={(e) => updateField('bio', e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-border rounded-md text-sm bg-bg focus:outline-none focus:ring-2 focus:ring-brand-500/35"
          />
        </div>
        <div>
          <label className="block text-sm font-bold mb-1">
            {t('admin.hostEdit.fieldAvatar')}
          </label>
          <input
            type="text"
            value={form.avatar_url}
            onChange={(e) => updateField('avatar_url', e.target.value)}
            placeholder="https://…"
            className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg focus:outline-none focus:ring-2 focus:ring-brand-500/35"
          />
        </div>
        <div>
          <label className="block text-sm font-bold mb-1">
            {t('admin.hostEdit.fieldStatus')}
          </label>
          <select
            value={form.status}
            onChange={(e) => updateField('status', e.target.value)}
            className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
          >
            <option value="active">{t('admin.hostEdit.statusActive')}</option>
            <option value="suspended">{t('admin.hostEdit.statusSuspended')}</option>
          </select>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-border">
          <button
            type="button"
            onClick={handleBack}
            disabled={busy}
            className="px-4 py-2 border border-border rounded-md text-sm font-bold disabled:opacity-50"
          >
            {t('admin.action.cancel')}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={busy || !dirty}
            className="inline-flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold rounded-md disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {busy ? t('admin.hostEdit.saving') : t('admin.hostEdit.save')}
          </button>
        </div>
      </div>
    </div>
  );
}