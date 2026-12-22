/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — Admin Listing Edit Client
 * Path: apps/web/src/app/(admin)/admin/listings/[id]/edit/_EditListingClient.jsx
 *
 * Purpose:
 *   Full God-mode listing edit. Every field in `adminListingEditSchema` is
 *   editable here:
 *     - Basics: title (en/am), description (en/am), property type, bedrooms,
 *               bathrooms, max_guests, furnished
 *     - Location: city, subcity, area, address, region_code, city_code,
 *                 subcity_code, woreda_code
 *     - Pricing: short_rate, long_rate, stay_type
 *     - Amenities: free-text comma-separated (validated against known set)
 *     - Images: reorder (left/right), delete, add by URL
 *     - Status & ownership: status, is_verified, host_id
 *
 * Image management:
 *   For the God-mode flow we accept adding images by URL + public_id
 *   (the listing's existing images are Unsplash URLs; uploads via Cloudinary
 *   go through the host wizard, not the admin edit — a cleaner separation).
 *   Reordering is up/down arrows — drag/drop is more polish than needed here.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, ArrowRight, Save, X, Plus,
  ChevronLeft, ChevronRight, Trash2, Image as ImageIcon,
} from 'lucide-react';
import { useI18n } from '@/hooks/useI18n.js';
import { useToast } from '@/hooks/useToast.js';
import { useConfirm } from '@/hooks/useConfirm.js';
import {
  PROPERTY_TYPE_VALUES,
  AMENITY_VALUES,
  LISTING_STATUS_VALUES,
} from '@marefiyaye/shared/constants';
import api from '@/lib/api.js';

const STAY_TYPE_OPTIONS = [
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'short_term', label: 'Short-term' },
  { value: 'long_term', label: 'Long-term' },
];

const STATUS_OPTIONS = LISTING_STATUS_VALUES;

function toNumberOrRaw(v) {
  if (v === '' || v === null || v === undefined) return '';
  const n = Number(v);
  return Number.isFinite(n) ? n : v;
}

