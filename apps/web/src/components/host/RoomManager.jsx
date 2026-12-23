/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — RoomManager
 * Path: apps/web/src/components/host/RoomManager.jsx
 *
 * Purpose:
 *   The "manage rooms" panel for per-unit listings on the host dashboard.
 *   Shows the current rooms and provides add/edit/delete/reorder actions.
 *
 *   Category field (Option 4):
 *     Each room carries an optional `category` (Standard | Deluxe | Suite |
 *     Premium | Other) — used by the public RoomPicker to group rooms into
 *     accordion sections. Null → "All Rooms" fallback.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Plus, Pencil, Trash2, ChevronUp, ChevronDown, Bed, Bath, Users } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { useToast } from '@/hooks/useToast.js';
import { useConfirm } from '@/hooks/useConfirm.js';
import {
  listingUnitCreateSchema,
  listingUnitUpdateSchema,
  safeParseWithI18nKeys,
} from '@marefiyaye/shared/validators';
import { UNIT_CATEGORY_VALUES } from '@marefiyaye/shared/constants';
import { Button, Input, Textarea } from '@/components/ui';
import api from '@/lib/api.js';
import { cn } from '@/lib/utils.js';

const BLANK = {
  title_en: '',
  title_am: '',
  description_en: '',
  category: null,
  nightly_rate: '',
  monthly_rate: '',
  max_guests: 2,
  bedrooms: 1,
  bathrooms: 1,
  is_active: true,
};

