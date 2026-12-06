/**
 * Tigrinya Locale — Auth Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/ti/auth.js
 */

export default {
  auth: {
    login: {
      title: 'እተው', // Log in
      subtitle: 'ናብ Marefiyaye ብደሓን ተመለስ', // Welcome back to Marefiyaye
      emailLabel: 'ኢመይል', // Email
      passwordLabel: 'መሕለፊ ቃል', // Password
      submit: 'እተው', // Log in
      noAccount: 'ሒሳብ የብልካን?', // Don't have an account?
      signUpLink: 'ተመዝገብ', // Sign up
      forgotPassword: 'መሕለፊ ቃልካ ረሲዕካ?', // Forgot password?
      forgotPasswordToast: 'መሕለፊ ቃል ምምላስ ኣብ ቀረባ ግዜ ይመጽእ', // Password reset coming soon
      submitting: 'ይኣቱ ኣሎ…', // Logging in…
      successToast: 'ብደሓን ተመለስ', // Welcome back
      layoutHeadline: 'ናብ Marefiyaye ብደሓን ተመለስ።', // Welcome back to Marefiyaye.
      layoutSub: 'ትእዛዛት ምሕዳር፣ ምስ ኣስተናጋድቲ ምዝራብ፣ ከምኡውን ነዊሕ ግዜ ኪራይ ኣብ ኢትዮጵያ ክትከፍት እተው።', // Log in to manage bookings, message hosts, unlock long-term leases
    },
    register: {
      title: 'ሒሳብካ ፍጠር', // Create your account
      subtitle: 'ናብ Marefiyaye ተጸምበር', // Join Marefiyaye
      nameLabel: 'ምሉእ ስም', // Full name
      emailLabel: 'ኢመይል', // Email
      phoneLabel: 'ቁጽሪ ተሌፎን', // Phone number
      passwordLabel: 'መሕለፊ ቃል', // Password
      confirmPasswordLabel: 'መሕለፊ ቃል ኣረጋግጽ', // Confirm password
      submit: 'ሒሳብ ፍጠር', // Create account
      hasAccount: 'ሒሳብ ኣለካ ድዩ?', // Already have an account?
      loginLink: 'እተው', // Log in
      submitting: 'ሒሳብ ይፍጠር ኣሎ…', // Creating account…
      successToast: 'ሒሳብ ተፈጢሩ', // Account created
      phoneHelp: 'እዚ ንምትሕብባር ትእዛዝ ጥራይ እዩ ዝጥቀመሉ።', // Only used for booking coordination
      termsPrefix: 'ሒሳብ ብምፍጣርካ ንዝስዕብ ትሕዝቶ ትሰማማዕ ኢኻ:', // By creating an account, you agree to
      termsLink: 'ውዕል', // Terms
      termsAnd: 'ን', // and
      privacyLink: 'ፖሊሲ ብሕትውና', // Privacy Policy
      termsSuffix: '።', // .
      layoutHeadline: 'ሒሳብካ ናይ Marefiyaye ፍጠር።', // Create your Marefiyaye account.
      layoutSub: 'ተረጋጊጹ ገዛታት ኣብ ኢትዮጵያ ተቐበል ወይ ንብረትካ ኣብ ውሽጢ ደቓይቕ ኣቕርብ። ዘይኮነ ክፍሊት የለን፣ ዘይተረኽበ ዓስቢ የለን።', // Book verified homes or list your own property in minutes. No broker fees, no hidden charges.
    },
    forgot: {
      title: 'መሕለፊ ቃልካ ተመለስ', // Reset your password
      subtitle: 'ናብ መእተዊ ንኽትምለስ ክንሕግዘካ ኢና።', // We will help you regain access.
      submit: 'ሊንክ ምምላስ ስደድ', // Send reset link
    },
    logout: {
      title: 'ውጻእ', // Log out
      confirm: 'ብርግጽ ክትወጽእ ትደሊ ድዩ?', // Are you sure you want to log out?
      successToast: 'ወጺእካ', // Logged out
    },
    session: {
      expired: 'ግዜካ ተወዲኡ። በጃኻ እንደገና እተው።', // Your session has expired. Please log in again.
      unauthorized: 'ንምቕጻል ክትኣቱ ኣለካ።', // You need to log in to continue.
      forbidden: 'እዚ ንምግባር ፍቓድ የብልካን።', // You do not have permission to do that.
    },
    impersonation: {
      banner: 'ን{name} ትወክል ኣለኻ', // You are impersonating {name}
      stop: 'ምውካል ኣቋርጽ', // Stop impersonating
      started: 'ሕጂ ን{name} ትወክል ኣለኻ', // Now impersonating {name}
      stopped: 'ናብ ናይ ኣማሓዳሪ ግዜኻ ተመለስካ', // Returned to your admin session
    },
    account: {
      suspended: {
        title: 'ሒሳብ ተገዲፉ', // Account suspended
        message: 'ሒሳብካ ተገዲፉ። በጃኻ ምስ ደገፍ ተራኸብ።', // Your account has been suspended. Contact support.
      },
      deleted: {
        title: 'ሒሳብ ተወጊዱ', // Account removed
        message: 'እዚ ሒሳብ የለን።', // This account no longer exists.
      },
    },
    role: {
      guest: 'ኣጋይሽ', // Guest
      host: 'ኣስተናጋዲ', // Host
      admin: 'ኣማሓዳሪ', // Admin
      superAdmin: 'ዓቢ ኣማሓዳሪ', // Super Admin
    },
    layout: {
      back: '← ተመለስ', // ← Back
      rights: 'ዝተሓመረ መንበሪን ቤትን', // Hybrid Stays & Real Estate
      step1: 'ተጸምበር', // Join Us
      step2: 'ምሉእ ስም', // Full Name
      step3: 'ቁጽሪ ተሌፎን (ኣማራጺ)', // Phone Number (Optional)
    },
  },
};