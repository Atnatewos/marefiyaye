// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE — Shared Validators
//  * Path: packages/shared/src/validators.js
//  *
//  * Purpose:
//  *   Reusable validation rules consumed by BOTH apps/api and apps/web.
//  *   Every rule has one definition — drift is impossible.
//  *
//  * Rule for schemas:
//  *   - Do NOT use `.transform()` to strip fields the backend needs.
//  *     The API re-parses the raw body with the same schema; if a field
//  *     is stripped client-side, the server-side parse fails.
//  *   - The API controller should delete fields it doesn't store
//  *     (e.g. confirm_password) AFTER validation.
//  *
//  * Booking model:
//  *   The `booking_model` field is **derived**, not client-supplied on write.
//  *   `listingCreateSchema` and `adminListingEditSchema` do NOT accept a
//  *   `booking_model` field — the service layer computes it from
//  *   `property_type` via `PROPERTY_TYPE_BOOKING_MODEL`. The only place a
//  *   booking model appears in a schema is as a **query filter** on
//  *   `listingQuerySchema`.
//  *
//  * Listing units (Phase 4):
//  *   `listingUnitCreateSchema` / `listingUnitUpdateSchema` govern room
//  *   CRUD for per-unit listings (hotels, guest houses). The update schema
//  *   is written WITHOUT `.default()` on optional fields — otherwise a
//  *   partial PATCH like `{ title_en: "X" }` would re-apply defaults and
//  *   silently wipe out `amenities`, `images`, `currency`, and `is_active`
//  *   on the target row. See the inline comment on `listingUnitUpdateSchema`
//  *   for the full rationale.
//  *
//  * Booking per-unit (Phase 5):
//  *   `bookingQuoteSchema` and `bookingCreateSchema` accept an optional
//  *   `unit_id`. For `booking_model = 'per_unit'` listings the service
//  *   layer requires it; for `whole_property` listings it must be null.
//  *   That branch lives in `booking.service.js::resolvePricingSource`,
//  *   not in this schema — the schema just lets the field through.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// import { z } from 'zod';
// import {
//   RENT_MODE_VALUES,
//   PROPERTY_TYPE_VALUES,
//   BOOKING_MODEL_VALUES,
//   AMENITY_VALUES,
//   CURRENCY_VALUES,
//   LANGUAGE_VALUES,
//   PAYMENT_STATUS_VALUES,
//   LISTING_STATUS_VALUES,
//   BOOKING_STATUS_VALUES,
//   PAGINATION,
// } from './constants.js';

// /* ── Primitives ──────────────────────────────────────────────────────────── */

// export const emailSchema = z
//   .string()
//   .trim()
//   .min(1, { message: 'validation.email.required' })
//   .max(254, { message: 'validation.string.tooLong' })
//   .email({ message: 'validation.email.invalid' })
//   .toLowerCase();

// const ETHIOPIAN_PHONE_REGEX = /^(?:\+251|0)([79]\d{8})$/;

// export const phoneSchema = z
//   .string()
//   .trim()
//   .min(1, { message: 'validation.required' })
//   .transform((value) => value.replace(/[\s-]/g, ''))
//   .refine((value) => ETHIOPIAN_PHONE_REGEX.test(value), {
//     message: 'validation.phone.invalid',
//   })
//   .transform((value) => {
//     const digits = value.replace(/^\+?251/, '').replace(/^0/, '');
//     return `+251${digits}`;
//   });

// export const passwordSchema = z
//   .string()
//   .min(8, { message: 'validation.password.tooShort' })
//   .max(128, { message: 'validation.string.tooLong' })
//   .refine((value) => /[A-Za-z]/.test(value) && /\d/.test(value), {
//     message: 'validation.password.tooWeak',
//   });

// export const nameSchema = z
//   .string()
//   .trim()
//   .min(2, { message: 'validation.name.tooShort' })
//   .max(120, { message: 'validation.name.tooLong' });

// export const referenceSchema = z
//   .string()
//   .trim()
//   .min(3, { message: 'validation.payment.referenceRequired' })
//   .max(120, { message: 'validation.payment.referenceTooLong' });

// export const uuidSchema = z.string().uuid({ message: 'validation.required' });

// export const isoDateSchema = z
//   .string()
//   .trim()
//   .min(1, { message: 'validation.date.invalid' })
//   .refine((value) => !Number.isNaN(Date.parse(value)), {
//     message: 'validation.date.invalid',
//   })
//   .transform((value) => new Date(value));

// /* ── Auth ────────────────────────────────────────────────────────────────── */

// export const loginSchema = z.object({
//   email: emailSchema,
//   password: z.string().min(1, { message: 'validation.password.required' }),
// });

// export const registerSchema = z
//   .object({
//     full_name: nameSchema,
//     email: emailSchema,
//     phone: phoneSchema.optional(),
//     password: passwordSchema,
//     confirm_password: z.string().min(1, { message: 'validation.required' }),
//     preferred_lang: z.enum(LANGUAGE_VALUES).optional(),
//   })
//   .refine((data) => data.password === data.confirm_password, {
//     message: 'validation.password.mismatch',
//     path: ['confirm_password'],
//   });

