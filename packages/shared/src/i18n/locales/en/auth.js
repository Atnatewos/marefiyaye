/**
 * English Locale — Auth Namespace (Nested Format)
 * Path: packages/shared/src/i18n/locales/en/auth.js
 * Scope: login, register, password, impersonation, session messages.
 */
export default {
  auth: {
    login: {
      title: 'Log in',
      subtitle: 'Welcome back to MAREFIYAYE',
      emailLabel: 'Email',
      passwordLabel: 'Password',
      submit: 'Log in',
      noAccount: "Don't have an account?",
      signUpLink: 'Sign up',
      forgotPassword: 'Forgot password?',
      forgotPasswordToast: 'Password reset coming soon',
      submitting: 'Logging in…',
      successToast: 'Welcome back',
      layoutHeadline: 'Welcome back to Marefiyaye.',
      layoutSub: 'Log in to manage bookings, message hosts, and unlock long-term leases across Ethiopia.',
    },
    register: {
      title: 'Create your account',
      subtitle: 'Join MAREFIYAYE',
      nameLabel: 'Full name',
      emailLabel: 'Email',
      phoneLabel: 'Phone number',
      passwordLabel: 'Password',
      confirmPasswordLabel: 'Confirm password',
      submit: 'Create account',
      hasAccount: 'Already have an account?',
      loginLink: 'Log in',
      submitting: 'Creating account…',
      successToast: 'Account created',
      phoneHelp: "We'll only use this for booking coordination.",
      termsPrefix: 'By creating an account, you agree to our',
      termsLink: 'Terms',
      termsAnd: 'and',
      privacyLink: 'Privacy Policy',
      termsSuffix: '.',
      layoutHeadline: 'Create your Marefiyaye account.',
      layoutSub: 'Book verified homes across Ethiopia or list your own property in minutes. No broker fees, no hidden charges.',
    },
    forgot: {
      title: 'Reset your password',
      subtitle: 'We will help you regain access.',
      submit: 'Send reset link',
    },
    logout: {
      title: 'Log out',
      confirm: 'Are you sure you want to log out?',
      successToast: 'Logged out',
    },
    session: {
      expired: 'Your session has expired. Please log in again.',
      unauthorized: 'You need to log in to continue.',
      forbidden: 'You do not have permission to do that.',
    },
    impersonation: {
      banner: 'You are impersonating {name}',
      stop: 'Stop impersonating',
      started: 'Now impersonating {name}',
      stopped: 'Returned to your admin session',
    },
    account: {
      suspended: {
        title: 'Account suspended',
        message: 'Your account has been suspended. Please contact support.',
      },
      deleted: {
        title: 'Account removed',
        message: 'This account no longer exists.',
      },
    },
    role: {
      guest: 'Guest',
      host: 'Host',
      admin: 'Admin',
      superAdmin: 'Super Admin',
    },
    layout: {
      back: '← Back',
      rights: 'Hybrid Stays & Real Estate',
      step1: 'Join Us',
      step2: 'Full Name',
      step3: 'Phone Number (Optional)',
    },
  },
};