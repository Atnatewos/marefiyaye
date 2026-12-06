/**
 * Tigrinya Locale — Common Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/ti/common.js
 *
 * Translation notes:
 *   - Navigation and button terms follow standard Tigrinya UI conventions.
 *   - Brand name "Marefiyaye" is preserved as-is (proper noun).
 *   - Amharic brand name "ማረፊያዬ" is preserved (it's the same word in both languages).
 *   - Domain-specific terms marked with TODO where Tigrinya is ambiguous.
 */

export default {
  common: {
    brand: {
      name: 'Marefiyaye',
      nameAm: 'ማረፊያዬ', // ማረፊያዬ is shared between Amharic and Tigrinya
      tagline: 'ናይ ኢትዮጵያ ዝተሓመረ ናይ ቤት ኪራይ መድረኽ', // "Ethiopia's integrated home rental platform"
    },
    nav: {
      home: 'መእተዊ', // Home / entrance
      explore: 'መርከቢ ገዛታት', // Explore stays
      saved: 'ተዓቂብካ', // Saved
      host: 'ኣስተናጋዲ ኩን', // Become a host
      login: 'እተው', // Log in
      logout: 'ውጻእ', // Log out
      register: 'ተመዝገብ', // Sign up / register
      dashboard: 'ዳሽቦርድ', // Dashboard (borrowed term, widely used)
      admin: 'ኣማሓዳሪ', // Admin
      profile: 'መግለጺ', // Profile
      bookings: 'ትእዛዛተይ', // My bookings
      notifications: 'መልእኽትታት', // Notifications
      settings: 'ምምዝጋን', // Settings
    },
    mode: {
      all: 'ኩሎም መርከቢታት', // All stays
      short: 'ናይ ሓጺር ግዜ (መዓልታዊ)', // Short-term (daily)
      long: 'ናይ ነዊሕ ግዜ (ወርሓዊ)', // Long-term (monthly)
    },
    button: {
      search: 'ድሕሪት', // Search
      reset: 'ኣተሓሳስባ', // Reset
      clear: 'ኣጽሪ', // Clear
      cancel: 'ሰርዝ', // Cancel
      confirm: 'ኣረጋግጽ', // Confirm
      save: 'ኣቐምጥ', // Save
      saved: 'ተቐሚጡ', // Saved
      submit: 'ኣቕርብ', // Submit
      back: 'ተመለስ', // Back
      next: 'ቀጻሊ', // Next
      close: 'ዕጸው', // Close
      copy: 'ቅዳሕ', // Copy
      copied: 'ተቐዲሑ', // Copied
      share: 'ኣካፍል', // Share
      delete: 'ሰርዝ', // Delete
      edit: 'ኣስተኻኽል', // Edit
      view: 'ተመልከት', // View
      approve: 'ኣጽድቕ', // Approve
      reject: 'ንጸግ', // Reject
      verify: 'ኣረጋግጽ', // Verify
      retry: 'ደጊምካ ፈትን', // Retry
      dismiss: 'ኣርሕቕ', // Dismiss
      clearAll: 'ኩሉ ኣጽሪ', // Clear all
      loadMore: 'ተወሳኺ ጽዓን', // Load more
      applyFilters: 'ማጻራሪታት ተግብር', // Apply filters
    },
    label: {
      location: 'ቦታ', // Location
      type: 'ዓይነት', // Type
      budget: 'ባጀት', // Budget
      guests: 'ኣጋይሽ', // Guests
      checkIn: 'መእተዊ መዓልቲ', // Check-in
      checkOut: 'መውጽኢ መዓልቲ', // Check-out
      status: 'ኩነታት', // Status
      actions: 'ተግባራት', // Actions
      reason: 'ምኽንያት', // Reason
      notes: 'ሓበሬታታት', // Notes
      name: 'ስም', // Name
      email: 'ኢመይል', // Email (borrowed term, standard)
      phone: 'ተሌፎን', // Phone (borrowed term)
      password: 'መሕለፊ ቃል', // Password
      date: 'መዓልቲ', // Date
      amount: 'መጠን', // Amount
      total: 'ጠቕላላ', // Total
      currency: 'ሰርዓት', // Currency
      language: 'ቋንቋ', // Language
      theme: 'ገጽታ', // Theme
    },
    unit: {
      night: 'ለይቲ', // night
      nights: 'ለይትታት', // nights
      month: 'ወርሒ', // month
      months: 'ኣዋርሕ', // months
      day: 'መዓልቲ', // day
      days: 'መዓልትታት', // days
      guest: 'ኣጋይሽ', // guest (singular)
      guests: 'ኣጋይሽ', // guests (plural — Tigrinya uses same form)
      room: 'ክፍሊ መድበል', // bedroom
      rooms: 'ክፍልታት መድበል', // bedrooms
      bath: 'ክፍሊ ሽቓቕ', // bathroom
      baths: 'ክፍልታት ሽቓቕ', // bathrooms
      nightPlural: 'ለይትታት', // nights
    },
    placeholder: {
      searchLocation: 'ኩሉ ክልላት ድሕሪት', // Search all regions
      searchType: 'ዝኾነ ዓይነት ንብረት', // Any property type
      searchBudget: 'ኣብነት: 30000', // e.g. 30000
      email: 'ንኣብነት: you@example.com', // e.g. you@example.com
      password: 'መሕለፊ ቃልካ ኣእቱ', // Enter your password
      phone: '+251 9XX XXX XXX', // Phone format (unchanged)
      ref: 'ቁጽሪ ምልክት ናይ ክፍሊት (ኣብነት: FT24098XXXXX)', // Transaction reference
    },
    state: {
      loading: 'ይጽዕን ኣሎ…', // Loading…
      saving: 'ይቕመጥ ኣሎ…', // Saving…
      empty: 'እታ ገጽ ጸልሚታ እያ', // Nothing here yet
      error: 'ገለ ጸገም ተፈጢሩ', // Something went wrong
      success: 'ተዓዊቱ', // Success
      pending: 'ይጽበ ኣሎ', // Pending
      approved: 'ተፈቒዱ', // Approved
      rejected: 'ተነጺጉ', // Rejected
      active: 'ንጡፍ', // Active
      suspended: 'ተገዲፉ', // Suspended
      verified: 'ተረጋጊጹ', // Verified
      unverified: 'ዘይተረጋገጸ', // Unverified
      online: 'ኦንላይን', // Online (borrowed)
      offline: 'ኦፍላይን', // Offline (borrowed)
    },
    banner: {
      announcement: 'ምልክት', // Announcement
      dismiss: 'ኣርሕቕ', // Dismiss
      close: 'ዕጸው', // Close
    },
    notifications: {
      title: 'መልእኽትታት', // Notifications
      empty: 'ሓድሽ መልእኽቲ የለን', // No new notifications
      markAllRead: 'ኩሉ ከም ዝተነበበ ምልክት ግበር', // Mark all as read
      clearAll: 'ኩሉ ኣጽሪ', // Clear all
    },
    footer: {
      rights: 'ብSoDar ዝተሰርሐ፣ ኩሉ መሰሉ ዝተሓለወ', // Powered by SoDar, All rights reserved
      support: 'ናይ ከባቢ ደገፍ', // Local support
      supportLine: 'ደገፍ ብኣማርኛን ትግርኛን', // Support in Amharic and Tigrinya (adjusted)
      neighborhoods: 'ህቡባት ከባቢታት', // Popular neighborhoods
    },
    misc: {
      optional: 'ኣማራጺ', // Optional
      required: 'ኣስፈላጊ', // Required
      selected: 'ተመሪጹ', // Selected
      unselected: 'ዘይተመርጸ', // Not selected
      or: 'ወይ', // or
      and: 'ን', // and
      of: 'ናይ', // of
      page: 'ገጽ', // Page
      showing: 'ይርአ ኣሎ', // Showing
      results: 'ውጽኢታት', // Results
      resultsOne: 'ውጽኢት', // Result (singular)
    },
    theme: {
      light: 'ብርሃን ገጽታ', // Light mode
      dark: 'ጸልማት ገጽታ', // Dark mode
      system: 'ናይ ስርዓት ገጽታ', // System theme
    },
  },
};