// export const changePasswordSchema = z
//   .object({
//     current_password: z.string().min(1, { message: 'validation.password.required' }),
//     new_password: passwordSchema,
//     confirm_password: z.string(),
//   })
//   .refine((data) => data.new_password === data.confirm_password, {
//     message: 'validation.password.mismatch',
//     path: ['confirm_password'],
//   });

// /* ── Listings ────────────────────────────────────────────────────────────── */

// export const listingImageSchema = z.object({
//   url: z.string().url({ message: 'validation.required' }),
//   public_id: z.string().min(1, { message: 'validation.required' }),
//   alt: z.string().max(200).optional().default(''),
//   order: z.number().int().min(0).optional().default(0),
// });

// export const listingCreateSchema = z.object({
//   title_en: z.string().trim().min(3, { message: 'validation.listing.titleRequired' })
//     .max(160, { message: 'validation.listing.titleTooLong' }),
//   title_am: z.string().trim().min(0).max(160).optional(),
//   description_en: z.string().trim().min(20, { message: 'validation.listing.descriptionRequired' })
//     .max(5000),
//   description_am: z.string().trim().min(0).max(5000).optional(),
//   city: z.string().trim().min(1, { message: 'validation.listing.locationRequired' }).max(120),
//   subcity: z.string().trim().max(120).optional(),
//   area: z.string().trim().max(120).optional(),
//   address: z.string().trim().max(300).optional(),
//   latitude: z.number().min(-90).max(90).optional(),
//   longitude: z.number().min(-180).max(180).optional(),
//   region_code: z.string().trim().max(120).optional(),
//   zone_code: z.string().trim().max(120).optional(),
//   city_code: z.string().trim().max(120).optional(),
//   subcity_code: z.string().trim().max(120).optional(),
//   woreda_code: z.string().trim().max(120).optional(),
//   property_type: z.enum(PROPERTY_TYPE_VALUES, { message: 'validation.select.required' }),
//   bedrooms: z.number().int().min(1, { message: 'validation.listing.bedroomsInvalid' }).max(50),
//   bathrooms: z.number().int().min(1, { message: 'validation.listing.bathroomsInvalid' }).max(50),
//   max_guests: z.number().int().min(1).max(100),
//   amenities: z.array(z.enum(AMENITY_VALUES)).default([]),
//   is_furnished: z.boolean().default(false),
//   short_rate: z.number().min(0, { message: 'validation.listing.ratePositive' }),
//   long_rate: z.number().min(0, { message: 'validation.listing.ratePositive' }),
//   currency: z.enum(CURRENCY_VALUES).default('ETB'),
//   images: z.array(listingImageSchema).min(1, { message: 'validation.listing.imagesRequired' })
//     .max(15, { message: 'validation.listing.imagesTooMany' }),
// });

// export const listingUpdateSchema = listingCreateSchema.partial();

// /* ── Listings — Units (Phase 4) ──────────────────────────────────────────── */

// /**
//  * Create schema — requires the fields a host supplies when adding a room.
//  * The `.default(...)` calls here ARE intentional: they apply on create only
//  * (a fresh room must have `amenities: []`, `is_active: true`, `currency: ETB`
//  * etc. if the host didn't override them).
//  */
// export const listingUnitCreateSchema = z.object({
//   title_en: z.string().trim().min(2, { message: 'validation.listing.titleRequired' })
//     .max(160, { message: 'validation.listing.titleTooLong' }),
//   title_am: z.string().trim().max(160).optional(),
//   description_en: z.string().trim().max(5000).optional(),
//   description_am: z.string().trim().max(5000).optional(),
//   nightly_rate: z.number().min(0, { message: 'validation.listing.ratePositive' }),
//   monthly_rate: z.number().min(0, { message: 'validation.listing.ratePositive' }),
//   currency: z.enum(CURRENCY_VALUES).default('ETB'),
//   max_guests: z.number().int().min(1).max(100),
//   bedrooms: z.number().int().min(1).max(50),
//   bathrooms: z.number().int().min(1).max(50),
//   amenities: z.array(z.enum(AMENITY_VALUES)).default([]),
//   images: z.array(listingImageSchema).max(15).default([]),
//   is_active: z.boolean().default(true),
//   display_order: z.number().int().min(0).default(0),
// });

