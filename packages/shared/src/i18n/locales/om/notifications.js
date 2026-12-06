/**
 * English Locale — Notifications Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/en/notifications.js
 * Scope: in-app notification titles + bodies (rendered in the user's language).
 */
export default {
  notifications: {
    booking: {
      created: {
        title: 'Galmeen fudhatame',
        body: 'Galmeen kee {listing}f qophaa\'e. Maaloo kaffaltii xumuri.',
      },
      confirmed: {
        title: 'Galmeen mirkanaa\'e',
        body: 'Jireenyi kee {listing}tti mirkanaa\'e. Imala gaarii qabaadhu!',
      },
      cancelled: {
        title: 'Galmeen haqame',
        body: 'Galmeen kee {listing}f haqame.',
      },
      completed: {
        title: 'Jireenyi xumurame',
        body: ' {listing}tti jiraachuu keetiif galatoomi. Yaada kee nu barbaanna.',
      },
    },
    payment: {
      submitted: {
        title: 'Kaffaltiin dhiyaate',
        body: 'Nagahee kaffaltii kee nu fudhanne. Gareen keenya mirkaneessaa jira.',
      },
      verified: {
        title: 'Kaffaltiin mirkanaa\'e',
        body: 'Kaffaltiin kee {amount} ETB mirkanaa\'e. Galmeen mirkanaa\'e.',
      },
      rejected: {
        title: 'Kaffaltiin fudhatame',
        body: 'Kaffaltiin kee hin mirkanaa\'ne. Sababa: {reason}',
      },
    },
    listing: {
      approved: {
        title: 'Galmeen fudhatame',
        body: 'Galmeen kee "{listing}" amma MAREFIYAYE irratti mul\'ata.',
      },
      rejected: {
        title: 'Galmeen fudhatame',
        body: 'Galmeen kee "{listing}" fudhatame. Sababa: {reason}',
      },
    },
    host: {
      verified: {
        title: 'Abbaa qabeenyaan mirkanaa\'e',
        body: 'Herrega abbootii qabeenyaa kee mirkanaa\'e. Qabeenya galmeessuu dandeessa.',
      },
      rejected: {
        title: 'Mirkaneessi abbaa qabeenyaa fudhatame',
        body: 'Mirkaneessi abbaa qabeenyaa kee fudhatame. Sababa: {reason}',
      },
    },
    broadcast: {
      title: 'Beeksisa',
      body: '{message}',
    },
    system: {
      title: 'Sirna',
      body: '{message}',
      maintenanceSoon: {
        title: 'Suphaa yeroo murtaa\'e',
        body: 'MAREFIYAYE {time} irratti suphaa jala jiraata. Tajaajilli laafaa ta\'uu danda\'a.',
      },
    },
  },
};