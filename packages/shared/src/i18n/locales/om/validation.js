/**
 * English Locale — Validation Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/en/validation.js
 * Scope: field-level validation messages shared by api (Zod) and web (form).
 */
export default {
  validation: {
    required: 'Dirreen kun barbaachisa.',
    email: {
      required: 'Imeelii barbaachisa.',
      invalid: 'Imeelii sirrii galchi.',
      taken: 'Imeeliin kun duraan galmaa\'eera.',
    },
    password: {
      required: 'Jecha darbii barbaachisa.',
      tooShort: 'Jechi darbii yoo xiqqaate qubee {min} qabaachuu qaba.',
      tooWeak: 'Jechi darbii qubee fi lakkoofsa qabaachuu qaba.',
      mismatch: 'Jechoonni darbii wal hin fakkaatan.',
    },
    phone: {
      invalid: 'Lakkoofsa bilbilaa Itoophiyaa sirrii galchi (+251…).',
      taken: 'Lakkoofsi bilbilaa kun duraan galmaa\'eera.',
    },
    name: {
      tooShort: 'Maqaan baay\'ee gabaabaa dha.',
      tooLong: 'Maqaan baay\'ee dheeraa dha.',
    },
    listing: {
      titleRequired: 'Mata duree galmee barbaachisa.',
      titleTooLong: 'Mata dureen qubee {max} gadi ta\'uu qaba.',
      descriptionRequired: 'Ibsi barbaachisa.',
      locationRequired: 'Bakki barbaachisa.',
      ratePositive: 'Gatii zero caalaa ta\'uu qaba.',
      imagesRequired: 'Yoo xiqqaate suuraa tokko barbaachisa.',
      imagesTooMany: 'Hanga suuraa {max} ol fe\'uu dandeessa.',
      bedroomsInvalid: 'Lakkoofsi kutaa rafannaa 1 yookaan isaa ol ta\'uu qaba.',
      bathroomsInvalid: 'Lakkoofsi mana fincaanii 1 yookaan isaa ol ta\'uu qaba.',
    },
    booking: {
      checkInRequired: 'Guyyaan seenaa barbaachisa.',
      checkOutRequired: 'Guyyaan ba\'aa barbaachisa.',
      checkOutAfterCheckIn: 'Ba\'aan seenaa booda ta\'uu qaba.',
      checkInPast: 'Seenaan darbe ta\'uu hin danda\'u.',
      guestsPositive: 'Lakkoofsi keessattuu yoo xiqqaate 1 ta\'uu qaba.',
      guestsMax: 'Hanga keessattuu {max} galmee kanaaf hayyamame.',
    },
    payment: {
      referenceRequired: 'Lakkoofsi wabii daldalaa barbaachisa.',
      referenceTooLong: 'Wabiin qubee {max} gadi ta\'uu qaba.',
      receiptRequired: 'Nagaheen kaffaltii barbaachisa.',
    },
    admin: {
      reasonRequired: 'Sababni barbaachisa.',
      reasonTooLong: 'Sababni qubee {max} gadi ta\'uu qaba.',
      colorInvalid: 'Koodii halluu sirrii galchi (fkn #ffffff).',
      settingRequired: 'Gatiin barbaachisa.',
    },
    string: {
      tooShort: 'Yoo xiqqaate qubee {min} ta\'uu qaba.',
      tooLong: 'Qubee {max} gadi ta\'uu qaba.',
    },
    number: {
      invalid: 'Lakkoofsa sirrii galchi.',
      min: 'Yoo xiqqaate {min} ta\'uu qaba.',
      max: 'Hanga {max} ta\'uu qaba.',
    },
    date: {
      invalid: 'Guyyaa sirrii galchi.',
    },
    select: {
      required: 'Maaloo filannoo tokko filadhu.',
    },
    file: {
      invalidType: 'Gosa faayilii kun hin hayyamamu.',
      tooLarge: 'Faayiliin {max}MB gadi ta\'uu qaba.',
    },
  },
};