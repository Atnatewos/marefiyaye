/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE — Shared Constants
 * Path: packages/shared/src/constants.js
 *
 * Purpose:
 *   Central source of truth for every enum-like value used across the
 *   backend (apps/api) and the frontend (apps/web). No magic strings allowed
 *   in feature code — import these constants instead.
 *
 * Booking model:
 *   Every property type is tagged with a `booking_model`:
 *     - 'whole_property' → guest books the entire listing as one unit
 *     - 'per_unit'       → listing holds multiple bookable rooms/units
 *   The map below (`PROPERTY_TYPE_BOOKING_MODEL`) is the canonical source
 *   used by both the shared config (`features.js`) and the API service
 *   layer to derive the booking model from a property type.
 *
 * Unit categories (Phase 4 UI / Option 4):
 *   Grouping labels for the Grouped Accordion RoomPicker. A host assigns
 *   each room a category (Standard, Deluxe, Suite, Premium, Other) — or
 *   leaves it null to fall into the "All Rooms" fallback section. The list
 *   below MUST match the CHECK constraint on `listing_units.category` in
 *   migration 031.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ── User Roles ──────────────────────────────────────────────────────────── */
export const ROLES = Object.freeze({
  GUEST: 'guest',
  HOST: 'host',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
});

export const ROLE_VALUES = Object.freeze(Object.values(ROLES));

/* ── User Status ─────────────────────────────────────────────────────────── */
export const USER_STATUS = Object.freeze({
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  DELETED: 'deleted',
});

export const USER_STATUS_VALUES = Object.freeze(Object.values(USER_STATUS));

/* ── Rent Modes ──────────────────────────────────────────────────────────── */
export const RENT_MODES = Object.freeze({
  ALL: 'all',
  SHORT: 'short',
  LONG: 'long',
});

export const RENT_MODE_VALUES = Object.freeze(Object.values(RENT_MODES));

/* ── Booking Models ──────────────────────────────────────────────────────── */
export const BOOKING_MODELS = Object.freeze({
  WHOLE_PROPERTY: 'whole_property',
  PER_UNIT: 'per_unit',
});

export const BOOKING_MODEL_VALUES = Object.freeze(Object.values(BOOKING_MODELS));

/* ── Unit Categories (Room tier grouping) ────────────────────────────────── */
/**
 * Categories used by the public RoomPicker to group rooms into tiers.
 * Matches the CHECK constraint on `listing_units.category` in migration 031.
 *
 * Hosts assign categories via RoomManager. The RoomPicker renders one
 * accordion section per category; rooms with a null category fall into a
 * single "All Rooms" section at the end.
 */
export const UNIT_CATEGORIES = Object.freeze({
  STANDARD: 'Standard',
  DELUXE: 'Deluxe',
  SUITE: 'Suite',
  PREMIUM: 'Premium',
  OTHER: 'Other',
});

export const UNIT_CATEGORY_VALUES = Object.freeze(Object.values(UNIT_CATEGORIES));

/* ── Property Types ──────────────────────────────────────────────────────── */
/**
 * Every supported property type. Values must match the `property_type`
 * CHECK constraint on the listings table — see migration 003 and the
 * extended migration 030 for the full list of values.
 */
export const PROPERTY_TYPES = Object.freeze({
  /* Residential — single-unit */
  APARTMENT: 'Apartment',
  VILLA: 'Villa',
  CONDO: 'Condo',
  STUDIO: 'Studio',
  TOWNHOUSE: 'Townhouse',
  BUNGALOW: 'Bungalow',
  COTTAGE: 'Cottage',
  CABIN: 'Cabin',
  PENTHOUSE: 'Penthouse',
  LOFT: 'Loft',
  FARMHOUSE: 'Farmhouse',
  CHALET: 'Chalet',

  /* Traditional / cultural — single-unit */
  TRADITIONAL_HOUSE: 'Traditional House',
  TUKUL: 'Tukul',
  GOJJO: 'Gojjo',

  /* Commercial — single-unit, long-term */
  OFFICE_SPACE: 'Office Space',
  SHOP: 'Shop',
  WAREHOUSE: 'Warehouse',
  COWORKING_SPACE: 'Co-working Space',

  /* Hospitality — multi-unit */
  HOTEL: 'Hotel',
  MOTEL: 'Motel',
  RESORT: 'Resort',
  LODGE: 'Lodge',
  PENSION: 'Pension',
  HOSTEL: 'Hostel',
  GUEST_HOUSE: 'Guest House',
  BED_AND_BREAKFAST: 'Bed & Breakfast',
});

export const PROPERTY_TYPE_VALUES = Object.freeze(Object.values(PROPERTY_TYPES));

/**
 * Canonical mapping from property type → booking model.
 * Single source of truth used by features.js + listing.service.js.
 */
