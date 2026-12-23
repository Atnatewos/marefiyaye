/**
 * English Locale — Errors Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/en/errors.js
 * Scope: user-facing error messages shared between API and web.
 */
export default {
  errors: {
    generic: 'Something went wrong. Please try again.',
    network: 'Network error. Check your connection and try again.',
    timeout: 'The request timed out. Please retry.',
    unknown: 'An unexpected error occurred.',
    validation: 'Please review the highlighted fields.',
    notFound: 'Not found',
    forbidden: 'You do not have permission to do that.',
    unauthorized: 'Please log in to continue.',
    conflict: 'This action conflicts with the current state.',
    rateLimited: 'Too many attempts. Please wait and try again.',
    auth: {
      invalidCredentials: 'Invalid email or password.',
      emailTaken: 'An account with this email already exists.',
      phoneTaken: 'An account with this phone number already exists.',
      accountSuspended: 'Your account has been suspended. Contact support.',
      tokenInvalid: 'Your session is no longer valid. Please log in.',
      refreshExpired: 'Your session has expired. Please log in again.',
    },
    listing: {
      notFound: 'Listing not found.',
      notApproved: 'This listing is not available for booking.',
      hostInactive: 'This host is currently inactive.',
      suspended: 'This listing has been suspended.',
      notPerUnit: 'This listing is not a per-room property',
    },
    booking: {
      notFound: 'Booking not found.',
      datesInvalid: 'The selected dates are not valid.',
      datesInPast: 'Check-in date cannot be in the past.',
      tooManyGuests: 'This listing cannot host that many guests.',
      statusInvalid: 'This booking cannot be updated in its current state.',
      unitRequired: 'Please select a room before booking',
      unitNotAllowed: 'This listing cannot be booked per room',
      unitInactive: 'This room is not available',
      activeHoldExists: 'You already have an unpaid reservation. Complete or cancel it before booking another property.',
      notCancellable: 'This booking cannot be cancelled in its current state.',
    },
    payment: {
      notFound: 'Payment record not found.',
      receiptRequired: 'Please upload a payment receipt.',
      receiptTooLarge: 'Receipt file exceeds the {max}MB limit.',
      receiptInvalidType: 'Only PNG, JPG, and WEBP are accepted.',
      alreadySubmitted: 'This payment has already been submitted.',
    },
    upload: {
      failed: 'Upload failed. Please try again.',
      tooLarge: 'File is too large (max {max}MB).',
      invalidType: 'File type is not allowed.',
    },
    admin: {
      forbidden: 'Only admins can perform this action.',
      superAdminOnly: 'Only super admins can perform this action.',
      cannotImpersonateSelf: 'You cannot impersonate yourself.',
      targetNotImpersonable: 'This account cannot be impersonated.',
      settingInvalid: 'Invalid value for this setting.',
      settingNotFound: 'Setting key does not exist.',
    },
    config: {
      missing: 'A required configuration is missing.',
      invalid: 'A configuration value is invalid.',
    },
    security: {
      csrfMissing: 'Security check failed. Please refresh the page.',
      invalidOrigin: 'Request origin is not allowed.',
    },
  },
};