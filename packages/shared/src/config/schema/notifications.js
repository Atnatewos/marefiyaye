/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE — Notifications Settings Schema
 * Path: packages/shared/src/config/schema/notifications.js
 *
 * Purpose:
 *   Controls notification behavior from the God Panel. Every flag here is
 *   read by the notification service at dispatch time. No code change
 *   needed to toggle a notification type on or off.
 *
 *   Each key here is intentionally boolean because notifications are a
 *   feature-flag surface, not a configurable parameter surface. If you
 *   need to change copy, change the i18n dictionaries.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export default [
  {
    key: 'notifications.in_app_enabled',
    type: 'bool',
    default: true,
    category: 'notifications',
    label_en: 'Enable in-app notifications',
    label_am: 'የውስጠ-መተግበሪያ ማሳወቂያዎችን ይንቁ',
    description: 'Master toggle for the bell icon and notifications page.',
    is_public: false,
  },
  {
    key: 'notifications.email_enabled',
    type: 'bool',
    default: false,
    category: 'notifications',
    label_en: 'Enable email notifications',
    label_am: 'የኢሜይል ማሳወቂያዎችን ይንቁ',
    description: 'Requires an email provider to be configured on the server.',
    is_public: false,
  },
  {
    key: 'notifications.poll_interval_ms',
    type: 'number',
    default: 30000,
    category: 'notifications',
    label_en: 'Poll interval (ms)',
    label_am: 'የማሳወቂያ ማሻሻያ ጊዜ (ms)',
    description: 'How often the frontend polls for new unread notifications.',
    is_public: true,
    validator: (value) =>
      typeof value === 'number' && value >= 5000 && value <= 300000,
  },
  {
    key: 'notifications.page_size',
    type: 'number',
    default: 20,
    category: 'notifications',
    label_en: 'Notifications per page',
    label_am: 'በአንድ ገጽ የሚታዩ ማሳወቂያዎች',
    is_public: false,
    validator: (value) =>
      typeof value === 'number' && value >= 5 && value <= 100,
  },
  {
    key: 'notifications.retention_days',
    type: 'number',
    default: 90,
    category: 'notifications',
    label_en: 'Delete read notifications after (days)',
    label_am: 'የተነበቡ ማሳወቂያዎችን ከጊዜ በኋላ ሰርዝ (ቀናት)',
    description: 'Set to 0 to disable automatic cleanup.',
    is_public: false,
    validator: (value) =>
      typeof value === 'number' && value >= 0 && value <= 3650,
  },
  {
    key: 'notifications.enable_booking_events',
    type: 'bool',
    default: true,
    category: 'notifications',
    label_en: 'Notify on booking events',
    label_am: 'ስለ ቦታ ማስያዣ ክስተቶች አሳውቅ',
    is_public: false,
  },
  {
    key: 'notifications.enable_payment_events',
    type: 'bool',
    default: true,
    category: 'notifications',
    label_en: 'Notify on payment events',
    label_am: 'ስለ ክፍያ ክስተቶች አሳውቅ',
    is_public: false,
  },
  {
    key: 'notifications.enable_listing_events',
    type: 'bool',
    default: true,
    category: 'notifications',
    label_en: 'Notify on listing moderation events',
    label_am: 'ስለ ማስታወቂያ ማረጋገጫ ክስተቶች አሳውቅ',
    is_public: false,
  },
  {
    key: 'notifications.enable_host_events',
    type: 'bool',
    default: true,
    category: 'notifications',
    label_en: 'Notify on host verification events',
    label_am: 'ስለ አስተናጋጅ ማረጋገጫ ክስተቶች አሳውቅ',
    is_public: false,
  },
  {
    key: 'notifications.enable_admin_alerts',
    type: 'bool',
    default: true,
    category: 'notifications',
    label_en: 'Notify admins of pending work',
    label_am: 'ለአስተዳዳሪዎች የሚጠባበቁ ስራዎችን አሳውቅ',
    description: 'When enabled, admins receive notifications for new payments, listings, and hosts pending review.',
    is_public: false,
  },
];