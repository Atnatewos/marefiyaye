/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — SearchPillWhen
 * Path: apps/web/src/components/search/SearchPillWhen.jsx
 *
 * Purpose:
 *   The "When" segment panel. Reads draft, updates draft, no navigation.
 *   No "Apply" button — the pick is instant. The URL is only committed when
 *   the parent Search button is clicked.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useSearchParams } from 'next/navigation';
import dayjs from 'dayjs';
import { useI18n } from '../../hooks/useI18n.js';
import Calendar from '../booking/Calendar.jsx';
import { cn } from '../../lib/utils.js';

const DURATION_PRESETS = [1, 3, 6, 12];

export default function SearchPillWhen({ value, onChange, onClose }) {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode') || 'all';
  const isLong = mode === 'long';

  const checkIn = value.check_in ? dayjs(value.check_in).toDate() : null;
  const checkOut = value.check_out ? dayjs(value.check_out).toDate() : null;
  const months = Number(value.months) || 6;

  const handleCalendarChange = ({ checkIn: ci, checkOut: co }) => {
    onChange({
      ...value,
      check_in: ci ? dayjs(ci).format('YYYY-MM-DD') : '',
      check_out: isLong ? '' : (co ? dayjs(co).format('YYYY-MM-DD') : ''),
    });
  };

  const setMonths = (m) => {
    onChange({
      ...value,
      check_in: '',
      check_out: '',
      months: String(m),
    });
  };

  const clear = () => {
    onChange({ ...value, check_in: '', check_out: '', months: '' });
  };

  return (
    <div className="p-4 space-y-4">
      {/* Long-term duration presets */}
      {isLong && (
        <div>
          <p className="text-xs font-extrabold text-fg uppercase tracking-wider mb-2">
            {t('searchWhen.duration')}
          </p>
          <div className="flex flex-wrap gap-2">
            {DURATION_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setMonths(preset)}
                className={cn(
                  'px-4 py-2 rounded-full border text-xs font-bold transition-colors',
                  months === preset
                    ? 'bg-brand-500 border-brand-500 text-white'
                    : 'border-border text-fg hover:border-fg'
                )}
              >
                {preset} {preset === 1 ? t('common.unit.month') : t('common.unit.months')}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Calendar — instant pick, no apply */}
      <Calendar
        checkIn={checkIn}
        checkOut={isLong ? null : checkOut}
        onChange={handleCalendarChange}
      />

      {/* Clear — the only control besides the calendar */}
      <div className="flex items-center justify-end pt-2 border-t border-border">
        <button
          type="button"
          onClick={clear}
          className="text-xs font-bold text-muted hover:text-fg transition-colors"
        >
          {t('common.button.clear')}
        </button>
      </div>
    </div>
  );
}