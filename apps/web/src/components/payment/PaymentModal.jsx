/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — PaymentModal
 * Path: apps/web/src/components/payment/PaymentModal.jsx
 *
 * Purpose:
 *   Two-step manual payment flow:
 *     1. Show bank accounts + ref + receipt upload
 *     2. Submit to /payments → close + redirect to booking page
 *
 * Soft-hold countdown:
 *   The booking carries `hold_expires_at` — a UTC timestamp set when the
 *   guest clicked Reserve. The modal shows a live countdown:
 *     "Complete payment within 29:45"
 *   If the timer hits zero before the guest uploads a receipt, the form
 *   disables and shows "Payment expired — book again". The booking will
 *   be auto-cancelled on the next read path (lazy sweeper), releasing the
 *   dates back into the pool.
 *
 *   For bookings already in `payment_review`, there's no timer — the
 *   countdown is suppressed (the guest has already paid; admin is reviewing).
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Clock, AlertCircle } from 'lucide-react';
import { useI18n } from '../../hooks/useI18n.js';
import { useToast } from '../../hooks/useToast.js';
import api from '../../lib/api.js';
import { Modal, Button, Input } from '../ui';
import BankAccountsList from './BankAccountsList.jsx';
import ReceiptUpload from './ReceiptUpload.jsx';

/**
 * Formats a millisecond duration as `MM:SS` for the countdown banner.
 * Returns "0:00" once expired.
 *
 * @param {number} msRemaining
 * @returns {string}
 */
function formatCountdown(msRemaining) {
  if (msRemaining <= 0) return '0:00';
  const totalSeconds = Math.floor(msRemaining / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Returns the remaining milliseconds until the hold expires, or `null` if
 * the booking has no hold timer (e.g. status is `payment_review`).
 *
 * @param {object|null} booking
 * @returns {number|null}
 */
function computeHoldRemainingMs(booking) {
  if (!booking?.hold_expires_at) return null;
  if (booking.status !== 'pending_payment') return null;
  const expiry = new Date(booking.hold_expires_at).getTime();
  if (Number.isNaN(expiry)) return null;
  return expiry - Date.now();
}

export default function PaymentModal({ open, onClose, booking }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();

  const [reference, setReference] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [remainingMs, setRemainingMs] = useState(() => computeHoldRemainingMs(booking));

  const amount = booking?.total || 0;
  const currency = booking?.currency || 'ETB';

  /* Live countdown — ticks every second while the modal is open and a hold
     timer is active. Stops once the timer hits zero (expired state). */
  useEffect(() => {
    if (!open) return undefined;

    const initial = computeHoldRemainingMs(booking);
    setRemainingMs(initial);

    if (initial === null) return undefined;

    const tick = () => {
      const next = computeHoldRemainingMs(booking);
      setRemainingMs(next);
    };
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [open, booking]);

  const holdExpired =
    remainingMs !== null && remainingMs <= 0;

  const hasActiveHold =
    remainingMs !== null && remainingMs > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (holdExpired) {
      toast.error(t('booking.payment.holdExpired'));
      return;
    }
    if (!reference.trim()) {
      toast.error(t('booking.payment.referenceRequired'));
      return;
    }
    if (!receipt) {
      toast.error(t('booking.payment.receiptRequired'));
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/payments', {
        booking_id: booking.id,
        method: 'bank_transfer',
        reference: reference.trim(),
        receipt_url: receipt.url,
        receipt_public_id: receipt.public_id,
        amount: Number(amount),
        currency,
      });
      toast.success(t('booking.payment.submitted'));
      onClose();
      router.push(`/bookings/${booking.id}`);
    } catch (err) {
      toast.error(err.message || t('booking.payment.submitFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('booking.payment.manualBankTitle')}
      description={t('booking.payment.manualBankSubtitle')}
      size="lg"
    >
      {/* Hold countdown — live timer while the guest still has time */}
      {hasActiveHold && (
        <div className="mb-4 p-3 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" aria-hidden="true" />
          <p className="text-xs font-bold text-amber-900 dark:text-amber-100">
            {t('booking.payment.holdCountdown', {
              time: formatCountdown(remainingMs),
            })}
          </p>
        </div>
      )}

      {/* Hold expired — replace form with an expired notice + retry CTA */}
      {holdExpired && (
        <div className="mb-4 p-4 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-700 dark:text-red-300 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-red-900 dark:text-red-100">
                {t('booking.payment.holdExpiredTitle')}
              </p>
              <p className="text-xs text-red-800 dark:text-red-200 mt-1">
                {t('booking.payment.holdExpiredDesc')}
              </p>
            </div>
          </div>
          <div className="mt-3">
            <Button
              type="button"
              variant="primary"
              size="md"
              fullWidth
              onClick={() => {
                onClose();
                router.push(`/stays/${booking.listing_id}`);
              }}
            >
              {t('booking.payment.bookAgain')}
            </Button>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="bg-neutral-50 dark:bg-neutral-800/50 p-3 rounded-md border border-border flex items-center justify-between mb-4">
        <div>
          <p className="text-[10px] font-bold text-muted uppercase">
            {t('booking.payment.bookingLabel')}
          </p>
          <p className="text-sm font-bold text-fg">{booking?.code}</p>
        </div>
        <p className="text-lg font-extrabold text-brand-500">
          {Number(amount).toLocaleString()} {currency}
        </p>
      </div>

      {/* Bank accounts */}
      <div className="mb-4">
        <p className="text-[10px] font-extrabold text-muted uppercase mb-2">
          1. {t('booking.payment.step1')}
        </p>
        <BankAccountsList />
      </div>

      {/* Form — hidden once the hold has expired */}
      {!holdExpired && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={t('booking.payment.step2')}
            placeholder={t('booking.payment.referencePlaceholder')}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            required
          />

          <div>
            <label className="block text-sm font-bold text-fg mb-1.5">
              {t('booking.payment.step3')}
            </label>
            <ReceiptUpload value={receipt} onChange={setReceipt} />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={submitting}
            leftIcon={ShieldCheck}
          >
            {t('booking.payment.confirmCta')}
          </Button>
        </form>
      )}
    </Modal>
  );
}