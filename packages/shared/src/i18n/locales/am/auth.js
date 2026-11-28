/**
 * Amharic Locale — Auth Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/am/auth.js
 * Scope: login, register, password, impersonation, session messages.
 */
export default {
  auth: {
    login: {
      title: 'ግባ',
      subtitle: 'እንደገና እንኳን ደህና መጡ ወደ MAREFIYAYE',
      emailLabel: 'ኢሜይል',
      passwordLabel: 'የይለፍ ቃል',
      submit: 'ግባ',
      noAccount: 'አካውንት የለዎትም?',
      signUpLink: 'ተመዝገብ',
      forgotPassword: 'የይለፍ ቃል ረሱ?',
      forgotPasswordToast: 'የይለፍ ቃል መቀየር በቅርቡ ይመጣል',
      submitting: 'በመግባት ላይ…',
      successToast: 'እንኳን ደህና መጡ',
      layoutHeadline: 'እንደገና እንኳን ወደ Marefiyaye በደህና መጡ።',
      layoutSub: 'ቦታ ማስያዣዎችን ለማስተዳደር፣ ለአስተናጋጆች መልእክት ለመላክ እና በመላው ኢትዮጵያ የረጅም ጊዜ ውልዎችን ለመክፈት ይግቡ።',
    },
    register: {
      title: 'አካውንት ይፍጠሩ',
      subtitle: 'ወደ MAREFiYAYE ይቀላቀሉ',
      nameLabel: 'ሙሉ ስም',
      emailLabel: 'ኢሜይል',
      phoneLabel: 'የስልክ ቁጥር',
      passwordLabel: 'የይለፍ ቃል',
      confirmPasswordLabel: 'የይለፍ ቃል ያረጋግጡ',
      submit: 'አካውንት ፍጠር',
      hasAccount: 'አስቀድመው አካውንት አለዎት?',
      loginLink: 'ግባ',
      submitting: 'አካውንት በመፍጠር ላይ…',
      successToast: 'አካውንት ተፈጥሯል',
      phoneHelp: 'ይህን ለቦታ ማስያዣ ቅንጅት ብቻ እንጠቀምበታለን።',
      termsPrefix: 'አካውንት በመፍጠር የሚከተሉትን ተስማምተዋል፦',
      termsLink: 'ውሎች',
      termsAnd: 'እና',
      privacyLink: 'የግላዊነት መመሪያ',
      termsSuffix: '።',
      layoutHeadline: 'የMarefiyaye አካውንት ይፍጠሩ።',
      layoutSub: 'በመላው ኢትዮጵያ የተረጋገጡ ቤቶችን ያስይዙ ወይም ንብረትዎን በደቂቃዎች ውስጥ ይዘርዝሩ። የደላላ ክፍያ የለም፣ የተደበቀ ክፍያ የለም።',
    },
    forgot: {
      title: 'የይለፍ ቃልዎን ያስተካክሉ',
      subtitle: 'መግቢያዎን እንደገና እንዲያገኙ እንረዳዎታለን።',
      submit: 'የማስተካከያ አገናኝ ላክ',
    },
    logout: {
      title: 'ውጣ',
      confirm: 'በእርግጥ መውጣት ይፈልጋሉ?',
      successToast: 'ወጥተዋል',
    },
    session: {
      expired: 'ክፍለ-ጊዜዎ አልቋል። እባክዎ እንደገና ይግቡ።',
      unauthorized: 'ለመቀጠል መግባት ያስፈልግዎታል።',
      forbidden: 'ይህን ለማድረግ ፈቃድ የለዎትም።',
    },
    impersonation: {
      banner: 'እንደ {name} እየተወከሉ ነው',
      stop: 'ውክልናውን አቁም',
      started: 'አሁን እንደ {name} እየተወከሉ ነው',
      stopped: 'ወደ አስተዳዳሪ ክፍለ-ጊዜዎ ተመልሰዋል',
    },
    account: {
      suspended: {
        title: 'አካውንትዎ ታግዷል',
        message: 'አካውንትዎ ታግዷል። እባክዎ ድጋፍን ያግኙ።',
      },
      deleted: {
        title: 'አካውንትዎ ተወግዷል',
        message: 'ይህ አካውንት ከእንግዲህ የለም።',
      },
    },
    role: {
      guest: 'እንግዳ',
      host: 'አስተናጋጅ',
      admin: 'አስተዳዳሪ',
      superAdmin: 'ከፍተኛ አስተዳዳሪ',
    },
    layout: {
      back: '← ተመለስ',
      rights: 'የተዳቀለ ማረፊያ እና ሪል እስቴት',
      step1: 'ይቀላቀሉን',
      step2: 'ሙሉ ስም',
      step3: 'የስልክ ቁጥር (አማራጭ)',
    },
  },
};