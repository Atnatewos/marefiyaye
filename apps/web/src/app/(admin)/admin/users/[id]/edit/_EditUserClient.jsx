/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin User Edit Client
 * Path: apps/web/src/app/(admin)/admin/users/[id]/edit/_EditUserClient.jsx
 *
 * Purpose:
 *   Edit a user's profile — full name, email, phone, preferred language.
 *   Role changes live on the detail page (higher-privilege action).
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { useToast } from '@/hooks/useToast.js';
import { useConfirm } from '@/hooks/useConfirm.js';
import api from '@/lib/api.js';

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'am', label: 'Amharic' },
];

export default function EditUserClient({ initialUser }) {
  const { t } = useI18n();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();

  const [form, setForm] = useState({
    full_name: initialUser.full_name || '',
    email: initialUser.email || '',
    phone: initialUser.phone || '',
    preferred_lang: initialUser.preferred_lang || 'en',
  });
  const [busy, setBusy] = useState(false);

  const updateField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const dirty =
    form.full_name !== (initialUser.full_name || '') ||
    form.email !== (initialUser.email || '') ||
    form.phone !== (initialUser.phone || '') ||
    form.preferred_lang !== (initialUser.preferred_lang || 'en');

  const handleSave = async () => {
    if (!dirty) return;
    setBusy(true);
    try {
      await api.patch(`/admin/users/${initialUser.id}`, form);
      toast.success(t('admin.userEdit.saved'));
      router.push(`/admin/users/${initialUser.id}`);
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(false);
    }
  };

  const handleBack = async () => {
    if (dirty) {
      const ok = await confirm({
        title: t('admin.userEdit.discardConfirmTitle'),
        description: t('admin.userEdit.discardConfirmDesc'),
        confirmLabel: t('admin.action.discardConfirm'),
        cancelLabel: t('admin.action.keepEditing'),
        variant: 'warning',
      });
      if (!ok) return;
    }
    router.push(`/admin/users/${initialUser.id}`);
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
          {t('admin.userDetail.back')}
        </button>
      </div>

      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-fg">{t('admin.userEdit.title')}</h1>
        <p className="text-sm text-muted mt-1">{t('admin.userEdit.subtitle')}</p>
      </div>

      <div className="space-y-4 p-4 rounded-lg border border-border bg-bg">
        <div>
          <label className="block text-sm font-bold mb-1">
            {t('admin.userEdit.fieldName')}
          </label>
          <input
            type="text"
            value={form.full_name}
            onChange={(e) => updateField('full_name', e.target.value)}
            className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg focus:outline-none focus:ring-2 focus:ring-brand-500/35"
          />
        </div>
        <div>
          <label className="block text-sm font-bold mb-1">
            {t('admin.userEdit.fieldEmail')}
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg focus:outline-none focus:ring-2 focus:ring-brand-500/35"
          />
        </div>
        <div>
          <label className="block text-sm font-bold mb-1">
            {t('admin.userEdit.fieldPhone')}
          </label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg focus:outline-none focus:ring-2 focus:ring-brand-500/35"
          />
        </div>
        <div>
          <label className="block text-sm font-bold mb-1">
            {t('admin.userEdit.fieldLanguage')}
          </label>
          <select
            value={form.preferred_lang}
            onChange={(e) => updateField('preferred_lang', e.target.value)}
            className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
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
            {busy ? t('admin.userEdit.saving') : t('admin.userEdit.save')}
          </button>
        </div>
      </div>
    </div>
  );
}