// /**
//  * Update schema — built from scratch WITHOUT `.default()` on any field.
//  *
//  * Why not `listingUnitCreateSchema.partial()`:
//  *   A Zod `.default(x)` fires whenever the field is undefined. On a PATCH
//  *   request the caller only sends the fields they want to change — so a
//  *   partial body like `{ title_en: "X" }` would parse through
//  *   `listingUnitCreateSchema.partial()` as `{ title_en: "X", currency: "ETB",
//  *   amenities: [], images: [], is_active: true, display_order: 0 }` — and
//  *   the service layer would pass all those "defaults" to the UPDATE, wiping
//  *   out the existing room's currency/amenities/images/is_active/display_order.
//  *
//  *   Instead, every field is explicitly `.optional()` with NO default. Any
//  *   field the caller omits stays undefined and is skipped by the SQL
//  *   whitelist in `listingUnit.model.js::update`.
//  */
// export const listingUnitUpdateSchema = z.object({
//   title_en: z.string().trim().min(2, { message: 'validation.listing.titleRequired' })
//     .max(160, { message: 'validation.listing.titleTooLong' }).optional(),
//   title_am: z.string().trim().max(160).optional(),
//   description_en: z.string().trim().max(5000).optional(),
//   description_am: z.string().trim().max(5000).optional(),
//   nightly_rate: z.number().min(0, { message: 'validation.listing.ratePositive' }).optional(),
//   monthly_rate: z.number().min(0, { message: 'validation.listing.ratePositive' }).optional(),
//   currency: z.enum(CURRENCY_VALUES).optional(),
//   max_guests: z.number().int().min(1).max(100).optional(),
//   bedrooms: z.number().int().min(1).max(50).optional(),
//   bathrooms: z.number().int().min(1).max(50).optional(),
//   amenities: z.array(z.enum(AMENITY_VALUES)).optional(),
//   images: z.array(listingImageSchema).max(15).optional(),
//   is_active: z.boolean().optional(),
//   display_order: z.number().int().min(0).optional(),
// });

// /* ── Bookings ────────────────────────────────────────────────────────────── */

// /**
//  * Booking quote — the shape the widget sends for pricing.
//  *
//  * `unit_id`:
//  *   - Optional at the schema level — the service layer (`resolvePricingSource`)
//  *     decides whether it's required based on `listings.booking_model`:
//  *       * `whole_property` listing → unit_id must be null
//  *       * `per_unit` listing → unit_id is required
//  *     This keeps schema validation simple; the domain rule lives where the
//  *     listing is known (in the service), not here.
//  */
// export const bookingQuoteSchema = z
//   .object({
//     listing_id: uuidSchema,
//     unit_id: uuidSchema.optional(),
//     rent_mode: z.enum(RENT_MODE_VALUES),
//     check_in: isoDateSchema,
//     check_out: isoDateSchema,
//     months: z.number().int().min(1).optional(),
//     guests: z
//       .object({
//         adults: z.number().int().min(1).max(50),
//         children: z.number().int().min(0).max(50).default(0),
//         infants: z.number().int().min(0).max(20).default(0),
//       })
//       .default({ adults: 1, children: 0, infants: 0 }),
//   })
//   .refine((data) => data.check_out > data.check_in, {
//     message: 'validation.booking.checkOutAfterCheckIn',
//     path: ['check_out'],
//   });

// export const bookingCreateSchema = bookingQuoteSchema;

// /* ── Payments ────────────────────────────────────────────────────────────── */

// export const paymentSubmitSchema = z.object({
//   booking_id: uuidSchema,
//   method: z.string().trim().min(1),
//   bank_account_id: uuidSchema.optional(),
//   reference: referenceSchema,
//   receipt_url: z.string().url({ message: 'validation.payment.receiptRequired' }),
//   receipt_public_id: z.string().min(1, { message: 'validation.payment.receiptRequired' }),
//   amount: z.number().min(0),
//   currency: z.enum(CURRENCY_VALUES).default('ETB'),
// });

// export const paymentVerifySchema = z.object({ payment_id: uuidSchema });

// export const paymentRejectSchema = z.object({
//   payment_id: uuidSchema,
//   reason: z.string().trim().min(3, { message: 'validation.admin.reasonRequired' })
//     .max(500, { message: 'validation.admin.reasonTooLong' }),
// });

// /* ── Admin ───────────────────────────────────────────────────────────────── */

// export const listingModerationSchema = z.object({
//   listing_id: uuidSchema,
//   action: z.enum(['approve', 'reject', 'suspend']),
//   reason: z.string().trim().max(500).optional(),
// });

// /* ── Admin: extended schemas ─────────────────────────────────────────────── */

// export const adminUserRoleSchema = z.object({
//   role: z.enum(['guest', 'host', 'admin', 'super_admin'], {
//     message: 'validation.select.required',
//   }),
// });

// export const adminUserDeleteSchema = z.object({
//   mode: z.enum(['soft', 'hard'], { message: 'validation.select.required' }),
// });

// export const adminUserUpdateSchema = z.object({
//   full_name: z.string().trim().min(2, { message: 'validation.name.tooShort' })
//     .max(120, { message: 'validation.name.tooLong' }).optional(),
//   email: z.string().trim().email({ message: 'validation.email.invalid' }).optional(),
//   phone: z.string().trim().max(30).optional(),
//   preferred_lang: z.enum(LANGUAGE_VALUES).optional(),
// });