export const PROPERTY_TYPE_BOOKING_MODEL = Object.freeze({
  /* Residential — whole property */
  Apartment: BOOKING_MODELS.WHOLE_PROPERTY,
  Villa: BOOKING_MODELS.WHOLE_PROPERTY,
  Condo: BOOKING_MODELS.WHOLE_PROPERTY,
  Studio: BOOKING_MODELS.WHOLE_PROPERTY,
  Townhouse: BOOKING_MODELS.WHOLE_PROPERTY,
  Bungalow: BOOKING_MODELS.WHOLE_PROPERTY,
  Cottage: BOOKING_MODELS.WHOLE_PROPERTY,
  Cabin: BOOKING_MODELS.WHOLE_PROPERTY,
  Penthouse: BOOKING_MODELS.WHOLE_PROPERTY,
  Loft: BOOKING_MODELS.WHOLE_PROPERTY,
  Farmhouse: BOOKING_MODELS.WHOLE_PROPERTY,
  Chalet: BOOKING_MODELS.WHOLE_PROPERTY,

  /* Traditional — whole property */
  'Traditional House': BOOKING_MODELS.WHOLE_PROPERTY,
  Tukul: BOOKING_MODELS.WHOLE_PROPERTY,
  Gojjo: BOOKING_MODELS.WHOLE_PROPERTY,

  /* Commercial — whole property */
  'Office Space': BOOKING_MODELS.WHOLE_PROPERTY,
  Shop: BOOKING_MODELS.WHOLE_PROPERTY,
  Warehouse: BOOKING_MODELS.WHOLE_PROPERTY,
  'Co-working Space': BOOKING_MODELS.WHOLE_PROPERTY,

  /* Hospitality — per unit */
  Hotel: BOOKING_MODELS.PER_UNIT,
  Motel: BOOKING_MODELS.PER_UNIT,
  Resort: BOOKING_MODELS.PER_UNIT,
  Lodge: BOOKING_MODELS.PER_UNIT,
  Pension: BOOKING_MODELS.PER_UNIT,
  Hostel: BOOKING_MODELS.PER_UNIT,
  'Guest House': BOOKING_MODELS.PER_UNIT,
  'Bed & Breakfast': BOOKING_MODELS.PER_UNIT,
});

/* ── Amenities ───────────────────────────────────────────────────────────── */
export const AMENITIES = Object.freeze({
  WIFI: 'wifi',
  GENERATOR: 'generator',
  PARKING: 'parking',
  SECURITY: 'security',
  TV: 'tv',
  WATER_TANK: 'water_tank',
  KITCHEN: 'kitchen',
  AIR_CONDITIONING: 'air_conditioning',
  WASHER: 'washer',
  ELEVATOR: 'elevator',
  BALCONY: 'balcony',
  POOL: 'pool',
});

export const AMENITY_VALUES = Object.freeze(Object.values(AMENITIES));

/* ── Listing Lifecycle ───────────────────────────────────────────────────── */
export const LISTING_STATUS = Object.freeze({
  DRAFT: 'draft',
  PENDING_APPROVAL: 'pending_approval',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended',
});

export const LISTING_STATUS_VALUES = Object.freeze(Object.values(LISTING_STATUS));

/* ── Host Verification ───────────────────────────────────────────────────── */
export const HOST_STATUS = Object.freeze({
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended',
});

export const HOST_STATUS_VALUES = Object.freeze(Object.values(HOST_STATUS));

/* ── Booking Lifecycle ───────────────────────────────────────────────────── */
export const BOOKING_STATUS = Object.freeze({
  PENDING_PAYMENT: 'pending_payment',
  PAYMENT_REVIEW: 'payment_review',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
  REFUNDED: 'refunded',
});

export const BOOKING_STATUS_VALUES = Object.freeze(Object.values(BOOKING_STATUS));

/* ── Payment Lifecycle ───────────────────────────────────────────────────── */
export const PAYMENT_STATUS = Object.freeze({
  PENDING: 'pending',
  UNDER_REVIEW: 'under_review',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  REFUNDED: 'refunded',
});

export const PAYMENT_STATUS_VALUES = Object.freeze(Object.values(PAYMENT_STATUS));

/* ── Payment Methods ─────────────────────────────────────────────────────── */
export const PAYMENT_METHODS = Object.freeze({
  BANK_TRANSFER: 'bank_transfer',
  TELEBIRR: 'telebirr',
  CBE_BIRR: 'cbe_birr',
  CASH: 'cash',
});

export const PAYMENT_METHOD_VALUES = Object.freeze(Object.values(PAYMENT_METHODS));

/* ── Notification Types ──────────────────────────────────────────────────── */
export const NOTIFICATION_TYPES = Object.freeze({
  BOOKING_CREATED: 'booking_created',
  BOOKING_CONFIRMED: 'booking_confirmed',
  BOOKING_CANCELLED: 'booking_cancelled',
  BOOKING_COMPLETED: 'booking_completed',

  PAYMENT_SUBMITTED: 'payment_submitted',
  PAYMENT_VERIFIED: 'payment_verified',
  PAYMENT_REJECTED: 'payment_rejected',

  LISTING_APPROVED: 'listing_approved',
  LISTING_REJECTED: 'listing_rejected',

  HOST_VERIFIED: 'host_verified',
  HOST_REJECTED: 'host_rejected',

  VIEWING_REQUESTED: 'viewing_requested',
  VIEWING_CONFIRMED: 'viewing_confirmed',
  VIEWING_CANCELLED: 'viewing_cancelled',

  LEASE_APPLICATION_RECEIVED: 'lease_application_received',
  LEASE_APPROVED: 'lease_approved',
  LEASE_REJECTED: 'lease_rejected',

  ADMIN_PAYMENT_PENDING: 'admin_payment_pending',
  ADMIN_LISTING_PENDING: 'admin_listing_pending',
  ADMIN_HOST_PENDING: 'admin_host_pending',

  BROADCAST: 'broadcast',
  SYSTEM: 'system',
});

