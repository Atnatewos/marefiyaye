/**
 * English Locale — Errors Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/en/errors.js
 * Scope: user-facing error messages shared between API and web.
 */
export default {
  errors: {
    generic: 'Wanti tokko dogoggora ta\'e. Maaloo irra deebi\'i.',
    network: 'Dogoggora neetwoorkii. Quunnamtii kee ilaaliitii irra deebi\'i.',
    timeout: 'Gaaffiin yeroo darbe. Maaloo irra deebi\'i.',
    unknown: 'Dogoggorri hin eegamne uumame.',
    validation: 'Maaloo dirreewwan mallattoo qaban ilaali.',
    notFound: 'Hin argamne',
    forbidden: 'Kana gochuuf hayyama hin qabdu.',
    unauthorized: 'Itti fufuuf maaloo seeni.',
    conflict: 'Sochiin kun haala ammaa waliin walitti bu\'a.',
    rateLimited: 'Yaaliin baay\'ee ta\'e. Maaloo eegii irra deebi\'i.',
    auth: {
      invalidCredentials: 'Imeelii yookaan jecha darbii dogoggora.',
      emailTaken: 'Herregni imeelii kanaan duraan jira.',
      phoneTaken: 'Herregni lakkoofsa bilbilaa kanaan duraan jira.',
      accountSuspended: 'Herregni kee dhaabame. Deeggarsa qunnami.',
      tokenInvalid: 'Yeroon kee amma hin fayyadu. Maaloo seeni.',
      refreshExpired: 'Yeroon kee xumurame. Maaloo irra deebi\'ii seeni.',
    },
    listing: {
      notFound: 'Galmeen hin argamne.',
      notApproved: 'Galmeen kun qabsiisaaf hin jiru.',
      hostInactive: 'Abbaan qabeenyaa kun amma socho\'aa hin ta\'u.',
      suspended: 'Galmeen kun dhaabame.',
    },
    booking: {
      notFound: 'Galmeen hin argamne.',
      datesInvalid: 'Guyyaan filatame sirrii hin ta\'u.',
      datesInPast: 'Guyyaan seenaa darbe ta\'uu hin danda\'u.',
      tooManyGuests: 'Galmeen kun keessattuu baay\'ee kana hin qabatu.',
      statusInvalid: 'Galmeen kun haala ammaa keessatti haaromfamuu hin danda\'u.',
    },
    payment: {
      notFound: 'Galmeen kaffaltii hin argamne.',
      receiptRequired: 'Maaloo nagahee kaffaltii fe\'i.',
      receiptTooLarge: 'Faayiliin nagahee daangaa {max}MB caala.',
      receiptInvalidType: 'PNG, JPG, fi WEBP qofa fudhatama.',
      alreadySubmitted: 'Kaffaltiin kun duraan dhiyaateera.',
    },
    upload: {
      failed: 'Olkaa\'uun hin milkoofne. Maaloo irra deebi\'i.',
      tooLarge: 'Faayiliin baay\'ee guddaa dha (hanga {max}MB).',
      invalidType: 'Gosa faayilii kun hin hayyamamu.',
    },
    admin: {
      forbidden: 'Admin qofti sochii kana raawwachuu danda\'a.',
      superAdminOnly: 'Super admin qofti sochii kana raawwachuu danda\'a.',
      cannotImpersonateSelf: 'Ofii kee fakkeessuu hin dandeessu.',
      targetNotImpersonable: 'Herregni kun fakkeessamuu hin danda\'u.',
      settingInvalid: 'Gatiin qindaa\'ina kanaaf sirrii hin ta\'u.',
      settingNotFound: 'Furtuun qindaa\'inaa hin jiru.',
    },
    config: {
      missing: 'Qindaa\'inni barbaachisu hin jiru.',
      invalid: 'Gatiin qindaa\'inaa tokko sirrii hin ta\'u.',
    },
    security: {
      csrfMissing: 'Sakatta\'iinsi nageenyaa hin milkoofne. Maaloo fuula haaromsi.',
      invalidOrigin: 'Maddi gaaffii hin hayyamamu.',
    },
  },
};