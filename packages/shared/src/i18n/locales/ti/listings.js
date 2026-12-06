/**
 * Tigrinya Locale — Listings Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/ti/listings.js
 *
 * Amenities: these are the terms hosts select in the listing form. They
 * mirror the values stored in the `listings.amenities` JSONB column. The
 * English key (wifi, generator, etc.) is the canonical value; the Tigrinya
 * text is what guests see.
 */

export default {
  listings: {
    card: {
      hybridBadge: 'ዝተሓመረ ገዛ', // Hybrid Stay
      reviews: '({count} ሓሳባት)', // ({count} reviews)
      pricePerNight: '{amount} ETB / ለይቲ', // {amount} ETB / night
      pricePerMonth: '{amount} ETB / ወርሒ', // {amount} ETB / month
      fromPrice: 'ካብ {amount} ETB', // from {amount} ETB
    },
    detail: {
      reviewsLink: '{count} ሓሳባት', // {count} reviews
      verifiedListing: 'ተረጋጊጹ ዝርዝር', // Verified Listing
      unverifiedListing: 'ይጽበ ዘሎ ምርግጋጽ', // Pending verification
      hostedBy: 'ምሉእ {type} ብኣስተናጋዲ Marefiyaye ዝሓዘ', // Entire {type} hosted by Marefiyaye Host
      bedBathFurnished: '{bedrooms} ክፍልታት መድበል • {bathrooms} ክፍልታት ሽቓቕ • {furnished}', // {bedrooms} Bedrooms • {bathrooms} Bathrooms • {furnished}
      furnished: 'ብሓበሬታ ዝተሰናደ', // Furnished
      unfurnished: 'ብዘይ ሓበሬታ', // Unfurnished
      about: 'ብዛዕባ እዚ ቦታ', // About this space
      amenities: 'እዚ ቦታ እንታይ ይህብ?', // What this place offers
      houseRules: 'ሕግታት ቤትን ምስራዝን', // House rules & Cancellation
      flexibleCancellation: 'ተወሳኺ ምስራዝ', // Flexible Cancellation
      flexibleCancellationDesc: 'ቅድሚ መእተዊ 24 ሰዓት ኣቐዲምካ ምስራዝ ንሓጺር ግዜ ዝኸውን ምሉእ ተመላሽ ይህብ።', // Cancel up to 24h before for full refund
      bankGuarantee: 'ብቐጥታ ዋሕዲ ባንክ', // Direct Bank Guarantee
      bankGuaranteeDesc: 'ክፍሊት ክሳብ ዝቕበል ብ Marefiyaye ብድሕንነት ይሕዝ።', // Funds held securely until check-in
    },
    highlight: {
      workspace: 'ብሕታዊ መስርሕን ጀነሬተርን', // Dedicated Workspace & Generator Backup
      workspaceDesc: 'ቀጻሊ ኤለክትሪክን ፈጣን ፋይበር ኢንተርነትን ንስራሕን ንዕረፍትን።', // Uninterrupted electricity + fiber internet
      verified: 'ተረጋጊጹ ምርመራ ንብረት', // Verified Property Inspection
      verifiedDesc: 'ብናይ Marefiyaye ወኪላት ተመሪሙ። ዘይተረኽበ ናይ ደላላ ክፍሊት የለን።', // Inspected by Marefiyaye field agents
    },
    amenity: {
      wifi: 'ፋይበር ፈጣን ዋይፋይ', // Fiber High-Speed WiFi
      generator: 'ተወሳኺ ጀነሬተር (ቀጻሊ)', // Backup Generator (Automatic)
      parking: 'ናጻ መዕረፊ መኪና', // Free On-Premises Parking
      security: '24/7 ዝተኸፈተ ጥበቃ', // 24/7 Gated Security
      tv: 'ስማርት ቲቪ ምስ DSTV & Netflix', // Smart TV with DSTV & Netflix
      waterTank: 'ቀጻሊ ታንኪ ማይ', // Continuous Water Reserve Tank
      kitchen: 'ብምሉኡ ዝተሰናደ ክሽን', // Fully Equipped Kitchen
      airConditioning: 'ኤርኮንዲሽን', // Air Conditioning
      washer: 'መሕጸቢ ክዳን', // Washing Machine
      elevator: 'ኤለቨተር', // Elevator Access
      balcony: 'ብሕታዊ ባልኮን', // Private Balcony
      pool: 'መሕለፊ ማይ', // Swimming Pool
    },
    widget: {
      perNight: '/ ለይቲ', // / night
      perMonth: '/ ወርሒ', // / month
      tabShort: 'መዓልታዊ ቆይታ', // Daily Stay
      tabLong: 'ወርሓዊ ኪራይ', // Monthly Lease
      checkIn: 'መእተዊ', // CHECK-IN
      checkOut: 'መውጽኢ', // CHECKOUT
      addDate: 'መዓልቲ ወስኽ', // Add date
      guests: 'ኣጋይሽ', // GUESTS
      guestLabel: '1 ኣጋይሽ', // 1 guest
      guestLabelPlural: '{count} ኣጋይሽ', // {count} guests
      reserveCta: 'ኣቐምጥን ብባንክ ክፈልን', // Reserve & Pay via Bank Transfer
      paymentNote: 'ብቀጥታ ብCBE፣ Telebirr ወይ CBE Birr ትረክብ ክፍሊት።', // Direct manual payment with CBE, Telebirr, or CBE Birr
      totalAmount: 'ጠቕላላ መጠን', // Total Amount
    },
  },
};