export default function RoomManager({ listingId, initialUnits = [] }) {
  const { t, lang } = useI18n();
  const toast = useToast();
  const confirm = useConfirm();

  const [units, setUnits] = useState(initialUnits);
  const [busy, setBusy] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(BLANK);

  useEffect(() => {
    setUnits(initialUnits);
  }, [initialUnits]);

  const openNew = () => {
    setForm(BLANK);
    setModal('new');
  };

  const openEdit = (unit) => {
    setForm({
      title_en: unit.title_en || '',
      title_am: unit.title_am || '',
      description_en: unit.description_en || '',
      category: unit.category || null,
      nightly_rate: unit.nightly_rate ?? '',
      monthly_rate: unit.monthly_rate ?? '',
      max_guests: unit.max_guests ?? 2,
      bedrooms: unit.bedrooms ?? 1,
      bathrooms: unit.bathrooms ?? 1,
      is_active: unit.is_active !== false,
    });
    setModal(unit.id);
  };

  const closeModal = () => {
    setModal(null);
    setForm(BLANK);
  };

  const submit = async () => {
    const payload = {
      ...form,
      nightly_rate: Number(form.nightly_rate),
      monthly_rate: Number(form.monthly_rate),
      max_guests: Number(form.max_guests),
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
    };

    const schema = modal === 'new' ? listingUnitCreateSchema : listingUnitUpdateSchema;
    const parsed = safeParseWithI18nKeys(schema, payload);
    if (!parsed.success) {
      toast.error(t(parsed.error));
      return;
    }

    setBusy(modal);
    try {
      if (modal === 'new') {
        const { data } = await api.post(`/host/listings/${listingId}/units`, parsed.data);
        setUnits((prev) => [...prev, data.unit]);
      } else {
        const { data } = await api.patch(
          `/host/listings/${listingId}/units/${modal}`,
          parsed.data
        );
        setUnits((prev) => prev.map((u) => (u.id === modal ? data.unit : u)));
      }
      toast.success(t('host.roomManager.saved'));
      closeModal();
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const remove = async (unit) => {
    const ok = await confirm({
      title: t('host.roomManager.deleteConfirmTitle'),
      description: t('host.roomManager.deleteConfirmDesc', { title: unit.title_en }),
      confirmLabel: t('host.roomManager.delete'),
      cancelLabel: t('admin.action.cancel'),
      variant: 'danger',
    });
    if (!ok) return;
    setBusy(unit.id);
    try {
      await api.delete(`/host/listings/${listingId}/units/${unit.id}`);
      setUnits((prev) => prev.filter((u) => u.id !== unit.id));
      toast.success(t('host.roomManager.deleted'));
    } catch (err) {
      toast.error(err.message || 'errors.generic');
    } finally {
      setBusy(null);
    }
  };

  const move = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= units.length) return;
    const next = [...units];
    [next[index], next[target]] = [next[target], next[index]];
    setUnits(next);
    try {
      await api.patch(`/host/listings/${listingId}/units/reorder`, {
        ordered_ids: next.map((u) => u.id),
      });
    } catch {
      /* Optimistic — server will sync on next refresh */
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-fg">
            {t('host.roomManager.title')}
          </h2>
          <p className="text-xs text-muted mt-1">
            {t('host.roomManager.subtitle', { count: units.length })}
          </p>
        </div>
        <Button variant="primary" size="md" leftIcon={Plus} onClick={openNew}>
          {t('host.roomManager.add')}
        </Button>
      </div>

      {units.length === 0 ? (
        <div className="text-center py-12 rounded-[var(--radius-md)] border border-border bg-bg">
          <Bed className="w-10 h-10 text-muted mx-auto mb-3" />
          <p className="text-sm font-bold text-fg">
            {t('host.roomManager.empty')}
          </p>
          <p className="text-xs text-muted mt-1 max-w-sm mx-auto">
            {t('host.roomManager.emptyDesc')}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {units.map((unit, i) => {
            const image = unit.images?.[0]?.url || '';
            const title =
              lang === 'am' && unit.title_am ? unit.title_am : unit.title_en;
            return (
              <div
                key={unit.id}
                className={cn(
                  'flex flex-col sm:flex-row gap-3 p-3 rounded-[var(--radius-md)] border border-border bg-bg',
                  !unit.is_active && 'opacity-60'
                )}
              >
                <div className="relative w-full sm:w-24 h-24 rounded-md overflow-hidden bg-neutral-100 dark:bg-neutral-800 shrink-0">
                  {image ? (
                    <Image
                      src={image}
                      alt={title}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted">
                      <Bed className="w-6 h-6" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span
                      className={cn(
                        'inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full',
                        unit.is_active
                          ? 'bg-success-bg text-success-fg'
                          : 'bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200'
                      )}
                    >
                      {unit.is_active
                        ? t('host.roomManager.active')
                        : t('host.roomManager.inactive')}
                    </span>
                    {unit.category && (
                      <span className="inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-100 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300">
                        {unit.category}
                      </span>
                    )}
                  </div>
                  <p className="font-bold text-fg truncate text-sm">{title}</p>
                  <div className="flex items-center gap-3 text-xs text-muted mt-1 flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <Bed className="w-3 h-3" />
                      {unit.bedrooms}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Bath className="w-3 h-3" />
                      {unit.bathrooms}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {unit.max_guests}
                    </span>
                    <span className="font-bold text-fg">
                      {Number(unit.nightly_rate).toLocaleString()} ETB /{' '}
                      {t('common.unit.night')}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap sm:flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    className="w-9 h-9 rounded-md border border-border flex items-center justify-center disabled:opacity-30"
                    aria-label="Move up"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, 1)}
                    disabled={i === units.length - 1}
                    className="w-9 h-9 rounded-md border border-border flex items-center justify-center disabled:opacity-30"
                    aria-label="Move down"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex gap-2 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={Pencil}
                    onClick={() => openEdit(unit)}
                  >
                    {t('host.roomManager.edit')}
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    leftIcon={Trash2}
                    onClick={() => remove(unit)}
                  >
                    {t('host.roomManager.delete')}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal !== null && (
        <div
          className="fixed inset-0 z-50 bg-overlay/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="w-full sm:max-w-lg bg-bg border border-border rounded-t-2xl sm:rounded-[var(--radius-md)] shadow-modal max-h-[92vh] overflow-hidden flex flex-col">
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-fg">
                {modal === 'new'
                  ? t('host.roomManager.add')
                  : t('host.roomManager.edit')}
              </h2>

              <Input
                label={t('host.roomManager.fieldTitleEn')}
                value={form.title_en}
                onChange={(e) => setForm((f) => ({ ...f, title_en: e.target.value }))}
                required
              />
              <Input
                label={t('host.roomManager.fieldTitleAm')}
                value={form.title_am}
                onChange={(e) => setForm((f) => ({ ...f, title_am: e.target.value }))}
              />

              {/* Category dropdown — used by the public RoomPicker accordion */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-fg">
                  {t('host.roomManager.fieldCategory')}
                </label>
                <select
                  value={form.category || ''}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value || null }))
                  }
                  className="w-full h-11 rounded-md border border-border bg-bg text-fg text-sm px-3"
                >
                  <option value="">
                    {t('host.roomManager.fieldCategoryPlaceholder')}
                  </option>
                  {UNIT_CATEGORY_VALUES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <Textarea
                label={t('host.roomManager.fieldDescriptionEn')}
                value={form.description_en}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description_en: e.target.value }))
                }
                rows={2}
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label={t('host.roomManager.fieldNightlyRate')}
                  type="number"
                  min={0}
                  value={form.nightly_rate}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, nightly_rate: e.target.value }))
                  }
                  required
                />
                <Input
                  label={t('host.roomManager.fieldMonthlyRate')}
                  type="number"
                  min={0}
                  value={form.monthly_rate}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, monthly_rate: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <Input
                  label={t('host.roomManager.fieldMaxGuests')}
                  type="number"
                  min={1}
                  value={form.max_guests}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, max_guests: e.target.value }))
                  }
                />
                <Input
                  label={t('host.roomManager.fieldBedrooms')}
                  type="number"
                  min={1}
                  value={form.bedrooms}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, bedrooms: e.target.value }))
                  }
                />
                <Input
                  label={t('host.roomManager.fieldBathrooms')}
                  type="number"
                  min={1}
                  value={form.bathrooms}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, bathrooms: e.target.value }))
                  }
                />
              </div>

              <label className="flex items-center gap-2 text-sm font-semibold text-fg cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, is_active: e.target.checked }))
                  }
                  className="w-4 h-4"
                />
                {t('host.roomManager.fieldActive')}
              </label>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-border">
                <Button type="button" variant="secondary" onClick={closeModal}>
                  {t('common.button.cancel')}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  loading={busy === modal}
                  onClick={submit}
                >
                  {t('common.button.save')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}