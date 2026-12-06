/**
 * English Locale — Bookings Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/en/bookings.js
 *
 * Purpose:
 *   Guest bookings dashboard strings. Note: The `bookings` object here
 *   is merged with the `bookings` object inside `booking.js`. The
 *   flattenObject helper handles the merge safely.
 */
export default {
  bookings: {
    filter: {
      all: 'Hunda',
      pending: 'Kaffaltii eegaa jira',
      review: 'Ilaalamaa jira',
      confirmed: 'Mirkanaa\'e',
      completed: 'Xumurame',
      cancelled: 'Haqame',
    },
    timeline: {
      created: 'Galmeen uumame',
      payment: 'Kaffaltiin dhiyaate',
      confirmed: 'Adminiin mirkanaa\'e',
      completed: 'Jireenyi xumurame',
    },
    empty: {
      title: 'Galmeen hin jiru',
      subtitle: 'Yeroo jireenya qabsiisitu, asitti mul\'ata. Qorachuu jalqabi!',
      cta: 'Jireenya qoradhu',
      filtered: 'Galmeen filannoo kanaan wal hin simu',
      filteredSubtitle: 'Filannoo biraa yaali yookaan galmee haaraa jalqabi.',
    },
    detail: {
      title: 'Ibsa galmee',
      awaitingPayment: 'Kaffaltii kee eegaa jira',
      awaitingPaymentDesc: 'Jijjiirama baankii xumuriitii nagahee kee dhiyeessi galmee kana mirkaneessuuf.',
      awaitingReview: 'Kaffaltiin dhiyaate — ilaalamaa jira',
      awaitingReviewDesc: 'Gareen keenya nagahee kee mirkaneessaa jira. Kun yeroo baay\'ee daqiiqaa muraasa fudhata.',
      viewListing: 'Galmee ilaali',
      checkIn: 'Seenaa',
      checkOut: 'Ba\'aa',
      guests: 'Keessattuu',
      payTitle: 'Kaffaltii kee xumuri',
      payDesc: 'Maallaqa waliigalaa gara herrega baankii keenyaatti jijjiiriitii nagahee kee fe\'i.',
      payCta: 'Kaffaltii xumuri',
    },
  },
};