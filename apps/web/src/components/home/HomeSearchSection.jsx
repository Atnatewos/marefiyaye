/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE WEB — HomeSearchSection
 * Path: apps/web/src/components/home/HomeSearchSection.jsx
 *
 * Purpose:
 *   The top-of-page search band. Just the SearchPill centered on white —
 *   no H1, no subhead, no marketing copy. The pill is self-explanatory.
 *
 *   An `sr-only` H1 is included for SEO — search engines see it, users
 *   don't. It reads: "Marefiyaye — Find homes in Ethiopia for any duration."
 *   This is the only place on the home page where the H1 exists; it's
 *   invisible visually but satisfies accessibility + SEO requirements.
 *
 *   Airbnb uses the same pattern — no visible H1 on their home page, but
 *   the document tree has a semantic heading for crawlers and screen
 *   readers.
 *
 *   Padding: tight (py-6 sm:py-8 lg:py-10) — not a hero, just a comfortable
 *   gutter above the city rows. The pill is what matters.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useI18n } from '@/hooks/useI18n.js';
import SearchBar from '@/components/search/SearchBar.jsx';

export default function HomeSearchSection() {
  const { t } = useI18n();

  return (
    <section className="bg-bg border-b border-border">
      <div className="max-w-[var(--content-max)] mx-auto px-[var(--gutter-mobile)] sm:px-[var(--gutter-tablet)] lg:px-[var(--gutter-desktop)]">
        {/* SEO / accessibility heading — invisible to users, read by crawlers
         * and screen readers. The visible UI is just the pill below. */}
        <h1 className="sr-only">
          {t('home.hero.title')}
        </h1>

        <div className="py-6 sm:py-8 lg:py-10">
          <SearchBar />
        </div>
      </div>
    </section>
  );
}