export const NOTIFICATION_TYPE_VALUES = Object.freeze(Object.values(NOTIFICATION_TYPES));

/* ── Notification Audiences ──────────────────────────────────────────────── */
export const BROADCAST_AUDIENCE = Object.freeze({
  ALL: 'all',
  GUESTS: 'guests',
  HOSTS: 'hosts',
  ADMINS: 'admins',
});

export const BROADCAST_AUDIENCE_VALUES = Object.freeze(Object.values(BROADCAST_AUDIENCE));

/* ── Broadcast Severity ──────────────────────────────────────────────────── */
export const BROADCAST_SEVERITY = Object.freeze({
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  DANGER: 'danger',
});

export const BROADCAST_SEVERITY_VALUES = Object.freeze(Object.values(BROADCAST_SEVERITY));

/* ── Banner Placements ───────────────────────────────────────────────────── */
export const BANNER_PLACEMENT = Object.freeze({
  TOP_BAR: 'top_bar',
  HOME_HERO: 'home_hero',
  LISTING_TOP: 'listing_top',
});

export const BANNER_PLACEMENT_VALUES = Object.freeze(Object.values(BANNER_PLACEMENT));

/* ── Currencies ──────────────────────────────────────────────────────────── */
export const CURRENCIES = Object.freeze({
  ETB: 'ETB',
});

export const CURRENCY_VALUES = Object.freeze(Object.values(CURRENCIES));

/* ── Languages ───────────────────────────────────────────────────────────── */
export const LANGUAGES = Object.freeze({
  EN: 'en',
  AM: 'am',
});

export const LANGUAGE_VALUES = Object.freeze(Object.values(LANGUAGES));
export const DEFAULT_LANGUAGE = LANGUAGES.EN;

/* ── Pagination ──────────────────────────────────────────────────────────── */
export const PAGINATION = Object.freeze({
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
});

/* ── Audit Actions ───────────────────────────────────────────────────────── */
export const AUDIT_ACTIONS = Object.freeze({
  USER_LOGIN: 'user.login',
  USER_LOGOUT: 'user.logout',
  USER_REGISTER: 'user.register',
  USER_SUSPEND: 'user.suspend',
  USER_REACTIVATE: 'user.reactivate',
  USER_IMPERSONATE_START: 'user.impersonate.start',
  USER_IMPERSONATE_STOP: 'user.impersonate.stop',
  LISTING_CREATE: 'listing.create',
  LISTING_UPDATE: 'listing.update',
  LISTING_APPROVE: 'listing.approve',
  LISTING_REJECT: 'listing.reject',
  LISTING_SUSPEND: 'listing.suspend',
  BOOKING_CREATE: 'booking.create',
  BOOKING_CANCEL: 'booking.cancel',
  BOOKING_CONFIRM: 'booking.confirm',
  PAYMENT_SUBMIT: 'payment.submit',
  PAYMENT_VERIFY: 'payment.verify',
  PAYMENT_REJECT: 'payment.reject',
  SETTINGS_UPDATE: 'settings.update',
  BANNER_CREATE: 'banner.create',
  BANNER_UPDATE: 'banner.update',
  BANNER_DELETE: 'banner.delete',
  BROADCAST_CREATE: 'broadcast.create',
  BROADCAST_UPDATE: 'broadcast.update',
  BROADCAST_DELETE: 'broadcast.delete',
  I18N_OVERRIDE_UPSERT: 'i18n.override.upsert',
  I18N_OVERRIDE_DELETE: 'i18n.override.delete',
  BANK_ACCOUNT_CREATE: 'bank_account.create',
  BANK_ACCOUNT_UPDATE: 'bank_account.update',
  BANK_ACCOUNT_DELETE: 'bank_account.delete',
});

export const AUDIT_ACTION_VALUES = Object.freeze(Object.values(AUDIT_ACTIONS));

/* ── Settings Categories ─────────────────────────────────────────────────── */
export const SETTINGS_CATEGORIES = Object.freeze({
  GENERAL: 'general',
  COMMISSION: 'commission',
  PAYMENT: 'payment',
  FEATURES: 'features',
  THEME: 'theme',
  BOOKING: 'booking',
  SEO: 'seo',
  SEARCH: 'search',
  NOTIFICATIONS: 'notifications',
});

export const SETTINGS_CATEGORY_VALUES = Object.freeze(Object.values(SETTINGS_CATEGORIES));