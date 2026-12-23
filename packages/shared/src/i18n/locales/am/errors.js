/**
 * Amharic Locale — Errors Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/am/errors.js
 * Scope: user-facing error messages shared between API and web.
 */
export default {
  errors: {
    generic: 'ችግር አጋጥሟል። እባክዎ እንደገና ይሞክሩ።',
    network: 'የኔትወርክ ችግር። ግንኙነትዎን ያረጋግጡና እንደገና ይሞክሩ።',
    timeout: 'ጥጥያቄው ጊዜው አልፎበታል። እባክዎ እንደገና ይሞክሩ።',
    unknown: 'ያልተጠበቀ ስህተት ተከስቷል።',
    validation: 'እባክዎ ምልክት የተደረገባቸውን መስኮች ይገምግሙ።',
    notFound: 'አልተገኘም',
    forbidden: 'ይህን ለማድረግ ፈቃድ የለዎትም።',
    unauthorized: 'ለመቀጠል እባክዎ ይግቡ።',
    conflict: 'ይህ እርምጃ ከአሁኑ ሁኔታ ጋር ይጋጫል።',
    rateLimited: 'በጣም ብዙ ሙከራዎች። እባክዎ ትንሽ ይጠብቁ እና እንደገና ይሞክሩ።',
    auth: {
      invalidCredentials: 'የተሳሳተ ኢሜይል ወይም የይለፍ ቃል።',
      emailTaken: 'በዚህ ኢሜይል የተመዘገበ መለያ ቀድሞውኑ አለ።',
      phoneTaken: 'በዚህ ስልክ ቁጥር የተመዘገበ መለያ ቀድሞውኑ አለ።',
      accountSuspended: 'መለያዎ ታግዷል። የድጋፍ ቡድኑን (Support) ያግኙ።',
      tokenInvalid: 'መለያዎ ታግዷል። የድጋፍ ቡድኑን (Support) ያግኙ።',
      refreshExpired: 'የአሁኑ ክፍለ ጊዜዎ (Session) ጊዜው አልፎበታል። እባክዎ እንደገና ይግቡ።',
    },
    listing: {
      notFound: 'ዝርዝሩ (Listing) አልተገኘም።',
      notApproved: 'ይህ ዝርዝር ለቦታ ማስያዝ አይገኝም።',
      hostInactive: 'ይህ አስተናጋጅ በአሁኑ ጊዜ ንቁ አይደለም።',
      suspended: 'ይህ ዝርዝር ታግዷል።',
    },
    booking: {
      notFound: 'ቦታ ማስያዣ አልተገኘም።',
      datesInvalid: 'የተመረጡት ቀናት ትክክል አይደሉም።',
      datesInPast: 'የመግቢያ (Check-in) ቀን ያለፈበት ሊሆን አይችልም።',
      tooManyGuests: 'ይህ ዝርዝር ይህን ያህል እንግዶችን ማስተናገድ አይችልም።',
      statusInvalid: 'ይህ ቦታ ማስያዣ በአሁኑ ሁኔታው ላይ ማዘመን አይቻልም።',
      activeHoldExists: 'ያልተከፈለ ቦታ ማስያዝ አለዎት። ሌላ ንብረት ከማስያዝ በፊት ክፍያውን ያጠናቅቁ ወይም ይሰርዙ።',
      notCancellable: 'ይህ ቦታ ማስያዣ በአሁኑ ሁኔታው ላይ መሰረዝ አይቻልም።',
    },
    payment: {
      notFound: 'የክፍያ መዝገብ አልተገኘም።',
      receiptRequired: 'እባክዎ የክፍያ ደረሰኝ ይስቀሉ።',
      receiptTooLarge: 'የደረሰኝ ፋይሉ ከ{max}MB ገደብ በላይ ነው።',
      receiptInvalidType: 'PNG፣ JPG እና WEBP ብቻ የፋይል አይነቶች ብቻ ተቀባይነት አላቸው።',
      alreadySubmitted: 'ይህ ክፍያ አስቀድሞ ገብቷል።',
    },
    upload: {
      failed: 'መጫን (Upload) አልተሳካም። እባክዎ እንደገና ይሞክሩ።',
      tooLarge: 'ፋይሉ በጣም ትልቅ ነው (ከፍተኛው {max} ሜጋባይት (MB) ነው)።',
      invalidType: 'የፋይል አይነት አይፈቀድም።',
    },
    admin: {
      forbidden: 'ይህንን ተግባር ማከናወን የሚችሉት አስተዳዳሪዎች (Admins) ብቻ ናቸው።',
      superAdminOnly: 'ይህንን ተግባር ማከናወን የሚችሉት ዋና አስተዳዳሪዎች (Super admins) ብቻ ናቸው።',
      cannotImpersonateSelf: 'ራስዎን እንደ ሌላ ሰው መወከል አይችሉም።',
      targetNotImpersonable: 'ይህ አካውንት እንደ ሌላ ሰው አይችሉም።',
      settingInvalid: 'ለዚህ ቅንብር የተሰጠው ዋጋ ትክክል አይደለም።',
      settingNotFound: 'የቅንብር ቁልፍ የለም።',
    },
    config: {
      missing: 'አስፈላጊ የሆነ ውቅር (Configuration) ጠፍቷል።',
      invalid: 'የውቅር ዋጋ ትክክል አይደለም።',
    },
    security: {
      csrfMissing: 'የደህንነት ማረጋገጫ አልተሳካም። እባክዎ ገጹን ያድሱ (Refresh)።',
      invalidOrigin: 'ጥያቄው የመጣበት ምንጭ (Origin) አይፈቀድም።',
    },
  },
};