// export const adminListingEditSchema = z.object({
//   host_id: uuidSchema.optional(),
//   title_en: z.string().trim().min(3).max(160).optional(),
//   title_am: z.string().trim().max(160).optional(),
//   description_en: z.string().trim().min(20).max(5000).optional(),
//   description_am: z.string().trim().max(5000).optional(),
//   city: z.string().trim().min(1).max(120).optional(),
//   subcity: z.string().trim().max(120).optional(),
//   area: z.string().trim().max(120).optional(),
//   address: z.string().trim().max(300).optional(),
//   latitude: z.number().min(-90).max(90).optional(),
//   longitude: z.number().min(-180).max(180).optional(),
//   region_code: z.string().trim().max(120).optional(),
//   zone_code: z.string().trim().max(120).optional(),
//   city_code: z.string().trim().max(120).optional(),
//   subcity_code: z.string().trim().max(120).optional(),
//   woreda_code: z.string().trim().max(120).optional(),
//   property_type: z.enum(PROPERTY_TYPE_VALUES).optional(),
//   bedrooms: z.number().int().min(1).max(50).optional(),
//   bathrooms: z.number().int().min(1).max(50).optional(),
//   max_guests: z.number().int().min(1).max(100).optional(),
//   amenities: z.array(z.enum(AMENITY_VALUES)).optional(),
//   is_furnished: z.boolean().optional(),
//   short_rate: z.number().min(0).optional(),
//   long_rate: z.number().min(0).optional(),
//   commission_override: z.number().min(0).max(50).nullable().optional(),
//   stay_type: z.enum(['short_term', 'long_term', 'hybrid']).optional(),
//   status: z.enum(LISTING_STATUS_VALUES).optional(),
//   is_verified: z.boolean().optional(),
//   images: z.array(listingImageSchema).max(15).optional(),
// });

// export const adminHostEditSchema = z.object({
//   display_name: z.string().trim().min(2).max(120).optional(),
//   bio: z.string().trim().max(2000).optional(),
//   avatar_url: z.string().url().optional(),
//   status: z.enum(['active', 'suspended']).optional(),
// });

// export const adminBookingStatusSchema = z.object({
//   status: z.enum(BOOKING_STATUS_VALUES),
//   reason: z.string().trim().max(500).optional(),
// });

// export const userSuspendSchema = z.object({
//   user_id: uuidSchema,
//   reason: z.string().trim().min(3, { message: 'validation.admin.reasonRequired' })
//     .max(500, { message: 'validation.admin.reasonTooLong' }),
// });

// export const impersonateSchema = z.object({
//   user_id: uuidSchema,
//   reason: z.string().trim().max(500).optional(),
// });

// export const settingsUpdateSchema = z.object({
//   key: z.string().trim().min(1, { message: 'validation.admin.settingRequired' }),
//   value: z.unknown(),
// });

// export const bankAccountUpsertSchema = z.object({
//   name: z.string().trim().min(1).max(120),
//   provider: z.string().trim().min(1).max(50),
//   account_name: z.string().trim().min(1).max(160),
//   account_number: z.string().trim().min(1).max(60),
//   instructions: z.string().trim().max(1000).optional().default(''),
//   logo_url: z.string().url().optional(),
//   is_active: z.boolean().default(true),
//   display_order: z.number().int().min(0).default(0),
// });

// export const bannerUpsertSchema = z.object({
//   placement: z.enum(['top_bar', 'home_hero', 'listing_top']),
//   message_en: z.string().trim().min(1).max(300),
//   message_am: z.string().trim().min(1).max(300),
//   link_url: z.string().trim().max(500).optional().default(''),
//   link_label_en: z.string().trim().max(100).optional().default(''),
//   link_label_am: z.string().trim().max(100).optional().default(''),
//   bg_color: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, { message: 'validation.admin.colorInvalid' })
//     .default('#111111'),
//   fg_color: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, { message: 'validation.admin.colorInvalid' })
//     .default('#ffffff'),
//   starts_at: isoDateSchema.optional(),
//   ends_at: isoDateSchema.optional(),
//   is_active: z.boolean().default(true),
//   dismissible: z.boolean().default(true),
// });

// export const broadcastUpsertSchema = z.object({
//   title_en: z.string().trim().min(1).max(160),
//   title_am: z.string().trim().min(1).max(160),
//   body_en: z.string().trim().min(1).max(1000),
//   body_am: z.string().trim().min(1).max(1000),
//   audience: z.enum(['all', 'guests', 'hosts', 'admins']).default('all'),
//   severity: z.enum(['info', 'success', 'warning', 'danger']).default('info'),
//   starts_at: isoDateSchema.optional(),
//   ends_at: isoDateSchema.optional(),
//   is_active: z.boolean().default(true),
// });

// export const i18nOverrideUpsertSchema = z.object({
//   lang: z.enum(LANGUAGE_VALUES),
//   namespace: z.string().trim().min(1).max(60),
//   key: z.string().trim().min(1).max(200),
//   value: z.string().trim().min(1).max(2000),
// });

// /* ── Query / Pagination ──────────────────────────────────────────────────── */

