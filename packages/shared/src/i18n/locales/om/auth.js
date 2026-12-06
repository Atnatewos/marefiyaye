/**
 * English Locale — Auth Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/en/auth.js
 * Scope: login, register, password, impersonation, session messages.
 */
export default {
  auth: {
    login: {
      title: 'Seeni',
      subtitle: 'Baga nagaan deebite MAREFIYAYE',
      emailLabel: 'Imeelii',
      passwordLabel: 'Jecha darbii',
      submit: 'Seeni',
      noAccount: 'Herrega hin qabduu?',
      signUpLink: 'Galmaa\'i',
      forgotPassword: 'Jecha darbii dagatte?',
      forgotPasswordToast: 'Jecha darbii haaromsuun dhiyeenyaan dhufa',
      submitting: 'Seenaa jira…',
      successToast: 'Baga nagaan deebite',
      layoutHeadline: 'Baga nagaan deebite Marefiyayetti.',
      layoutSub: 'Galmeewwan bulchuu, abbootii qabeenyaa ergaa erguu fi liizii yeroo dheeraa Itoophiyaa keessatti banuuf seeni.',
    },
    register: {
      title: 'Herrega kee uumi',
      subtitle: 'MAREFIYAYEtti makami',
      nameLabel: 'Maqaa guutuu',
      emailLabel: 'Imeelii',
      phoneLabel: 'Lakkoofsa bilbilaa',
      passwordLabel: 'Jecha darbii',
      confirmPasswordLabel: 'Jecha darbii mirkaneessi',
      submit: 'Herrega uumi',
      hasAccount: 'Herrega qabdaa?',
      loginLink: 'Seeni',
      submitting: 'Herrega uumaa jira…',
      successToast: 'Herregni uumame',
      phoneHelp: 'Kun qofa qindaa\'ina galmeetiif nu fayyada.',
      termsPrefix: 'Herrega uumuudhaan, walii galta',
      termsLink: 'Haala',
      termsAnd: 'fi',
      privacyLink: 'Imaammata Dhuunfaa',
      termsSuffix: '.',
      layoutHeadline: 'Herrega Marefiyaye kee uumi.',
      layoutSub: 'Mana mirkanaa\'e Itoophiyaa keessatti qabsiisi yookaan qabeenya kee daqiiqaa muraasa keessatti galmeessi. Kaffaltii daldalaa hin qabu, kaffaltii dhokataa hin qabu.',
    },
    forgot: {
      title: 'Jecha darbii kee haaromsi',
      subtitle: 'Dhuunfatti argachuu si gargaarru.',
      submit: 'Liinkii haaromsaa ergi',
    },
    logout: {
      title: 'Ba\'i',
      confirm: 'Mirkaneeffattee ba\'uu barbaadda?',
      successToast: 'Ba\'e',
    },
    session: {
      expired: 'Yeroon kee xumurame. Maaloo irra deebi\'ii seeni.',
      unauthorized: 'Itti fufuuf seenuu qabda.',
      forbidden: 'Kana gochuuf hayyama hin qabdu.',
    },
    impersonation: {
      banner: '{name} fakkeessaa jirta',
      stop: 'Fakkeessuu dhaabi',
      started: 'Amma {name} fakkeessaa jira',
      stopped: 'Gara seenaa admin keetti deebi\'e',
    },
    account: {
      suspended: {
        title: 'Herregni dhaabame',
        message: 'Herregni kee dhaabame. Maaloo deeggarsa qunnami.',
      },
      deleted: {
        title: 'Herregni haqame',
        message: 'Herregni kun hin jiru.',
      },
    },
    role: {
      guest: 'Keessattuu',
      host: 'Abbaa Qabeenyaa',
      admin: 'Admin',
      superAdmin: 'Super Admin',
    },
    layout: {
      back: '← Deebi\'i',
      rights: 'Jireenya Makaa fi Qabeenya Lafaa',
      step1: 'Nu Makami',
      step2: 'Maqaa Guutuu',
      step3: 'Lakkoofsa Bilbilaa (Filannoo)',
    },
  },
};