export default function EditListingClient({ initialListing }) {
  const { t } = useI18n();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();

  const [form, setForm] = useState({
    title_en: initialListing.title_en || '',
    title_am: initialListing.title_am || '',
    description_en: initialListing.description_en || '',
    description_am: initialListing.description_am || '',
    city: initialListing.city || '',
    subcity: initialListing.subcity || '',
    area: initialListing.area || '',
    address: initialListing.address || '',
    region_code: initialListing.region_code || '',
    city_code: initialListing.city_code || '',
    subcity_code: initialListing.subcity_code || '',
    woreda_code: initialListing.woreda_code || '',
    property_type: initialListing.property_type || PROPERTY_TYPE_VALUES[0],
    bedrooms: initialListing.bedrooms ?? 1,
    bathrooms: initialListing.bathrooms ?? 1,
    max_guests: initialListing.max_guests ?? 1,
    is_furnished: !!initialListing.is_furnished,
    short_rate: initialListing.short_rate ?? 0,
    long_rate: initialListing.long_rate ?? 0,
    stay_type: initialListing.stay_type || 'hybrid',
    status: initialListing.status || 'draft',
    is_verified: !!initialListing.is_verified,
    host_id: initialListing.host_id || '',
    amenitiesText: Array.isArray(initialListing.amenities)
      ? initialListing.amenities.join(', ')
      : '',
  });

  const [images, setImages] = useState(Array.isArray(initialListing.images) ? initialListing.images : []);
  const [busy, setBusy] = useState(false);

  /* Add-image form fields */
  const [addImageOpen, setAddImageOpen] = useState(false);
  const [imgUrl, setImgUrl] = useState('');
  const [imgPublicId, setImgPublicId] = useState('');
  const [imgAlt, setImgAlt] = useState('');

  const updateField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const reorderImage = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    /* Recompute order field so persisted order matches array position */
    setImages(next.map((img, i) => ({ ...img, order: i })));
  };

  const removeImage = (index) => {
    const next = images.filter((_, i) => i !== index);
    setImages(next.map((img, i) => ({ ...img, order: i })));
  };

  const addImage = () => {
    if (!imgUrl.trim() || !imgPublicId.trim()) return;
    setImages((prev) => [
      ...prev,
      {
        url: imgUrl.trim(),
        public_id: imgPublicId.trim(),
        alt: imgAlt.trim(),
        order: prev.length,
      },
    ]);
    setImgUrl('');
    setImgPublicId('');
    setImgAlt('');
    setAddImageOpen(false);
  };

  const handleSave = async () => {
    setBusy(true);
    try {
      const amenities = form.amenitiesText
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);

      const payload = {
        title_en: form.title_en,
        title_am: form.title_am || undefined,
        description_en: form.description_en,
        description_am: form.description_am || undefined,
        city: form.city,
        subcity: form.subcity || undefined,
        area: form.area || undefined,
        address: form.address || undefined,
        region_code: form.region_code || undefined,
        city_code: form.city_code || undefined,
        subcity_code: form.subcity_code || undefined,
        woreda_code: form.woreda_code || undefined,
        property_type: form.property_type,
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        max_guests: Number(form.max_guests),
        is_furnished: !!form.is_furnished,
        short_rate: Number(form.short_rate),
        long_rate: Number(form.long_rate),
        stay_type: form.stay_type,
        status: form.status,
        is_verified: !!form.is_verified,
        host_id: form.host_id || undefined,
        amenities,
        images,
      };

      await api.patch(`/admin/listings/${initialListing.id}`, payload);
      toast.success(t('admin.listingEdit.saved'));
      router.push(`/admin/listings/${initialListing.id}`);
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
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-1 text-sm font-bold text-muted hover:text-fg"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('admin.listingDetail.back')}
        </button>
      </div>

      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-fg">{t('admin.listingEdit.title')}</h1>
        <p className="text-sm text-muted mt-1">{t('admin.listingEdit.subtitle')}</p>
      </div>

      {/* Basics */}
      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.listingEdit.sectionBasics')}
        </h2>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold mb-1">
                {t('admin.listingEdit.fieldTitleEn')} *
              </label>
              <input
                type="text"
                value={form.title_en}
                onChange={(e) => updateField('title_en', e.target.value)}
                className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg focus:outline-none focus:ring-2 focus:ring-brand-500/35"
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">
                {t('admin.listingEdit.fieldTitleAm')}
              </label>
              <input
                type="text"
                value={form.title_am}
                onChange={(e) => updateField('title_am', e.target.value)}
                className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg focus:outline-none focus:ring-2 focus:ring-brand-500/35"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">
              {t('admin.listingEdit.fieldDescriptionEn')} *
            </label>
            <textarea
              value={form.description_en}
              onChange={(e) => updateField('description_en', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-border rounded-md text-sm bg-bg focus:outline-none focus:ring-2 focus:ring-brand-500/35"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">
              {t('admin.listingEdit.fieldDescriptionAm')}
            </label>
            <textarea
              value={form.description_am}
              onChange={(e) => updateField('description_am', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-border rounded-md text-sm bg-bg focus:outline-none focus:ring-2 focus:ring-brand-500/35"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-bold mb-1">
                {t('admin.listingEdit.fieldPropertyType')}
              </label>
              <select
                value={form.property_type}
                onChange={(e) => updateField('property_type', e.target.value)}
                className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
              >
                {PROPERTY_TYPE_VALUES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">
                {t('admin.listingEdit.fieldBedrooms')}
              </label>
              <input
                type="number"
                min={1}
                value={form.bedrooms}
                onChange={(e) => updateField('bedrooms', toNumberOrRaw(e.target.value))}
                className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">
                {t('admin.listingEdit.fieldBathrooms')}
              </label>
              <input
                type="number"
                min={1}
                value={form.bathrooms}
                onChange={(e) => updateField('bathrooms', toNumberOrRaw(e.target.value))}
                className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">
                {t('admin.listingEdit.fieldMaxGuests')}
              </label>
              <input
                type="number"
                min={1}
                value={form.max_guests}
                onChange={(e) => updateField('max_guests', toNumberOrRaw(e.target.value))}
                className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_furnished}
              onChange={(e) => updateField('is_furnished', e.target.checked)}
              className="w-4 h-4"
            />
            {t('admin.listingEdit.fieldFurnished')}
          </label>
        </div>
      </section>

      {/* Location */}
      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.listingEdit.sectionLocation')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold mb-1">
              {t('admin.listingEdit.fieldCity')} *
            </label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => updateField('city', e.target.value)}
              className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">
              {t('admin.listingEdit.fieldSubcity')}
            </label>
            <input
              type="text"
              value={form.subcity}
              onChange={(e) => updateField('subcity', e.target.value)}
              className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">
              {t('admin.listingEdit.fieldArea')}
            </label>
            <input
              type="text"
              value={form.area}
              onChange={(e) => updateField('area', e.target.value)}
              className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">
              {t('admin.listingEdit.fieldAddress')}
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => updateField('address', e.target.value)}
              className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">
              {t('admin.listingEdit.fieldRegionCode')}
            </label>
            <input
              type="text"
              value={form.region_code}
              onChange={(e) => updateField('region_code', e.target.value)}
              placeholder="region:addis_ababa"
              className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg font-mono"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">
              {t('admin.listingEdit.fieldCityCode')}
            </label>
            <input
              type="text"
              value={form.city_code}
              onChange={(e) => updateField('city_code', e.target.value)}
              placeholder="city:hawassa"
              className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg font-mono"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">
              {t('admin.listingEdit.fieldSubcityCode')}
            </label>
            <input
              type="text"
              value={form.subcity_code}
              onChange={(e) => updateField('subcity_code', e.target.value)}
              placeholder="subcity:addis_ababa:bole"
              className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg font-mono"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">
              {t('admin.listingEdit.fieldWoredaCode')}
            </label>
            <input
              type="text"
              value={form.woreda_code}
              onChange={(e) => updateField('woreda_code', e.target.value)}
              placeholder="woreda:addis_ababa:01"
              className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg font-mono"
            />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.listingEdit.sectionPricing')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-bold mb-1">
              {t('admin.listingEdit.fieldShortRate')}
            </label>
            <input
              type="number"
              min={0}
              value={form.short_rate}
              onChange={(e) => updateField('short_rate', toNumberOrRaw(e.target.value))}
              className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">
              {t('admin.listingEdit.fieldLongRate')}
            </label>
            <input
              type="number"
              min={0}
              value={form.long_rate}
              onChange={(e) => updateField('long_rate', toNumberOrRaw(e.target.value))}
              className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">
              {t('admin.listingEdit.fieldStayType')}
            </label>
            <select
              value={form.stay_type}
              onChange={(e) => updateField('stay_type', e.target.value)}
              className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
            >
              {STAY_TYPE_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Amenities */}
      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.listingEdit.sectionAmenities')}
        </h2>
        <label className="block text-sm font-bold mb-1">Amenities</label>
        <input
          type="text"
          value={form.amenitiesText}
          onChange={(e) => updateField('amenitiesText', e.target.value)}
          placeholder="wifi, generator, parking, security"
          className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
        />
        <p className="text-xs text-muted mt-1">
          Comma-separated. Known values: {AMENITY_VALUES.join(', ')}
        </p>
      </section>

      {/* Images */}
      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted">
            {t('admin.listingEdit.sectionImages')}
          </h2>
          <button
            type="button"
            onClick={() => setAddImageOpen(true)}
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-border rounded-md text-xs font-bold hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <Plus className="w-3.5 h-3.5" />
            {t('admin.listingEdit.imageAdd')}
          </button>
        </div>
        <p className="text-xs text-muted mb-3">{t('admin.listingEdit.imagesHint')}</p>

        {images.length === 0 ? (
          <p className="text-sm text-muted">{t('admin.listingDetail.noImages')}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {images.map((img, i) => (
              <div
                key={img.public_id || i}
                className="flex items-center gap-3 p-2 border border-border rounded-md"
              >
                <div className="relative w-20 h-20 rounded-md overflow-hidden bg-neutral-100 dark:bg-neutral-800 shrink-0">
                  <Image
                    src={img.url}
                    alt={img.alt || 'Image'}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold truncate">
                    {i === 0 ? 'Cover' : `Image ${i + 1}`}
                  </p>
                  <p className="text-[10px] text-muted truncate">{img.url}</p>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={i === 0}
                    onClick={() => reorderImage(i, -1)}
                    className="w-7 h-7 rounded border border-border flex items-center justify-center disabled:opacity-30"
                    title={t('admin.listingEdit.imageMoveLeft')}
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={i === images.length - 1}
                    onClick={() => reorderImage(i, 1)}
                    className="w-7 h-7 rounded border border-border flex items-center justify-center disabled:opacity-30"
                    title={t('admin.listingEdit.imageMoveRight')}
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="w-7 h-7 rounded border border-border flex items-center justify-center text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                  title={t('admin.listingEdit.imageDelete')}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Status & ownership */}
      <section className="mb-6 p-4 rounded-lg border border-border bg-bg">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('admin.listingEdit.sectionStatus')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold mb-1">
              {t('admin.listingEdit.fieldStatus')}
            </label>
            <select
              value={form.status}
              onChange={(e) => updateField('status', e.target.value)}
              className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">
              {t('admin.listingEdit.fieldHostId')}
            </label>
            <input
              type="text"
              value={form.host_id}
              onChange={(e) => updateField('host_id', e.target.value)}
              className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg font-mono"
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer mt-4">
          <input
            type="checkbox"
            checked={form.is_verified}
            onChange={(e) => updateField('is_verified', e.target.checked)}
            className="w-4 h-4"
          />
          {t('admin.listingEdit.fieldVerified')}
        </label>
      </section>

      {/* Save bar */}
      <div className="flex justify-end gap-2 sticky bottom-0 bg-bg py-3 border-t border-border">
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
          disabled={busy}
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold rounded-md disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {busy ? t('admin.listingEdit.saving') : t('admin.listingEdit.save')}
        </button>
      </div>

      {/* Add image modal */}
      {addImageOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-bg border border-border rounded-lg shadow-modal w-full max-w-md p-6">
            <h2 className="text-lg font-bold mb-4">{t('admin.listingEdit.imageAdd')}</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-bold mb-1">URL *</label>
                <input
                  type="text"
                  value={imgUrl}
                  onChange={(e) => setImgUrl(e.target.value)}
                  placeholder={t('admin.listingEdit.imageAddUrlPlaceholder')}
                  className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg font-mono"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Public ID *</label>
                <input
                  type="text"
                  value={imgPublicId}
                  onChange={(e) => setImgPublicId(e.target.value)}
                  placeholder={t('admin.listingEdit.imageAddPublicIdPlaceholder')}
                  className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg font-mono"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Alt text</label>
                <input
                  type="text"
                  value={imgAlt}
                  onChange={(e) => setImgAlt(e.target.value)}
                  placeholder={t('admin.listingEdit.imageAddAltPlaceholder')}
                  className="w-full h-10 px-3 border border-border rounded-md text-sm bg-bg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <button
                type="button"
                onClick={() => {
                  setAddImageOpen(false);
                  setImgUrl('');
                  setImgPublicId('');
                  setImgAlt('');
                }}
                className="px-4 py-2 border border-border rounded-md text-sm font-bold"
              >
                {t('admin.action.cancel')}
              </button>
              <button
                type="button"
                onClick={addImage}
                disabled={!imgUrl.trim() || !imgPublicId.trim()}
                className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold rounded-md disabled:opacity-50"
              >
                {t('admin.listingEdit.imageAdd')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}