// export const paginationSchema = z.object({
//   page: z.coerce.number().int().min(1).default(PAGINATION.DEFAULT_PAGE),
//   limit: z.coerce.number().int().min(1).max(PAGINATION.MAX_LIMIT)
//     .default(PAGINATION.DEFAULT_LIMIT),
// });

// export const listingQuerySchema = paginationSchema.extend({
//   mode: z.enum(RENT_MODE_VALUES).optional(),
//   location: z.string().trim().max(120).optional(),
//   type: z.enum(PROPERTY_TYPE_VALUES).optional(),
//   booking_model: z.enum(BOOKING_MODEL_VALUES).optional(),
//   budget: z.coerce.number().min(0).optional(),
//   min_price: z.coerce.number().min(0).optional(),
//   max_price: z.coerce.number().min(0).optional(),
//   amenities: z.string().trim().max(500).optional(),
//   stay_type: z.enum(['short_term', 'long_term', 'hybrid']).optional(),
//   region: z.string().trim().max(120).optional(),
//   zone: z.string().trim().max(120).optional(),
//   city_code: z.string().trim().max(120).optional(),
//   subcity: z.string().trim().max(120).optional(),
//   woreda: z.string().trim().max(120).optional(),
//   verified: z.coerce.boolean().optional(),
//   furnished: z.coerce.boolean().optional(),
//   wifi: z.coerce.boolean().optional(),
//   status: z.enum(LISTING_STATUS_VALUES).optional(),
//   sort: z.enum(['newest', 'price_asc', 'price_desc', 'rating_desc']).default('newest'),
// });

// export const bookingQuerySchema = paginationSchema.extend({
//   status: z.enum(BOOKING_STATUS_VALUES).optional(),
//   listing_id: uuidSchema.optional(),
//   unit_id: uuidSchema.optional(),
// });

// export const paymentQuerySchema = paginationSchema.extend({
//   status: z.enum(PAYMENT_STATUS_VALUES).optional(),
// });

// /* ── Helper ──────────────────────────────────────────────────────────────── */

// export function safeParseWithI18nKeys(schema, payload) {
//   const result = schema.safeParse(payload);
//   if (result.success) {
//     return { success: true, data: result.data };
//   }

//   const firstIssue = result.error.issues[0];
//   return {
//     success: false,
//     error: firstIssue?.message || 'errors.validation',
//     field: firstIssue?.path?.join('.') || undefined,
//   };
// }


























/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE — Shared Validators
 * Path: packages/shared/src/validators.js
 *
 * Purpose:
 *   Reusable validation rules consumed by BOTH apps/api and apps/web.
 *   Every rule has one definition — drift is impossible.
 *
 * Unit categories (Option 4):
 *   `listingUnitCreateSchema` and `listingUnitUpdateSchema` accept an
 *   optional `category` field constrained to `UNIT_CATEGORY_VALUES`.
 *   The RoomPicker groups rooms by this field. Null → "All Rooms" fallback.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { z } from 'zod';
import {
  RENT_MODE_VALUES,
  PROPERTY_TYPE_VALUES,
  BOOKING_MODEL_VALUES,
  UNIT_CATEGORY_VALUES,
  AMENITY_VALUES,
  CURRENCY_VALUES,
  LANGUAGE_VALUES,
  PAYMENT_STATUS_VALUES,
  LISTING_STATUS_VALUES,
  BOOKING_STATUS_VALUES,
  PAGINATION,
} from './constants.js';

/* ── Primitives ──────────────────────────────────────────────────────────── */

export const emailSchema = z
  .string()
  .trim()
  .min(1, { message: 'validation.email.required' })
  .max(254, { message: 'validation.string.tooLong' })
  .email({ message: 'validation.email.invalid' })
  .toLowerCase();

const ETHIOPIAN_PHONE_REGEX = /^(?:\+251|0)([79]\d{8})$/;

export const phoneSchema = z
  .string()
  .trim()
  .min(1, { message: 'validation.required' })
  .transform((value) => value.replace(/[\s-]/g, ''))
  .refine((value) => ETHIOPIAN_PHONE_REGEX.test(value), {
    message: 'validation.phone.invalid',
  })
  .transform((value) => {
    const digits = value.replace(/^\+?251/, '').replace(/^0/, '');
    return `+251${digits}`;
  });

export const passwordSchema = z
  .string()
  .min(8, { message: 'validation.password.tooShort' })
  .max(128, { message: 'validation.string.tooLong' })
  .refine((value) => /[A-Za-z]/.test(value) && /\d/.test(value), {
    message: 'validation.password.tooWeak',
  });

export const nameSchema = z
  .string()
  .trim()
  .min(2, { message: 'validation.name.tooShort' })
  .max(120, { message: 'validation.name.tooLong' });

export const referenceSchema = z
  .string()
  .trim()
  .min(3, { message: 'validation.payment.referenceRequired' })
  .max(120, { message: 'validation.payment.referenceTooLong' });

export const uuidSchema = z.string().uuid({ message: 'validation.required' });

export const isoDateSchema = z
  .string()
  .trim()
  .min(1, { message: 'validation.date.invalid' })
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: 'validation.date.invalid',
  })
  .transform((value) => new Date(value));

