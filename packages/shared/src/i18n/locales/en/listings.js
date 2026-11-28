/**
 * English Locale — Listings Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/en/listings.js
 * Scope: property cards, detail page, amenities, house rules.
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
  },
};