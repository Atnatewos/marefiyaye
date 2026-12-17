/**
 * Oromo Locale — Listings Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/om/listings.js
 *
 * Scope: property cards, detail page, amenities, house rules, and the
 * search cascade + when panel chrome.
 *
 * Mirrors `en/listings.js` — same namespaces, same key structure.
 */
export default {
  listings: {
    card: {
      hybridBadge: 'Jireenya Makaa fi Yeroo Dheeraa',
      reviews: '({count} yaada)',
      pricePerNight: '{amount} ETB / halkan',
      pricePerMonth: '{amount} ETB / ji\'a',
      fromPrice: 'kaasee {amount} ETB',
    },
    detail: {
      reviewsLink: 'yaada {count}',
      verifiedListing: 'Galmee Mirkanaa\'e',
      unverifiedListing: 'Mirkaneessuu eegaa jira',
      hostedBy: 'Guutuu {type} kan MAREFIYAYE Host keessaan qopheeffame',
      bedBathFurnished: 'Kutaa {bedrooms} • Mana fincaanii {bathrooms} • {furnished}',
      furnished: 'Meeshaalee qaba',
      unfurnished: 'Meeshaalee hin qabu',
      about: 'Waa\'ee bakka kanaa',
      amenities: 'Bakki kun maal kenna',
      houseRules: 'Seera mana fi Haquu',
      flexibleCancellation: 'Haquu Salphaa',
      flexibleCancellationDesc: 'Yeroo gabaabaa yoo ta\'e, sa\'aatii 24 dura hanga galmee haquun guutummaatti deebi\'a.',
      bankGuarantee: 'Wabii Baankii Kallattii',
      bankGuaranteeDesc: 'Maallaqni MAREFIYAYE biratti nagaadhaan qabamee hanga galmeen milkaa\'utti tura.',
    },
    highlight: {
      workspace: 'Bakka Hojii Addaa fi Back-up Jeneraatora',
      workspaceDesc: 'Elektirii addaan hin cinne fi inteernet faayibara saffisaa hojii yookaan boqonnaaf.',
      verified: 'Sakatta\'iinsa Qabeenya Mirkanaa\'e',
      verifiedDesc: 'Gareen MAREFIYAYE sakatta\'e. Komishinii daldalaa dhokataa hin qabu.',
    },
    amenity: {
      wifi: 'WiFi Faayibara Saffisaa',
      generator: 'Jeneraatora Back-up (Ofumaan hojjetu)',
      parking: 'Bakka Konkolaataa Bilisa',
      security: 'Nageenya Iddoo 24/7',
      tv: 'Smart TV DSTV fi Netflix waliin',
      waterTank: 'Tankii Bishaanii Itti Fufiinsa Qabu',
      kitchen: 'Kushiina Guutuu Qabu',
      airConditioning: 'Qilleensa Qabbaneessaa',
      washer: 'Maashinii Uffata Dhiqan',
      elevator: 'Liftii Olba\'iinsa',
      balcony: 'Balakoonii Dhuunfaa',
      pool: 'Bishaan Dhabamsiisaa',
    },
    widget: {
      perNight: '/ halkan',
      perMonth: '/ ji\'a',
      tabShort: 'Jireenya Guyyaa',
      tabLong: 'Liizii Ji\'aa',
      checkIn: 'SEENAA',
      checkOut: 'BA\'AA',
      addDate: 'Guyyaa dabali',
      guests: 'KEESSATTUU',
      guestLabel: 'keessattuu 1',
      guestLabelPlural: 'keessattuu {count}',
      reserveCta: 'Qabsiisi & Kaffaltii Baankii Transferiin',
      paymentNote: 'Kaffaltii harkaan kallattiin CBE, Telebirr, yookaan CBE Birr nagahee waliin.',
      totalAmount: 'Maallaqa Waliigalaa',
    },
  },

  /* ── Location cascade chrome ── */
  searchCascade: {
    search: 'Barbaadi',
    searchRegions: 'Naannoo barbaadi…',
    searchZones: 'Zoonii barbaadi…',
    searchCities: 'Magaalaa barbaadi…',
    searchSubcities: 'Magaalaa xiqqaa barbaadi…',
    searchWoredas: 'Aanaa barbaadi…',
    anyAt: 'Kamiyyuu {level} keessatti',
    noResults: 'Waliin hin deemne',
    suggestedDestinations: 'Bakkeewwan Durtii',
    nearby: 'Naannoo',
    nearbySubtitle: 'Waan si naannoo jiru argadhu',
    regionSubtitle: 'Naannoo sakatta\'i',
    searchAnywhereFor: 'Bakka kamiyyuu "{query}" barbaadi',
    searchAnywhereSubtitle: 'Galmeewwan jecha kana qaban barbaadi',
  },

  /* ── When panel chrome ── */
  searchWhen: {
    duration: 'Yeroo Turaa',
  },
};