/* ── Auth ────────────────────────────────────────────────────────────────── */

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { message: 'validation.password.required' }),
});

export const registerSchema = z
  .object({
    full_name: nameSchema,
    email: emailSchema,
    phone: phoneSchema.optional(),
    password: passwordSchema,
    confirm_password: z.string().min(1, { message: 'validation.required' }),
    preferred_lang: z.enum(LANGUAGE_VALUES).optional(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'validation.password.mismatch',
    path: ['confirm_password'],
  });

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, { message: 'validation.password.required' }),
    new_password: passwordSchema,
    confirm_password: z.string(),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: 'validation.password.mismatch',
    path: ['confirm_password'],
  });

/* ── Listings ────────────────────────────────────────────────────────────── */

export const listingImageSchema = z.object({
  url: z.string().url({ message: 'validation.required' }),
  public_id: z.string().min(1, { message: 'validation.required' }),
  alt: z.string().max(200).optional().default(''),
  order: z.number().int().min(0).optional().default(0),
});

export const listingCreateSchema = z.object({
  title_en: z.string().trim().min(3, { message: 'validation.listing.titleRequired' })
    .max(160, { message: 'validation.listing.titleTooLong' }),
  title_am: z.string().trim().min(0).max(160).optional(),
  description_en: z.string().trim().min(20, { message: 'validation.listing.descriptionRequired' })
    .max(5000),
  description_am: z.string().trim().min(0).max(5000).optional(),
  city: z.string().trim().min(1, { message: 'validation.listing.locationRequired' }).max(120),
  subcity: z.string().trim().max(120).optional(),
  area: z.string().trim().max(120).optional(),
  address: z.string().trim().max(300).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  region_code: z.string().trim().max(120).optional(),
  zone_code: z.string().trim().max(120).optional(),
  city_code: z.string().trim().max(120).optional(),
  subcity_code: z.string().trim().max(120).optional(),
  woreda_code: z.string().trim().max(120).optional(),
  property_type: z.enum(PROPERTY_TYPE_VALUES, { message: 'validation.select.required' }),
  bedrooms: z.number().int().min(1, { message: 'validation.listing.bedroomsInvalid' }).max(50),
  bathrooms: z.number().int().min(1, { message: 'validation.listing.bathroomsInvalid' }).max(50),
  max_guests: z.number().int().min(1).max(100),
  amenities: z.array(z.enum(AMENITY_VALUES)).default([]),
  is_furnished: z.boolean().default(false),
  short_rate: z.number().min(0, { message: 'validation.listing.ratePositive' }),
  long_rate: z.number().min(0, { message: 'validation.listing.ratePositive' }),
  currency: z.enum(CURRENCY_VALUES).default('ETB'),
  images: z.array(listingImageSchema).min(1, { message: 'validation.listing.imagesRequired' })
    .max(15, { message: 'validation.listing.imagesTooMany' }),
});

export const listingUpdateSchema = listingCreateSchema.partial();

/* ── Listings — Units (Phase 4 + Option 4 category) ──────────────────────── */

export const listingUnitCreateSchema = z.object({
  title_en: z.string().trim().min(2, { message: 'validation.listing.titleRequired' })
    .max(160, { message: 'validation.listing.titleTooLong' }),
  title_am: z.string().trim().max(160).optional(),
  description_en: z.string().trim().max(5000).optional(),
  description_am: z.string().trim().max(5000).optional(),
  category: z.enum(UNIT_CATEGORY_VALUES).nullable().optional(),
  nightly_rate: z.number().min(0, { message: 'validation.listing.ratePositive' }),
  monthly_rate: z.number().min(0, { message: 'validation.listing.ratePositive' }),
  currency: z.enum(CURRENCY_VALUES).default('ETB'),
  max_guests: z.number().int().min(1).max(100),
  bedrooms: z.number().int().min(1).max(50),
  bathrooms: z.number().int().min(1).max(50),
  amenities: z.array(z.enum(AMENITY_VALUES)).default([]),
  images: z.array(listingImageSchema).max(15).default([]),
  is_active: z.boolean().default(true),
  display_order: z.number().int().min(0).default(0),
});

export const listingUnitUpdateSchema = z.object({
  title_en: z.string().trim().min(2, { message: 'validation.listing.titleRequired' })
    .max(160, { message: 'validation.listing.titleTooLong' }).optional(),
  title_am: z.string().trim().max(160).optional(),
  description_en: z.string().trim().max(5000).optional(),
  description_am: z.string().trim().max(5000).optional(),
  category: z.enum(UNIT_CATEGORY_VALUES).nullable().optional(),
  nightly_rate: z.number().min(0, { message: 'validation.listing.ratePositive' }).optional(),
  monthly_rate: z.number().min(0, { message: 'validation.listing.ratePositive' }).optional(),
  currency: z.enum(CURRENCY_VALUES).optional(),
  max_guests: z.number().int().min(1).max(100).optional(),
  bedrooms: z.number().int().min(1).max(50).optional(),
  bathrooms: z.number().int().min(1).max(50).optional(),
  amenities: z.array(z.enum(AMENITY_VALUES)).optional(),
  images: z.array(listingImageSchema).max(15).optional(),
  is_active: z.boolean().optional(),
  display_order: z.number().int().min(0).optional(),
});

