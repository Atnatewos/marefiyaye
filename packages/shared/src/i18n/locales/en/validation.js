/**
 * English Locale — Validation Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/en/validation.js
 * Scope: field-level validation messages shared by api (Zod) and web (form).
 */
export default {
  validation: {
    required: 'This field is required.',
    email: {
      required: 'Email is required.',
      invalid: 'Enter a valid email address.',
      taken: 'This email is already registered.',
    },
    password: {
      required: 'Password is required.',
      tooShort: 'Password must be at least {min} characters.',
      tooWeak: 'Password must include letters and numbers.',
      mismatch: 'Passwords do not match.',
    },
    phone: {
      invalid: 'Enter a valid Ethiopian phone number (+251…).',
      taken: 'This phone number is already registered.',
    },
    name: {
      tooShort: 'Name is too short.',
      tooLong: 'Name is too long.',
    },
    listing: {
      titleRequired: 'Listing title is required.',
      titleTooLong: 'Title must be under {max} characters.',
      descriptionRequired: 'Description is required.',
      locationRequired: 'Location is required.',
      ratePositive: 'Rate must be greater than zero.',
      imagesRequired: 'At least one image is required.',
      imagesTooMany: 'You can upload up to {max} images.',
      bedroomsInvalid: 'Number of bedrooms must be 1 or more.',
      bathroomsInvalid: 'Number of bathrooms must be 1 or more.',
    },
    booking: {
      checkInRequired: 'Check-in date is required.',
      checkOutRequired: 'Checkout date is required.',
      checkOutAfterCheckIn: 'Checkout must be after check-in.',
      checkInPast: 'Check-in cannot be in the past.',
      guestsPositive: 'Number of guests must be at least 1.',
      guestsMax: 'Up to {max} guests allowed for this listing.',
    },
    payment: {
      referenceRequired: 'Transaction reference is required.',
      referenceTooLong: 'Reference must be under {max} characters.',
      receiptRequired: 'Payment receipt is required.',
    },
    admin: {
      reasonRequired: 'A reason is required.',
      reasonTooLong: 'Reason must be under {max} characters.',
      colorInvalid: 'Enter a valid color code (e.g. #ffffff).',
      settingRequired: 'Value is required.',
    },
    string: {
      tooShort: 'Must be at least {min} characters.',
      tooLong: 'Must be under {max} characters.',
    },
    number: {
      invalid: 'Enter a valid number.',
      min: 'Must be at least {min}.',
      max: 'Must be at most {max}.',
    },
    date: {
      invalid: 'Enter a valid date.',
    },
    select: {
      required: 'Please choose an option.',
    },
    file: {
      invalidType: 'File type is not allowed.',
      tooLarge: 'File must be under {max}MB.',
    },
  },
};