/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — SearchPillWho
 * Path: apps/web/src/components/search/SearchPillWho.jsx
 *
 * Purpose:
 *   The "Who" segment panel. Reads draft, updates draft. Reuses the existing
 *   GuestPicker. No Done button — the counters update the draft live and the
 *   parent Search button commits the draft to URL.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import GuestPicker from '../booking/GuestPicker.jsx';

export default function SearchPillWho({ value, onChange, onClose }) {
  const handleChange = (nextGuests) => {
    onChange({ ...value, guests: nextGuests });
  };

  return (
    <div className="p-4">
      <GuestPicker
        value={value.guests}
        onChange={handleChange}
        onDone={onClose}
        maxGuests={16}
      />
    </div>
  );
}