/* ── Bookings ────────────────────────────────────────────────────────────── */

export const bookingQuoteSchema = z
  .object({
    listing_id: uuidSchema,
    unit_id: uuidSchema.optional(),
    rent_mode: z.enum(RENT_MODE_VALUES),
    check_in: isoDateSchema,
    check_out: isoDateSchema,
    months: z.number().int().min(1).optional(),
    guests: z
      .object({
        adults: z.number().int().min(1).max(50),
        children: z.number().int().min(0).max(50).default(0),
        infants: z.number().int().min(0).max(20).default(0),
      })
      .default({ adults: 1, children: 0, infants: 0 }),
  })
  .refine((data) => data.check_out > data.check_in, {
    message: 'validation.booking.checkOutAfterCheckIn',
    path: ['check_out'],
  });

export const bookingCreateSchema = bookingQuoteSchema;

/* ── Payments ────────────────────────────────────────────────────────────── */

export const paymentSubmitSchema = z.object({
  booking_id: uuidSchema,
  method: z.string().trim().min(1),
  bank_account_id: uuidSchema.optional(),
  reference: referenceSchema,
  receipt_url: z.string().url({ message: 'validation.payment.receiptRequired' }),
  receipt_public_id: z.string().min(1, { message: 'validation.payment.receiptRequired' }),
  amount: z.number().min(0),
  currency: z.enum(CURRENCY_VALUES).default('ETB'),
});

export const paymentVerifySchema = z.object({ payment_id: uuidSchema });

export const paymentRejectSchema = z.object({
  payment_id: uuidSchema,
  reason: z.string().trim().min(3, { message: 'validation.admin.reasonRequired' })
    .max(500, { message: 'validation.admin.reasonTooLong' }),
});

/* ── Admin ───────────────────────────────────────────────────────────────── */

export const listingModerationSchema = z.object({
  listing_id: uuidSchema,
  action: z.enum(['approve', 'reject', 'suspend']),
  reason: z.string().trim().max(500).optional(),
});

/* ── Admin: extended schemas ─────────────────────────────────────────────── */

export const adminUserRoleSchema = z.object({
  role: z.enum(['guest', 'host', 'admin', 'super_admin'], {
    message: 'validation.select.required',
  }),
});

export const adminUserDeleteSchema = z.object({
  mode: z.enum(['soft', 'hard'], { message: 'validation.select.required' }),
});

export const adminUserUpdateSchema = z.object({
  full_name: z.string().trim().min(2, { message: 'validation.name.tooShort' })
    .max(120, { message: 'validation.name.tooLong' }).optional(),
  email: z.string().trim().email({ message: 'validation.email.invalid' }).optional(),
  phone: z.string().trim().max(30).optional(),
  preferred_lang: z.enum(LANGUAGE_VALUES).optional(),
});

export const adminListingEditSchema = z.object({
  host_id: uuidSchema.optional(),
  title_en: z.string().trim().min(3).max(160).optional(),
  title_am: z.string().trim().max(160).optional(),
  description_en: z.string().trim().min(20).max(5000).optional(),
  description_am: z.string().trim().max(5000).optional(),
  city: z.string().trim().min(1).max(120).optional(),
  subcity: z.string().trim().max(120).optional(),
  area: z.string().trim().max(120).optional(),
  address: z.string().trim().max(300).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  region_code: z.string().trim().max(120).optional(),
  zone_code: z.string().trim().max(120).optional(),
  city_code: z.string().trim().max(120).optional(),
  subcity_code: z.string().trim().max(120).optional(),
  woreda_code: z.string().trim().max(120).optional(),
  property_type: z.enum(PROPERTY_TYPE_VALUES).optional(),
  bedrooms: z.number().int().min(1).max(50).optional(),
  bathrooms: z.number().int().min(1).max(50).optional(),
  max_guests: z.number().int().min(1).max(100).optional(),
  amenities: z.array(z.enum(AMENITY_VALUES)).optional(),
  is_furnished: z.boolean().optional(),
  short_rate: z.number().min(0).optional(),
  long_rate: z.number().min(0).optional(),
  commission_override: z.number().min(0).max(50).nullable().optional(),
  stay_type: z.enum(['short_term', 'long_term', 'hybrid']).optional(),
  status: z.enum(LISTING_STATUS_VALUES).optional(),
  is_verified: z.boolean().optional(),
  images: z.array(listingImageSchema).max(15).optional(),
});

export const adminHostEditSchema = z.object({
  display_name: z.string().trim().min(2).max(120).optional(),
  bio: z.string().trim().max(2000).optional(),
  avatar_url: z.string().url().optional(),
  status: z.enum(['active', 'suspended']).optional(),
});

