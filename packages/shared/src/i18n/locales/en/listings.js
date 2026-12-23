/**
 * English Locale — Listings Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/en/listings.js
 *
 * Scope: property cards, detail page, amenities, house rules, and the
 * search cascade + when panel chrome.
 *
 * New in this batch:
 *   - `detail.propertyType` — label for the type chip
 *   - `detail.bookingModelWhole` / `bookingModelPerUnit` — labels
 *   - `detail.roomsComingSoon` — the hint shown on per-unit detail pages
 *   - `type.<Value>` — fallback labels when config isn't loaded
 */

export default {
  listings: {
    card: {
      hybridBadge: 'Hybrid Stay',
      reviews: '({count} reviews)',
      pricePerNight: '{amount} ETB / night',
      pricePerMonth: '{amount} ETB / month',
      fromPrice: 'from {amount} ETB',
    },
    detail: {
      reviewsLink: '{count} reviews',
      verifiedListing: 'Verified Listing',
      unverifiedListing: 'Pending verification',
      hostedBy: 'Entire {type} hosted by MAREFIYAYE Host',
      bedBathFurnished: '{bedrooms} Bedrooms • {bathrooms} Bathrooms • {furnished}',
      furnished: 'Furnished',
      unfurnished: 'Unfurnished',
      about: 'About this space',
      amenities: 'What this place offers',
      houseRules: 'House rules & Cancellation',
      flexibleCancellation: 'Flexible Cancellation',
      flexibleCancellationDesc: 'Cancel up to 24 hours before check-in for a full refund on short stays.',
      bankGuarantee: 'Direct Bank Guarantee',
      bankGuaranteeDesc: 'Funds are held securely by MAREFIYAYE until successful check-in.',
      propertyType: 'Property type',
      bookingModelWhole: 'Whole property',
      bookingModelPerUnit: 'Per-unit (rooms)',
      roomsComingSoon: 'Room selection coming soon',
      chooseRoom: 'Choose your room',
      chooseRoomHint: '{count} rooms available',
      roomSelected: 'Selected',

      /* Option 4 — Grouped Accordion keys */
      noCategory: 'Rooms',
      categoryStandard: 'Standard',
      categoryDeluxe: 'Deluxe',
      categorySuite: 'Suite',
      categoryPremium: 'Premium',
      categoryOther: 'Other',
      roomsAvailable: '{count} rooms available',
      roomsAvailableOne: '1 room available',
      fromPrice: 'from {amount} ETB',
      collapseSection: 'Collapse',
      expandSection: 'Expand',

      /* Mobile booking bar + sheet */
      mobileBookingBar: 'Booking',
      chooseRoomFirst: 'Choose a room first',
      selectDates: 'Select dates',
      selectRoom: 'Select room',
      reserve: 'Reserve',
      bookingSheetTitle: 'Book your stay',
      bookingSheetClose: 'Close',

      /* Room summary card (in-sheet, per-unit only) */
      yourRoom: 'Your room',
      changeRoom: 'Change room',
      changeRoomHint: 'Tap to change',
      pickRoomFirst: 'Pick a room before booking',
    },
    highlight: {
      workspace: 'Dedicated Workspace & Generator Backup',
      workspaceDesc: 'Uninterrupted electricity and high-speed fiber internet for work or leisure.',
      verified: 'Verified Property Inspection',
      verifiedDesc: 'Inspected by MAREFIYAYE field agents. Zero hidden broker commission.',
    },
    amenity: {
      wifi: 'Fiber High-Speed WiFi',
      generator: 'Backup Generator (Automatic)',
      parking: 'Free On-Premises Parking',
      security: '24/7 Gated Security',
      tv: 'Smart TV with DSTV & Netflix',
      waterTank: 'Continuous Water Reserve Tank',
      kitchen: 'Fully Equipped Kitchen',
      airConditioning: 'Air Conditioning',
      washer: 'Washing Machine',
      elevator: 'Elevator Access',
      balcony: 'Private Balcony',
      pool: 'Swimming Pool',
    },
    widget: {
      perNight: '/ night',
      perMonth: '/ month',
      tabShort: 'Daily Stay',
      tabLong: 'Monthly Lease',
      checkIn: 'CHECK-IN',
      checkOut: 'CHECKOUT',
      addDate: 'Add date',
      guests: 'GUESTS',
      guestLabel: '1 guest',
      guestLabelPlural: '{count} guests',
      reserveCta: 'Reserve & Pay via Bank Transfer',
      paymentNote: 'Direct manual payment with CBE, Telebirr, or CBE Birr receipt proof.',
      totalAmount: 'Total Amount',
    },
    /**
     * Fallback labels for property types. The primary source of truth is
     * `features.property_types_list` in the config — these keys are only
     * used if config lookup returns nothing (e.g. before the config loads
     * on a first render).
     */
    type: {
      'Apartment':         'Apartment',
      'Villa':             'Villa',
      'Condo':             'Condo',
      'Studio':            'Studio',
      'Townhouse':         'Townhouse',
      'Bungalow':          'Bungalow',
      'Cottage':           'Cottage',
      'Cabin':             'Cabin',
      'Penthouse':         'Penthouse',
      'Loft':              'Loft',
      'Farmhouse':         'Farmhouse',
      'Chalet':            'Chalet',
      'Traditional House': 'Traditional House',
      'Tukul':             'Tukul',
      'Gojjo':             'Gojjo',
      'Office Space':      'Office Space',
      'Shop':              'Shop / Retail',
      'Warehouse':         'Warehouse',
      'Co-working Space':  'Co-working Space',
      'Hotel':             'Hotel',
      'Motel':             'Motel',
      'Resort':            'Resort',
      'Lodge':             'Lodge',
      'Pension':           'Pension',
      'Hostel':            'Hostel',
      'Guest House':       'Guest House',
      'Bed & Breakfast':   'Bed & Breakfast',
    },
  },

  /* ── Location cascade chrome ── */
  searchCascade: {
    search: 'Search',
    searchRegions: 'Search regions…',
    searchZones: 'Search zones…',
    searchCities: 'Search cities…',
    searchSubcities: 'Search sub-cities…',
    searchWoredas: 'Search woredas…',
    anyAt: 'Any in {level}',
    noResults: 'No matches',
    suggestedDestinations: 'Suggested destinations',
    nearby: 'Nearby',
    nearbySubtitle: "Find what's around you",
    regionSubtitle: 'Explore the region',
    searchAnywhereFor: 'Search anywhere for "{query}"',
    searchAnywhereSubtitle: 'Find listings with this keyword',
  },

  /* ── When panel chrome ── */
  searchWhen: {
    duration: 'Duration',
  },
};