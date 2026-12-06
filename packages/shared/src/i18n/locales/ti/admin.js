/**
 * Tigrinya Locale — Admin Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/ti/admin.js
 *
 * Scope: admin panel — sidebar, overview, moderation, settings, audit.
 *        Domain-specific admin terms (e.g. "commission override",
 *        "impersonation") carry a `// TODO: native review` marker where
 *        Tigrinya is ambiguous or the term is coined.
 */

export default {
  admin: {
    sidebar: {
      overview: 'ሓፈሻዊ ትሕዝቶ', // Overview
      listings: 'ዝርዝራት', // Listings
      bookings: 'ትእዛዛት', // Bookings
      payments: 'ክፍሊታት', // Payments
      users: 'ተጠቀምቲ', // Users
      hosts: 'ኣስተናጋድቲ', // Hosts
      settings: 'ምምዝጋን', // Settings
      i18n: 'ትርጉማት', // Translations
      banners: 'ባነራት', // Banners
      broadcast: 'ምልክታት', // Broadcasts
      auditLog: 'መዝገብ ተቖጻጽሮ', // Audit Log
      bankAccounts: 'ናይ ባንክ ሒሳባት', // Bank Accounts
      backToSite: 'ናብ መርበብ ተመለስ', // Back to site
    },
    overview: {
      title: 'ናይ ኣማሓዳሪ ሓፈሻዊ ትሕዝቶ', // Admin overview
      subtitle: 'ናይ መድረኽ ንጥፈትን ዝጽበ ስራሕን ሓፈሻዊ ትሕዝቶ።', // Snapshot of platform activity and pending work.
      totalUsers: 'ጠቕላላ ተጠቀምቲ', // Total users
      totalHosts: 'ጠቕላላ ኣስተናጋድቲ', // Total hosts
      totalListings: 'ዝርዝራት', // Listings
      pendingApprovals: 'ዝጽበ ፍቓድ', // Pending approvals
      revenueThisMonth: 'እቶት (እዚ ወርሒ)', // Revenue (this month)
      pendingPayments: 'ኣብ ትሕቲ ምርግጋጽ ክፍሊታት', // Payments under review
      needsAttention: 'ቆጻጽሮ የድልዮ', // Needs attention
      platformStats: 'ናይ መድረኽ ስታቲስቲክስ', // Platform stats
      recentActivity: 'ናይ ቀረባ ንጥፈት', // Recent activity
      viewAll: 'ኩሉ ተመልከት', // View all
      noActivity: 'ናይ ቀረባ ንጥፈት የለን', // No recent activity
      pendingHosts: 'ምርግጋጽ ዝጽበዩ ኣስተናጋድቲ', // Hosts pending verification
    },
    listings: {
      title: 'ምርግጋጽ ዝርዝራት', // Listings moderation
      approve: 'ዝርዝር ኣጽድቕ', // Approve listing
      reject: 'ዝርዝር ንጸግ', // Reject listing
      suspend: 'ዝርዝር ኣቋርጽ', // Suspend listing
      empty: 'ኣብዚ ማጻራሪ ዝኾነ ዝርዝር የለን።', // No listings in this filter.
      confirmApproveTitle: 'እዚ ዝርዝር ኣጽድቕ?', // Approve this listing?
      confirmApproveDesc: '"{title}" ብኣገልጋሊ ይርአ።', // "{title}" will be publicly visible.
      confirmRejectTitle: 'እዚ ዝርዝር ንጸግ?', // Reject this listing?
      confirmRejectDesc: 'ኣስተናጋዲ ንኽትካኽ ምልክት ይረክብ።', // The host will be notified to fix it.
      confirmSuspendTitle: 'እዚ ዝርዝር ኣቋርጽ?', // Suspend this listing?
      confirmSuspendDesc: 'ዝርዝር ካብ ኣጋይሽ ይሕባእ።', // The listing will be hidden from guests.
      rejectTitle: 'ዝርዝር ንጸግ', // Reject listing
      suspendTitle: 'ዝርዝር ኣቋርጽ', // Suspend listing
      reasonDesc: 'ስለምንታይ "{title}" ይንጸግ ኣሎ ግለጽ።', // Explain why "{title}" is being rejected.
      rejectReasonLabel: 'ምኽንያት ንጽግ', // Rejection reason
      approveSuccess: 'ዝርዝር ተፈቒዱ', // Listing approved
      rejectSuccess: 'ዝርዝር ተነጺጉ', // Listing rejected
      suspendSuccess: 'ዝርዝር ተኣቋሪጹ', // Listing suspended
    },
    payments: {
      title: 'ምርግጋጽ ክፍሊት', // Payment verification
      verify: 'ክፍሊት ኣረጋግጽ', // Verify payment
      reject: 'ክፍሊት ንጸግ', // Reject payment
      viewReceipt: 'ትረክብ ተመልከት', // View receipt
      rejectReasonLabel: 'ምኽንያት', // Reason
      rejectReasonPlaceholder: 'ስለምንታይ ግለጽ', // Explain why
      verifiedSuccess: 'ክፍሊት ተረጋጊጹ', // Payment verified
      rejectedSuccess: 'ክፍሊት ተነጺጉ', // Payment rejected
      empty: 'ኣብዚ ማጻራሪ ክፍሊት የለን።', // No payments in this filter.
      confirmVerifyTitle: 'እዚ ክፍሊት ኣረጋግጽ?', // Verify this payment?
      confirmVerifyDesc: '{amount} ETB ንትእዛዝ {code} ተረጋጊጹ ተባሂሉ ይምዝገብ።', // {amount} ETB for booking {code} will be marked verified.
      rejectTitle: 'ክፍሊት ንጸግ', // Reject payment
      rejectDesc: 'ምኽንያት ንጽግ ንትእዛዝ {code}', // Rejection reason for booking {code}
    },
    users: {
      title: 'ተጠቀምቲ', // Users
      suspend: 'ተጠቃሚ ኣቋርጽ', // Suspend user
      reactivate: 'ተጠቃሚ ተመልስ', // Reactivate user
      impersonate: 'ተጠቃሚ ውከል', // Impersonate user
      impersonateHint: 'ጸገማት ንምፍታሕ ከምዚ ተጠቃሚ እተው', // Log in as this user to troubleshoot
      confirmReactivateTitle: 'እዚ ሒሳብ ተመልስ?', // Reactivate this account?
      confirmReactivateDesc: '{name} መእተዊ ይረክብ።', // {name} will regain access.
      suspendTitle: 'ተጠቃሚ ኣቋርጽ', // Suspend user
      suspendReasonDesc: 'ተጠቃሚ ይወጽእን ክኣቱ ኣይክእልን።', // User will be logged out and unable to log in.
      reasonLabel: 'ምኽንያት', // Reason
      suspendSuccess: 'ተጠቃሚ ተኣቋሪጹ', // User suspended
      reactivateSuccess: 'ተጠቃሚ ተመሊሱ', // User reactivated
    },
    hosts: {
      title: 'ኣስተናጋድቲ', // Hosts
      verify: 'ኣስተናጋዲ ኣረጋግጽ', // Verify host
      reject: 'ኣስተናጋዲ ንጸግ', // Reject host
      confirmVerifyTitle: 'እዚ ኣስተናጋዲ ኣረጋግጽ?', // Verify this host?
      confirmVerifyDesc: '{name} ንብረት ክምዝግብ ይኽእል።', // {name} will be able to list properties.
      rejectTitle: 'ኣስተናጋዲ ንጸግ', // Reject host
      reasonDesc: 'ስለምንታይ እዚ ኣስተናጋዲ ይንጸግ ኣሎ ግለጽ።', // Explain why this host is being rejected.
      rejectReasonLabel: 'ምኽንያት', // Reason
      empty: 'ኣብዚ ማጻራሪ ኣስተናጋዲ የለን።', // No hosts in this filter.
    },
    settings: {
      title: 'ቅጥዒ መድረኽ', // Platform settings
      subtitle: 'ኩሉ ዝምዘግን ባህሪ ኣብዚ ኣሎ። ለውጥታት ብቕጽበት ይተግብሩ።', // Every configurable behavior lives here. Changes apply immediately.
      saveSuccess: 'ቅጥዒ ተቐሚጡ', // Settings saved
      saveError: 'ቅጥዒ ክቕመጥ ኣይተኻእለን', // Could not save settings
      category: {
        general: 'ሓፈሻዊ', // General
        commission: 'ኮምሽን', // Commission
        payment: 'ክፍሊታት', // Payments
        features: 'ባህርያት', // Features
        theme: 'ገጽታ', // Theme
        booking: 'ትእዛዝ', // Booking
        seo: 'SEO', // SEO (kept as-is)
      },
    },
    bankAccounts: {
      title: 'ናይ ባንክ ሒሳባት', // Bank accounts
      subtitle: 'ብኢድ ክፍሊት ኣብ ዝካየድ ግዜ ንኣጋይሽ ዝርአዩ ሒሳባት።', // Accounts shown to guests during manual bank transfers.
      add: 'ናይ ባንክ ሒሳብ ወስኽ', // Add bank account
      edit: 'ሒሳብ ኣስተኻኽል', // Edit account
      delete: 'ሒሳብ ሰርዝ', // Delete account
      reorder: 'ንምስራዕ ጎትት', // Drag to reorder
      field: {
        name: 'ዝርአ ስም', // Display name
        provider: 'ኣቕራቢ', // Provider
        accountName: 'ስም ባለቤት ሒሳብ', // Account holder name
        accountNumber: 'ቁጽሪ ሒሳብ', // Account number
        instructions: 'መምርሒታት', // Instructions
        isActive: 'ንጡፍ', // Active
        displayOrder: 'ቅደም ተኸተል ምርኢት', // Display order
      },
    },
    banners: {
      title: 'ናይ ስብከት ባነራት', // Promotional banners
      add: 'ባነር ወስኽ', // Add banner
      edit: 'ባነር ኣስተኻኽል', // Edit banner
      delete: 'ባነር ሰርዝ', // Delete banner
      field: {
        placement: 'ቦታ', // Placement
        messageEn: 'መልእኽቲ (እንግሊዝኛ)', // Message (English)
        messageAm: 'መልእኽቲ (ኣማርኛ)', // Message (Amharic)
        linkUrl: 'URL ሊንክ', // Link URL
        linkLabelEn: 'ስም ሊንክ (እንግሊዝኛ)', // Link label (English)
        linkLabelAm: 'ስም ሊንክ (ኣማርኛ)', // Link label (Amharic)
        bgColor: 'ሕብሪ ድሕሪት', // Background color
        fgColor: 'ሕብሪ ጽሑፍ', // Text color
        startsAt: 'መጀመሪያ መዓልቲ', // Start date
        endsAt: 'መወዳእታ መዓልቲ', // End date
        isActive: 'ንጡፍ', // Active
        dismissible: 'ክርሕቕ ይኽእል', // Dismissible
      },
    },
    broadcasts: {
      title: 'መልእኽትታት ስብከት', // Broadcast messages
      subtitle: 'ንኣጋይሽ፣ ንኣስተናጋድቲ ወይ ንኩሉ ዝርአዩ ተለጠፍቲ ምልክታት።', // Sticky notices shown to guests, hosts, or everyone.
      add: 'ሓድሽ ስብከት', // New broadcast
      edit: 'ስብከት ኣስተኻኽል', // Edit broadcast
      delete: 'ስብከት ሰርዝ', // Delete broadcast
      field: {
        titleEn: 'ኣርእስቲ (እንግሊዝኛ)', // Title (English)
        titleAm: 'ኣርእስቲ (ኣማርኛ)', // Title (Amharic)
        bodyEn: 'ትሕዝቶ (እንግሊዝኛ)', // Body (English)
        bodyAm: 'ትሕዝቶ (ኣማርኛ)', // Body (Amharic)
        audience: 'ተመልከቲ', // Audience
        severity: 'ደረጃ ጾታ', // Severity
        startsAt: 'መጀመሪያ መዓልቲ', // Start date
        endsAt: 'መወዳእታ መዓልቲ', // End date
        isActive: 'ንጡፍ', // Active
      },
    },
    i18n: {
      title: 'ትርጉም ተተካኢ', // Translation overrides
      subtitle: 'ዝኾነ ውህደት ትርጉም ተክእ። ዝተቐመጡ ተተካኢ ኣብ ግዜ ስራሕ ይዕወቱ።', // Override any bundled translation. Saved overrides win at runtime.
      field: {
        lang: 'ቋንቋ', // Language
        namespace: 'ክፍሊ ትርጉም', // Namespace
        key: 'ቁልፊ', // Key
        value: 'ትርጉም', // Translation
      },
      addOverride: 'ተተካኢ ወስኽ', // Add override
      deleteOverride: 'ተተካኢ ሰርዝ', // Delete override
      savedSuccess: 'ተተካኢ ተቐሚጡ', // Override saved
    },
    audit: {
      title: 'መዝገብ ተቖጻጽሮ', // Audit log
      subtitle: 'ኩሉ ዝምልከት ናይ ኣማሓዳሪ ተግባር ኣብዚ ይመዝገብ።', // Every sensitive admin action is recorded here.
      field: {
        actor: 'ፈጻሚ', // Actor
        action: 'ተግባር', // Action
        resource: 'ጸጋ', // Resource
        ip: 'IP', // IP (kept as-is)
        time: 'ግዜ', // Time
      },
    },
    action: {
      create: 'ፍጠር', // Create
      update: 'ኣሕድስ', // Update
      delete: 'ሰርዝ', // Delete
      confirm: 'ተግባር ኣረጋግጽ', // Confirm action
      cancel: 'ሰርዝ', // Cancel
      confirmDelete: 'ብርግጽ ድዩ? እዚ ኣይክምለስን።', // Are you sure? This cannot be undone.
    },
    toast: {
      saved: 'ብዓወት ተቐሚጡ', // Saved successfully
      deleted: 'ተሰሪዙ', // Deleted
      failed: 'ተግባር ኣይተዓወተን — በጃኻ ደጊምካ ፈትን', // Action failed — please retry
    },
  },
};