export const adminBookingStatusSchema = z.object({
  status: z.enum(BOOKING_STATUS_VALUES),
  reason: z.string().trim().max(500).optional(),
});

export const userSuspendSchema = z.object({
  user_id: uuidSchema,
  reason: z.string().trim().min(3, { message: 'validation.admin.reasonRequired' })
    .max(500, { message: 'validation.admin.reasonTooLong' }),
});

export const impersonateSchema = z.object({
  user_id: uuidSchema,
  reason: z.string().trim().max(500).optional(),
});

export const settingsUpdateSchema = z.object({
  key: z.string().trim().min(1, { message: 'validation.admin.settingRequired' }),
  value: z.unknown(),
});

export const bankAccountUpsertSchema = z.object({
  name: z.string().trim().min(1).max(120),
  provider: z.string().trim().min(1).max(50),
  account_name: z.string().trim().min(1).max(160),
  account_number: z.string().trim().min(1).max(60),
  instructions: z.string().trim().max(1000).optional().default(''),
  logo_url: z.string().url().optional(),
  is_active: z.boolean().default(true),
  display_order: z.number().int().min(0).default(0),
});

export const bannerUpsertSchema = z.object({
  placement: z.enum(['top_bar', 'home_hero', 'listing_top']),
  message_en: z.string().trim().min(1).max(300),
  message_am: z.string().trim().min(1).max(300),
  link_url: z.string().trim().max(500).optional().default(''),
  link_label_en: z.string().trim().max(100).optional().default(''),
  link_label_am: z.string().trim().max(100).optional().default(''),
  bg_color: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, { message: 'validation.admin.colorInvalid' })
    .default('#111111'),
  fg_color: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, { message: 'validation.admin.colorInvalid' })
    .default('#ffffff'),
  starts_at: isoDateSchema.optional(),
  ends_at: isoDateSchema.optional(),
  is_active: z.boolean().default(true),
  dismissible: z.boolean().default(true),
});

export const broadcastUpsertSchema = z.object({
  title_en: z.string().trim().min(1).max(160),
  title_am: z.string().trim().min(1).max(160),
  body_en: z.string().trim().min(1).max(1000),
  body_am: z.string().trim().min(1).max(1000),
  audience: z.enum(['all', 'guests', 'hosts', 'admins']).default('all'),
  severity: z.enum(['info', 'success', 'warning', 'danger']).default('info'),
  starts_at: isoDateSchema.optional(),
  ends_at: isoDateSchema.optional(),
  is_active: z.boolean().default(true),
});

export const i18nOverrideUpsertSchema = z.object({
  lang: z.enum(LANGUAGE_VALUES),
  namespace: z.string().trim().min(1).max(60),
  key: z.string().trim().min(1).max(200),
  value: z.string().trim().min(1).max(2000),
});

/* ── Query / Pagination ──────────────────────────────────────────────────── */

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(PAGINATION.DEFAULT_PAGE),
  limit: z.coerce.number().int().min(1).max(PAGINATION.MAX_LIMIT)
    .default(PAGINATION.DEFAULT_LIMIT),
});

export const listingQuerySchema = paginationSchema.extend({
  mode: z.enum(RENT_MODE_VALUES).optional(),
  location: z.string().trim().max(120).optional(),
  type: z.enum(PROPERTY_TYPE_VALUES).optional(),
  booking_model: z.enum(BOOKING_MODEL_VALUES).optional(),
  budget: z.coerce.number().min(0).optional(),
  min_price: z.coerce.number().min(0).optional(),
  max_price: z.coerce.number().min(0).optional(),
  amenities: z.string().trim().max(500).optional(),
  stay_type: z.enum(['short_term', 'long_term', 'hybrid']).optional(),
  region: z.string().trim().max(120).optional(),
  zone: z.string().trim().max(120).optional(),
  city_code: z.string().trim().max(120).optional(),
  subcity: z.string().trim().max(120).optional(),
  woreda: z.string().trim().max(120).optional(),
  verified: z.coerce.boolean().optional(),
  furnished: z.coerce.boolean().optional(),
  wifi: z.coerce.boolean().optional(),
  status: z.enum(LISTING_STATUS_VALUES).optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'rating_desc']).default('newest'),
});

export const bookingQuerySchema = paginationSchema.extend({
  status: z.enum(BOOKING_STATUS_VALUES).optional(),
  listing_id: uuidSchema.optional(),
  unit_id: uuidSchema.optional(),
});

export const paymentQuerySchema = paginationSchema.extend({
  status: z.enum(PAYMENT_STATUS_VALUES).optional(),
});

/* ── Helper ──────────────────────────────────────────────────────────────── */

export function safeParseWithI18nKeys(schema, payload) {
  const result = schema.safeParse(payload);
  if (result.success) {
    return { success: true, data: result.data };
  }

  const firstIssue = result.error.issues[0];
  return {
    success: false,
    error: firstIssue?.message || 'errors.validation',
    field: firstIssue?.path?.join('.') || undefined,
  };
}